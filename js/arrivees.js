// Les arrivées : chaque élément s'anime quand il entre dans l'écran.
// Les mouvements sont dans css/animations.css, ici je gère juste le moment.
//
// - à l'ouverture, le haut de page arrive dans l'ordre (ordre-1, ordre-2...)
// - dans les sections, ça joue une seule fois
// - le haut de page, lui, se remet en attente dès que le potager est passé,
//   et rejoue quand on remonte
//
// Pour animer un nouvel élément : lui mettre une classe arrive-... dans index.html,
// ici rien à toucher.

const DECALAGE = 0.12; // en s, entre deux éléments qui entrent ensemble
const PART_VISIBLE = 0.4; // la part de l'élément qu'on doit voir pour qu'il parte
const ATTENTE_MAX = 3000; // en ms : si une image traîne, on lance quand même

const elementsAnimes = document.querySelectorAll('[class*="arrive-"]');
const elementsDuHaut = document.querySelectorAll('.hero [class*="arrive-"]');

// vrai seulement pour le tout premier passage, si la page s'ouvre en haut
let ouverture = false;

const guetteur = new IntersectionObserver(
  (entrees) => {
    entrees
      .filter((entree) => entree.isIntersecting)
      .forEach((entree, i) => faireArriver(entree.target, i));
    ouverture = false;
  },
  { threshold: PART_VISIBLE },
);

function mettreEnAttente(element) {
  element.classList.remove("ouverture");
  element.classList.add("en-attente");
}

function faireArriver(element, rang) {
  guetteur.unobserve(element);
  element.style.setProperty("--delai", `${rang * DECALAGE}s`);
  element.classList.toggle("ouverture", ouverture);
  element.classList.remove("en-attente");
}

// le potager est sorti par le haut : je range le haut de page pour la remontée
const guetteurPotager = new IntersectionObserver(([entree]) => {
  const passe = !entree.isIntersecting && entree.boundingClientRect.bottom <= 0;
  if (!passe) return;
  elementsDuHaut.forEach((element) => {
    mettreEnAttente(element);
    guetteur.observe(element);
  });
});

function demarrer() {
  ouverture = window.scrollY === 0;
  elementsAnimes.forEach((element) => guetteur.observe(element));
  guetteurPotager.observe(document.querySelector(".potager"));
}

// j'attends que tout soit chargé...
const pageChargee = Promise.race([
  new Promise((ok) => window.addEventListener("load", ok, { once: true })),
  new Promise((ok) => setTimeout(ok, ATTENTE_MAX)),
]);

// ...et que l'onglet soit regardé, sinon ça se joue dans le vide
function quandRegarde(action) {
  if (!document.hidden) return action();
  document.addEventListener("visibilitychange", action, { once: true });
}

// si la personne veut pas d'animation, je cache rien et je lance rien
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  elementsAnimes.forEach(mettreEnAttente);
  pageChargee.then(() => quandRegarde(demarrer));
}
