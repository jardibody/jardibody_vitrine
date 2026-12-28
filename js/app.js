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
  nav.classList.toggle("nav-cachee", descend && navCollee);
  dernierScroll = scrollActuel;
});
