// L'intro « Siya » (src/intro/intro.js) joue-t-elle ? Tant qu'elle joue, seuls les réglages du premier écran démarrent :
// préparer les sections ou la scène 3D en même temps la ferait saccader sur un téléphone moyen.
import { root } from './env.js';

/** Tenue quand la page est entièrement ouverte ; tout de suite si l'intro ne joue pas ; au plus tard après 4,5 s. Si son
 *  script n'est jamais arrivé, le reste du hero, qui l'attendait, entre alors en scène (intro.css). */
export const introDone = root.classList.contains('has-intro')
  ? new Promise((resolve) => {
      window.addEventListener('pf:intro-end', resolve, { once: true });
      setTimeout(() => {
        if (!document.querySelector('.intro.is-drawn')) root.classList.remove('has-intro');
        resolve();
      }, 4500);
    })
  : Promise.resolve();
