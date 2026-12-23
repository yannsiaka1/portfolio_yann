// Point d'entrée : polices et styles, interface, puis scène 3D chargée à part.
import 'lenis/dist/lenis.css';
import '@fontsource-variable/archivo/wdth.css'; // graisse et chasse variables
import '@fontsource-variable/newsreader/opsz-italic.css'; // italique des mots d'accent, taille optique automatique
import '@fontsource-variable/jetbrains-mono'; // le code et les petites étiquettes techniques
import './styles/index.css';

import { initApp } from './app.js';
import { hasGpu } from './core/gpu.js';
import { introDone, introPlays, introStill, signalCalm } from './core/intro.js';
import { signalGlReady } from './core/state.js';

// l'interface démarre juste après le premier affichage : le hero, écrit en HTML et animé en CSS, n'attend pas les
// scripts, et le navigateur peint la page avant de les exécuter
requestAnimationFrame(() => setTimeout(initApp, 0));

// three.js (le plus gros fichier du site) arrive après la page, quand le navigateur n'a plus rien d'urgent à faire :
// le hero s'affiche et se lit sans l'attendre, et l'affiche du symbole (une image fixe de la vraie scène) tient sa
// place en attendant.
// Sous 1024 px, le symbole est en bas du hero : tout cela attend qu'il approche de l'écran.
// Jamais sans vraie carte graphique (src/core/gpu.js, testé avant de télécharger three.js : les robots et les outils
// de mesure ne paient rien), ni avec l'économiseur de données du navigateur : l'affiche reste.
let started = false;
const startScene = () => {
  if (started) return;
  started = true;
  import('./hero/scene.js')
    .then(({ initHero }) => initHero())
    .catch((err) => {
      console.error(err);
      signalGlReady(false);
    });
};
const whenIdle = (fn) => ('requestIdleCallback' in window ? window.requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 300));
const afterLoad = (fn) => (document.readyState === 'complete' ? fn() : window.addEventListener('load', fn, { once: true }));
const nearScreen = (el, fn) => {
  if (!el || !('IntersectionObserver' in window)) {
    fn();
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      io.disconnect();
      fn();
    },
    { rootMargin: '25%' },
  );
  io.observe(el);
};

// police des mots d'accent : après le chargement, ou tout de suite si l'adresse vise une section (base.css)
const accentReady = () => document.documentElement.classList.add('accent-ready');
/** Pendant l'intro, c'est la dernière chose à mettre en place avant de lui dire que la page est au calme. */
async function settle() {
  await introStill(); // chargement plus long que la patience de l'intro : la police attend la fin de ses mouvements
  accentReady();
  if (document.fonts) await document.fonts.load('italic 1em "Newsreader Variable"').catch(() => {});
  requestAnimationFrame(() => setTimeout(signalCalm, 0)); // après la mise en page que la police entraîne
}
if (window.location.hash) accentReady();
else afterLoad(() => (introPlays ? settle() : whenIdle(accentReady)));

if (navigator.connection && navigator.connection.saveData) {
  signalGlReady(false);
} else {
  // après l'intro, pour la même raison que les sections (src/app.js)
  afterLoad(() =>
    introDone.then(() =>
      nearScreen(document.getElementById('heroStage'), () =>
        whenIdle(() => {
          if (hasGpu(document.getElementById('gl'))) startScene();
          else signalGlReady(false);
        }),
      ),
    ),
  );
}
