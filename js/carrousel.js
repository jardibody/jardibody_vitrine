// Le carrousel des vidéos : infini dans les deux sens.
// Pour ajouter une vidéo, faut juste ajouter une carte dans index.html, ici rien à toucher.
//
// L'idée : j'recopie la série de cartes pour remplir la largeur, et la position
// tourne en boucle sur la longueur d'une série. Comme les copies sont identiques,
// on voit jamais le raccord.

const carrousel = document.querySelector(".carrousel");
const piste = carrousel.querySelector(".piste-videos");
const cartes = [...piste.children];
const sansAnimation = window.matchMedia("(prefers-reduced-motion: reduce)");

const SEUIL_GLISSER = 6; // en px : en dessous c'est un clic, au-dessus on glisse
const DUREE_ELAN = 150; // en ms : jusqu'où ça file quand on lâche
const ELAN_MAX = 300; // en px : sinon un geste rapide saute plein de cartes

let departs = []; // où commence chaque carte dans la série
let longueurSerie = 0;
let index = 0; // la carte calée à gauche, peut être négatif ou dépasser le nombre
let position = 0;
let animation = null;

// un modulo qui reste positif, même quand on part vers la gauche
const modulo = (valeur, taille) => ((valeur % taille) + taille) % taille;

const positionDe = (i) =>
  Math.floor(i / cartes.length) * longueurSerie +
  departs[modulo(i, cartes.length)];

function afficher() {
  piste.style.transform = `translateX(${-modulo(position, longueurSerie)}px)`;
}

function ajouterSerie() {
  cartes.forEach((carte) => {
    const copie = carte.cloneNode(true);
    // les copies sont que pour les yeux : pas au clavier ni au lecteur d'écran
    copie.setAttribute("aria-hidden", "true");
    copie.tabIndex = -1;
    piste.append(copie);
  });
}

function arreter() {
  cancelAnimationFrame(animation);
}

function allerA(nouvelIndex) {
  arreter();
  index = nouvelIndex;
  const cible = positionDe(index);
  let avant = performance.now();

  const avancer = (maintenant) => {
    const reste = cible - position;
    if (sansAnimation.matches || Math.abs(reste) < 0.5) {
      position = cible;
      afficher();
      return;
    }
    // ralentit en arrivant, à la même vitesse sur tous les écrans
    position += reste * (1 - Math.exp(-(maintenant - avant) / 110));
    avant = maintenant;
    afficher();
    animation = requestAnimationFrame(avancer);
  };
  animation = requestAnimationFrame(avancer);
}

function indexLePlusProche(pos) {
  const premier = Math.floor(pos / longueurSerie) * cartes.length;
  let meilleur = premier;
  for (let i = premier; i <= premier + cartes.length; i++) {
    if (Math.abs(positionDe(i) - pos) < Math.abs(positionDe(meilleur) - pos)) {
      meilleur = i;
    }
  }
  return meilleur;
}

// j'mesure les cartes et j'ajoute des copies si l'écran est plus large
function mesurer() {
  const debut = cartes[0].offsetLeft;
  departs = cartes.map((carte) => carte.offsetLeft - debut);
  longueurSerie = piste.children[cartes.length].offsetLeft - debut;

  const seriesVoulues = Math.ceil(carrousel.clientWidth / longueurSerie) + 1;
  while (piste.children.length < seriesVoulues * cartes.length) ajouterSerie();

  arreter();
  position = positionDe(index);
  afficher();
}

/* Les flèches */

document
  .querySelector(".fleche-gauche")
  .addEventListener("click", () => allerA(index - 1));
document
  .querySelector(".fleche-droite")
  .addEventListener("click", () => allerA(index + 1));

/* Glisser à la souris ou au doigt */

let glisse = null;
let bloquerClic = false;

carrousel.addEventListener("pointerdown", (e) => {
  if (e.button !== 0 || !e.isPrimary) return;
  arreter();
  glisse = {
    departX: e.clientX,
    departPosition: position,
    dernierX: e.clientX,
    dernierTemps: e.timeStamp,
    vitesse: 0,
    actif: false,
  };
});

carrousel.addEventListener("pointermove", (e) => {
  if (!glisse || !e.isPrimary) return;
  const ecart = e.clientX - glisse.departX;

  if (!glisse.actif) {
    if (Math.abs(ecart) < SEUIL_GLISSER) return;
    glisse.actif = true;
    carrousel.setPointerCapture(e.pointerId);
  }

  const duree = e.timeStamp - glisse.dernierTemps;
  if (duree > 0) glisse.vitesse = (glisse.dernierX - e.clientX) / duree;
  glisse.dernierX = e.clientX;
  glisse.dernierTemps = e.timeStamp;

  position = glisse.departPosition - ecart;
  afficher();
});

function lacher(e) {
  if (!glisse || !e.isPrimary) return;
  // si on s'est arrêté avant de lâcher, y a plus d'élan
  const enMouvement = e.timeStamp - glisse.dernierTemps < 80;
  const elanBrut = enMouvement ? glisse.vitesse * DUREE_ELAN : 0;
  const elan = Math.max(-ELAN_MAX, Math.min(ELAN_MAX, elanBrut));
  // un simple clic : on remet juste la carte en place si on l'a arrêtée en route
  allerA(glisse.actif ? indexLePlusProche(position + elan) : index);
  // le clic arrive juste après : j'le bloque si on vient de glisser
  bloquerClic = glisse.actif;
  setTimeout(() => (bloquerClic = false));
  glisse = null;
}

// sur window : la souris peut être lâchée en dehors du carrousel
window.addEventListener("pointerup", lacher);
window.addEventListener("pointercancel", lacher);

carrousel.addEventListener(
  "click",
  (e) => {
    if (bloquerClic) e.preventDefault();
  },
  true,
);

// sinon le navigateur embarque l'image ou le lien quand on glisse
carrousel.addEventListener("dragstart", (e) => e.preventDefault());

// au clavier : la carte sélectionnée vient se mettre à gauche
carrousel.addEventListener("focusin", (e) => {
  const i = cartes.indexOf(e.target);
  if (i >= 0 && e.target.matches(":focus-visible")) allerA(i);
});

/* Départ */

ajouterSerie();
// se lance une première fois tout seul, puis à chaque changement de taille
new ResizeObserver(mesurer).observe(carrousel);
