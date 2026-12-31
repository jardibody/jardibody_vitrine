// Le potager animé du haut de page, repris de lallemand.casa.
// Une boucle de 12 s : la tomate pousse, l'escargot la mange, Poyo débarque
// et le poursuit sans jamais le rattraper, puis ça repart.
// Les chiffres sont calés entre eux : faut pas en changer un tout seul.

const scene = document.querySelector(".potager");
const herbeFond = scene.querySelector(".herbe-fond");
const herbeDevant = scene.querySelector(".herbe-devant");

// chaque planche : taille d'une image, colonnes, nombre d'images, durée d'une image (ms)
const tomate = { el: scene.querySelector(".tomate"), l: 154, h: 202, colonnes: 7, images: 56, duree: 214 };
const escargot = { el: scene.querySelector(".escargot"), l: 75, h: 56, colonnes: 6, images: 12, duree: 200 };
const poyo = { el: scene.querySelector(".poyo"), l: 96, h: 112, colonnes: 8, images: 8, duree: 90 };

const CYCLE = tomate.images * tomate.duree;

// l'herbe du fond bouge plus que celle de devant, c'est ça qui donne la profondeur
const COURSE = 340;
const VITESSE_FOND = 0.5;
const VITESSE_DEVANT = 0.2;

const entre0et1 = (n) => Math.max(0, Math.min(1, n));
const melange = (debut, fin, part) => debut + (fin - debut) * part;

// les mesures, reprises seulement quand la taille change
let largeurScene = 0;
let basScene = 0;
let piedTomate = 0;

function mesurer() {
  largeurScene = scene.clientWidth;
  basScene = scene.getBoundingClientRect().bottom + window.scrollY;
  piedTomate = tomate.el.offsetLeft + 45; // juste à gauche du tuteur
}

// j'affiche la bonne case de la planche
function afficherImage(planche, temps) {
  const image = Math.floor(temps / planche.duree) % planche.images;
  const x = (image % planche.colonnes) * planche.l;
  const y = Math.floor(image / planche.colonnes) * planche.h;
  planche.el.style.backgroundPosition = `${-x}px ${-y}px`;
}

// p = où on en est dans la boucle, de 0 à 1
function positionEscargot(p) {
  const depart = -escargot.l;
  const sortie = largeurScene + escargot.l;
  if (p < 0.15) return melange(piedTomate, sortie, (p + 0.05) / 0.2); // il finit de sortir
  if (p < 0.28) return depart; // caché
  if (p < 0.52) return melange(depart, piedTomate, (p - 0.28) / 0.24); // il arrive
  if (p < 0.95) return piedTomate; // il mange
  return melange(piedTomate, sortie, (p - 0.95) / 0.2); // il se sauve
}

function positionPoyo(p) {
  const depart = -poyo.l;
  const sortie = largeurScene + poyo.l;
  if (p < 0.2) return melange(depart, sortie, (p + 0.1) / 0.3); // fin de la poursuite
  if (p < 0.9) return depart; // caché
  return melange(depart, sortie, (p - 0.9) / 0.3); // il débarque
}

function dessiner(temps) {
  const p = (temps % CYCLE) / CYCLE;

  // en haut de page l'herbe est au plus haut, et elle descend quand on scrolle
  const scroll = entre0et1(window.scrollY / basScene) - 0.5;
  const yFond = scroll * VITESSE_FOND * COURSE;
  const yDevant = scroll * VITESSE_DEVANT * COURSE;
  herbeFond.style.transform = `translate3d(-50%, ${yFond}px, 0)`;
  herbeDevant.style.transform = `translate3d(-50%, ${yDevant}px, 0)`;

  afficherImage(tomate, temps);
  tomate.el.style.transform = `translate3d(0, ${yDevant}px, 0)`;

  // l'escargot regarde à gauche sur la planche, donc je le retourne
  const xEscargot = positionEscargot(p);
  afficherImage(escargot, temps);
  escargot.el.style.opacity = entre0et1((xEscargot + escargot.l) / (escargot.l * 1.5));
  escargot.el.style.transform = `translate(${xEscargot - escargot.l / 2}px, ${yDevant}px) rotate(-8deg) scaleX(-1)`;

  const xPoyo = positionPoyo(p);
  afficherImage(poyo, temps);
  poyo.el.style.opacity = entre0et1((xPoyo + poyo.l) / (poyo.l * 1.2));
  poyo.el.style.transform = `translate(${xPoyo - poyo.l / 2}px, ${yDevant}px)`;
}

// la hauteur du haut de page change aussi quand la police arrive
new ResizeObserver(mesurer).observe(scene);
mesurer();

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  // la personne veut pas d'animation : un plant bien garni, et on bouge plus
  dessiner(CYCLE * 0.25);
} else {
  const debut = performance.now();
  let boucle = 0;

  const animer = (maintenant) => {
    dessiner(Math.max(0, maintenant - debut));
    boucle = requestAnimationFrame(animer);
  };

  // hors de l'écran, je coupe tout pour rien consommer
  new IntersectionObserver(([entree]) => {
    cancelAnimationFrame(boucle);
    if (entree.isIntersecting) boucle = requestAnimationFrame(animer);
  }).observe(scene);
}
