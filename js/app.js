// Vitrine jardibody - le petit script de la page.
// Pour l'instant il gère juste les blocs qu'on peut allumer/éteindre
// (ça remplace les sc-if du fichier design d'origine).

// mets à true pour faire apparaître le bloc dans la page
const blocsAffiches = {
  details: false, // le "Et ensuite : la liste du matériel..."
  journal: true, // le "Où j'en suis"
  newsletter: false, // le champ mail dans le bloc vert
};

// on parcourt les blocs marqués data-bloc et on affiche selon le réglage au-dessus
document.querySelectorAll("[data-bloc]").forEach((bloc) => {
  bloc.hidden = !blocsAffiches[bloc.dataset.bloc];
});

// la nav : cachée quand on descend, revient direct dès qu'on remonte
const nav = document.querySelector(".entete-site");
let dernierScroll = window.scrollY;

window.addEventListener("scroll", () => {
  const scrollActuel = window.scrollY;
  // on cache seulement une fois qu'elle est collée en haut, sinon elle bouge pour rien
  const descend = scrollActuel > dernierScroll;
  const navCollee = nav.getBoundingClientRect().top <= 0;
  // et jamais pendant que le menu du téléphone est ouvert
  const menuOuvert = nav.classList.contains("menu-ouvert");
  nav.classList.toggle("nav-cachee", descend && navCollee && !menuOuvert);
  dernierScroll = scrollActuel;
});

// le menu burger du téléphone
const boutonMenu = document.querySelector(".bouton-menu");

function basculerMenu(ouvert) {
  nav.classList.toggle("menu-ouvert", ouvert);
  boutonMenu.setAttribute("aria-expanded", ouvert);
}

boutonMenu.addEventListener("click", () => {
  basculerMenu(!nav.classList.contains("menu-ouvert"));
});

// on ferme quand un lien est choisi, ou avec Échap
document.querySelector(".menu").addEventListener("click", (e) => {
  if (e.target.closest("a")) basculerMenu(false);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") basculerMenu(false);
});

// les arrivées du haut de page : j'attends que tout soit chargé et que l'onglet
// soit regardé, sinon ça se joue dans le vide
const hero = document.querySelector(".hero");

function lancerArrivees() {
  if (document.hidden) return;
  hero.classList.remove("en-attente");
  document.removeEventListener("visibilitychange", lancerArrivees);
}

function pretALancer() {
  document.addEventListener("visibilitychange", lancerArrivees);
  lancerArrivees();
}

hero.classList.add("en-attente");
// si une image traîne, on lance quand même après 3 s
Promise.race([
  new Promise((ok) => window.addEventListener("load", ok, { once: true })),
  new Promise((ok) => setTimeout(ok, 3000)),
]).then(pretALancer);
