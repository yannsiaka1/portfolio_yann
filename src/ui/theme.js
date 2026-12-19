// Thème clair ou sombre. Le script en ligne de chaque page pose data-theme sur <html> avant le premier affichage :
// le choix retenu du visiteur s'il en a fait un, sinon le réglage de son appareil. Ce module retient le choix
// (localStorage, clé « theme »), suit l'appareil tant que le visiteur n'a rien choisi, et suit le choix fait dans un
// autre onglet. L'attribut data-theme est la seule source : quoi qu'il le change (ce bouton, l'appareil, un autre
// onglet, ou un outil d'aperçu qui affiche une copie du site dans un cadre, hors de Vercel ; en ligne,
// frame-ancestors 'none' interdit tout cadre), le bouton de la barre, la couleur de la barre du navigateur et la scène
// 3D (EVT_THEME, sans rechargement) le suivent.
import { $, root, token } from '../core/env.js';
import { t } from '../core/i18n.js';
import { EVT_THEME } from '../core/state.js';

const KEY = 'theme';
const isTheme = (value) => value === 'light' || value === 'dark';
const LABELS = t({
  fr: { light: 'Passer au thème clair', dark: 'Passer au thème sombre' },
  en: { light: 'Switch to light theme', dark: 'Switch to dark theme' },
});
const deviceLight = window.matchMedia('(prefers-color-scheme: light)');
let chosen = null; // choix fait pendant la visite : il tient même si le stockage est refusé

/** Thème affiché : « light » ou « dark ». */
export const currentTheme = () => (root.dataset.theme === 'light' ? 'light' : 'dark');

// le stockage peut être refusé (navigation privée, cookies bloqués) : le bouton marche alors pour la visite en cours
function storedTheme() {
  try {
    const value = localStorage.getItem(KEY);
    return isTheme(value) ? value : null;
  } catch (err) {
    return null;
  }
}

function storeTheme(value) {
  try {
    localStorage.setItem(KEY, value);
  } catch (err) {
    /* choix gardé pour cette page seulement */
  }
}

// couleur de la barre du navigateur sur téléphone : le fond de la page
function syncBrowserBar() {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = token('--bg');
}

function applyTheme(value) {
  if (currentTheme() !== value) root.dataset.theme = value; // l'observateur d'initTheme fait le reste
}

export function initTheme() {
  chosen = storedTheme();
  const button = $('#themeToggle');
  const render = () => {
    if (!button) return;
    const label = currentTheme() === 'light' ? LABELS.dark : LABELS.light;
    const text = button.querySelector('.theme-toggle__label');
    if (text) text.textContent = label;
    button.title = label;
  };
  let shown = currentTheme();
  new MutationObserver(() => {
    if (currentTheme() === shown) return;
    shown = currentTheme();
    syncBrowserBar();
    render();
    window.dispatchEvent(new CustomEvent(EVT_THEME, { detail: shown }));
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  if (button) {
    button.addEventListener('click', () => {
      chosen = currentTheme() === 'light' ? 'dark' : 'light';
      storeTheme(chosen);
      applyTheme(chosen);
    });
  }
  // l'appareil change de mode (souvent le soir) : la page suit, tant que le visiteur n'a pas choisi lui-même
  const followDevice = () => {
    if (chosen || storedTheme()) return;
    applyTheme(deviceLight.matches ? 'light' : 'dark');
  };
  if (deviceLight.addEventListener) deviceLight.addEventListener('change', followDevice);
  else deviceLight.addListener(followDevice);
  // choix fait dans un autre onglet du site : cet onglet suit
  window.addEventListener('storage', (event) => {
    if (event.key !== KEY || !isTheme(event.newValue)) return;
    chosen = event.newValue;
    applyTheme(chosen);
  });
  syncBrowserBar();
  render();
}
