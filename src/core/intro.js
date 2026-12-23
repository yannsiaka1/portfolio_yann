// L'intro « Siya » (src/intro/intro.js) vue par le reste de la page. Elle ne reste fluide sur un téléphone moyen que si
// rien d'autre ne travaille pendant ses mouvements : les réglages du premier écran se font avant, pendant que « whoami »
// se tape ; les sections et la scène 3D se préparent après.
import { root } from './env.js';

export const introPlays = root.classList.contains('has-intro');

/** Tenue quand la page est entièrement ouverte ; tout de suite si l'intro ne joue pas ; au plus tard après 12 s (onglet
 *  resté à l'arrière-plan). Si son script n'est jamais arrivé, le reste du hero, qui l'attendait, entre en scène après
 *  4,5 s (intro.css). */
export const introDone = introPlays
  ? new Promise((resolve) => {
      window.addEventListener('pf:intro-end', resolve, { once: true });
      setTimeout(() => {
        if (document.querySelector('.intro.is-drawn')) return;
        root.classList.remove('has-intro');
        resolve();
      }, 4500);
      setTimeout(resolve, 12000);
    })
  : Promise.resolve();

/** À attendre avant un travail qui peut tomber pendant ses mouvements : tenue tout de suite, sauf s'ils ont commencé. */
export const introStill = () => (document.querySelector('.intro.is-moving') ? introDone : Promise.resolve());

/** La page a fini de se préparer : l'intro, qui l'attend au retour à la ligne, peut enchaîner. */
export const signalCalm = () => window.dispatchEvent(new Event('pf:intro-calme'));
