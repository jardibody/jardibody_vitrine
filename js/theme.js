// Le thème clair ou sombre. Les couleurs sont en haut de css/style.css,
// ici je change juste l'attribut data-theme et je retiens le choix.

const racine = document.documentElement;
const boutonTheme = document.querySelector(".bouton-theme");
const CLE_THEME = "jardibody-theme";

function appliquerTheme(theme) {
  racine.dataset.theme = theme;
  boutonTheme.setAttribute("aria-pressed", theme === "dark");
}

boutonTheme.addEventListener("click", () => {
  const theme = racine.dataset.theme === "dark" ? "light" : "dark";
  appliquerTheme(theme);
  localStorage.setItem(CLE_THEME, theme);
});

// le choix fait avec le bouton gagne, sinon je suis le réglage de l'appareil (Windows, téléphone...)
const appareilSombre = window.matchMedia("(prefers-color-scheme: dark)");

function themeDeDepart() {
  return localStorage.getItem(CLE_THEME) ?? (appareilSombre.matches ? "dark" : "light");
}

appliquerTheme(themeDeDepart());
// si l'appareil change pendant la visite, je suis aussi
appareilSombre.addEventListener("change", () => appliquerTheme(themeDeDepart()));
