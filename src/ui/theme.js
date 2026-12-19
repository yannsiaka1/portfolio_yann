// Thème clair ou sombre. Le script en ligne de chaque page pose data-theme sur <html> avant le premier affichage :
// le choix retenu du visiteur s'il en a fait un, sinon le réglage de son appareil. Ce module tient le bouton de la
// barre à jour, retient le choix (localStorage, clé « theme »), suit l'appareil tant que le visiteur n'a rien choisi,
// et prévient la scène 3D (EVT_THEME), qui change de fond et de lumières sans se recharger.
import { $, root, token } from '../core/env.js';
import { t } from '../core/i18n.js';
import { EVT_THEME } from '../core/state.js';

const KEY = 'theme';
const LABELS = t({
  fr: { light: 'Passer au thème clair', dark: 'Passer au thème sombre' },
  en: { light: 'Switch to light theme', dark: 'Switch to dark theme' },
});
const deviceLight = window.matchMedia('(prefers-color-scheme: light)');

/** Thème affiché : « light » ou « dark ». */
export const currentTheme = () => (root.dataset.theme === 'light' ? 'light' : 'dark');

// le stockage peut être refusé (navigation privée, cookies bloqués) : le bouton marche alors pour la visite en cours
function storedTheme() {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'light' || value === 'dark' ? value : null;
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
  if (currentTheme() === value) return;
  root.dataset.theme = value;
  syncBrowserBar();
  window.dispatchEvent(new CustomEvent(EVT_THEME, { detail: value }));
}

export function initTheme() {
  syncBrowserBar();
  const button = $('#themeToggle');
  const render = () => {
    if (!button) return;
    const label = currentTheme() === 'light' ? LABELS.dark : LABELS.light;
    const text = button.querySelector('.theme-toggle__label');
    if (text) text.textContent = label;
    button.title = label;
  };
  if (button) {
    button.addEventListener('click', () => {
      const next = currentTheme() === 'light' ? 'dark' : 'light';
      storeTheme(next);
      applyTheme(next);
      render();
    });
  }
  // l'appareil change de mode (souvent le soir) : la page suit, tant que le visiteur n'a pas choisi lui-même
  const followDevice = () => {
    if (storedTheme()) return;
    applyTheme(deviceLight.matches ? 'light' : 'dark');
    render();
  };
  if (deviceLight.addEventListener) deviceLight.addEventListener('change', followDevice);
  else deviceLight.addListener(followDevice);
  render();
}
