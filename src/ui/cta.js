// Accès à la demande de projet, où que l'on soit dans la page :
// - le bouton de la barre change de libellé devant les projets (« Un site pareil ») et ouvre alors la demande sur le
//   modèle de la carte affichée ;
// - la barre du pouce, sous 1024 px : projets, demande, courriel. Elle arrive quand les boutons du hero sortent de
//   l'écran et s'efface devant le formulaire et le pied de page, qu'elle couvrirait.
import { $, $$ } from '../core/env.js';
import { EVT_MODEL, EVT_SECTION } from '../core/state.js';

/** Carte affichée : celle du milieu de l'écran, sinon la première que l'on voit (à l'arrivée sur la section). */
function currentCard() {
  const at = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
  const middle = at && at.closest('.card');
  return middle || $$('#projets .card').find((card) => card.getBoundingClientRect().bottom > window.innerHeight / 2);
}

export function initCta() {
  /* ---------- bouton de la barre ---------- */
  const cta = $('#navCta');
  if (cta) {
    let onProjects = false;
    window.addEventListener(EVT_SECTION, (e) => {
      onProjects = e.detail === 'projets';
      cta.classList.toggle('is-swapped', onProjects);
      cta.setAttribute('href', onProjects ? '#contactForm' : '#contact'); // directement au formulaire, modèle déjà choisi
    });
    // avant le défilement vers la demande : la carte affichée donne son modèle ; Easy Life, produit en construction,
    // n'en donne pas, et retire celui d'avant
    cta.addEventListener('click', () => {
      if (!onProjects) return;
      const card = currentCard();
      ((card && $('[data-modele]', card)) || $('#contactForm')).dispatchEvent(new Event(EVT_MODEL));
    });
  }

  /* ---------- barre du pouce ---------- */
  const dock = $('#dock');
  const hero = $('.hero__actions');
  if (!dock || !hero || !('IntersectionObserver' in window)) return;
  const covered = new Set([hero]); // zones à l'écran devant lesquelles la barre s'efface
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      // au-dessus de l'écran, le hero est passé ; en dessous, le formulaire n'est pas encore là
      if (entry.isIntersecting) covered.add(entry.target);
      else covered.delete(entry.target);
    });
    dock.classList.toggle('is-on', covered.size === 0);
    dock.inert = covered.size > 0;
  });
  dock.hidden = false;
  dock.inert = true;
  [hero, $('#contact'), $('.site-footer')].filter(Boolean).forEach((el) => observer.observe(el));
}
