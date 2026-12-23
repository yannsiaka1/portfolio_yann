// Aperçu d'un projet, depuis l'éventail du premier écran : la carte touchée s'ouvre en cercle, sur tout l'écran, et
// montre le projet avec ses actions (voir le site, « Un site comme celui-ci », lire le détail). L'aperçu se remplit
// depuis la carte de la section Projets : un seul texte à tenir à jour. Sans JavaScript, le lien mène à cette carte.
import { $, $$, reduced, root, token, tokenMs } from '../core/env.js';
import { EVT_PROJECT } from '../core/state.js';

/** L'ordre du clavier suit l'écran : le symbole après le texte sur grand écran, en dernier ailleurs (hero.css). */
function orderHero() {
  const stage = $('#heroStage');
  const wide = window.matchMedia('(min-width: 64rem)');
  const place = () => {
    const before = $(wide.matches ? '.hero__text' : '.hero__more');
    if (before && stage && before.nextElementSibling !== stage) before.after(stage);
  };
  wide.addEventListener('change', place);
  place();
}

export function initTeaser() {
  orderHero();
  const dialog = $('#apercu');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const title = $('#apercuTitle');
  const more = $('#apercuMore');
  const cursor = $('#cursor');
  let card = null; // la carte du projet affiché, dans la section Projets
  let opener = null;
  let closing = false;

  /** Copie la maquette et les actions de la carte ; une vidéo de prototype devient son affiche. */
  function fill() {
    const name = $('.card__title', card);
    title.textContent = name.textContent;
    title.translate = name.translate;
    dialog.className = `apercu ${Array.from(card.classList).find((c) => c.startsWith('card--')) || ''}`; // sa lueur
    const stage = $('.card__stage', card).cloneNode(true);
    stage.removeAttribute('style'); // décalage posé par les projets épinglés
    $$('video', stage).forEach((video) => {
      const still = new Image(video.width, video.height);
      still.className = 'browser__shot';
      still.alt = '';
      still.src = video.poster || video.dataset.poster;
      video.replaceWith(still);
    });
    $('#apercuVisual').replaceChildren(stage);
    $$('[data-copie]', dialog).forEach((el) => el.remove());
    ['.status', '.card__desc', '.tools', '.card__links'].forEach((part) => {
      const copy = $(part, card).cloneNode(true);
      copy.dataset.copie = '';
      more.before(copy);
    });
    // « Un site comme celui-ci » : l'aperçu se referme, et le bouton de la carte fait le reste
    const like = $('[data-modele]', dialog);
    if (like) {
      like.addEventListener('click', (e) => {
        e.preventDefault();
        close(() => $('[data-modele]', card).click());
      });
    }
    more.href = `#${name.id}`;
  }

  /** Le cercle qui part de la carte touchée et couvre l'écran, ou l'inverse. */
  function circle(opening) {
    if (reduced() || !dialog.animate) return Promise.resolve();
    const r = opener.getBoundingClientRect();
    const x = Math.min(window.innerWidth, Math.max(0, r.left + r.width / 2));
    const y = Math.min(window.innerHeight, Math.max(0, r.top + r.height / 2));
    const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const at = (radius) => ({ clipPath: `circle(${Math.ceil(radius)}px at ${Math.round(x)}px ${Math.round(y)}px)` });
    const steps = opening ? [at(0), at(reach)] : [at(reach), at(0)];
    return dialog.animate(steps, { duration: tokenMs('--slow'), easing: token(opening ? '--ease' : '--ease-expo'), fill: opening ? 'none' : 'forwards' }).finished.catch(() => {});
  }

  function open(link) {
    card = document.querySelector(link.hash)?.closest('.card');
    if (!card) return;
    opener = link;
    fill();
    root.style.setProperty('--scrollbar', `${window.innerWidth - root.clientWidth}px`);
    root.classList.add('is-locked');
    dialog.showModal();
    dialog.scrollTop = 0;
    title.focus({ preventScroll: true });
    if (cursor) dialog.append(cursor); // le curseur du site passe au-dessus de l'aperçu
    circle(true);
  }

  function close(then) {
    if (closing || !dialog.open) return;
    closing = true;
    circle(false).then(() => {
      if (cursor) document.body.prepend(cursor);
      root.classList.remove('is-locked');
      dialog.close(); // le focus revient à la carte de l'éventail
      dialog.getAnimations().forEach((animation) => animation.cancel());
      closing = false;
      if (then) then();
    });
  }

  $$('[data-apercu]').forEach((link) =>
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return; // nouvel onglet : le lien normal
      e.preventDefault();
      open(link);
    }),
  );
  $('#apercuClose').addEventListener('click', () => close());
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault(); // Échap, ou le geste retour d'Android : le cercle se referme d'abord
    close();
  });
  more.addEventListener('click', (e) => {
    e.preventDefault();
    close(() => window.dispatchEvent(new CustomEvent(EVT_PROJECT, { detail: { card } })));
  });
}
