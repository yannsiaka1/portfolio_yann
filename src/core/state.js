// État partagé entre la page et la scène 3D (chargée à part), et pause globale des animations.
import { root } from './env.js';

export const EVT_GL_READY = 'pf:gl-ready';
export const EVT_INTRO = 'pf:intro';
export const EVT_PAUSE = 'pf:pause';
/** Le thème vient de changer (bouton de la barre, ou réglage de l'appareil tant que le visiteur n'a pas choisi). */
export const EVT_THEME = 'pf:theme';
/** La section lue change ; detail : son identifiant. */
export const EVT_SECTION = 'pf:section';
/** Lancé sur le bouton d'une carte de projet : la demande s'ouvre sur ce modèle ; lancé sur le formulaire : sans modèle. */
export const EVT_MODEL = 'pf:modele';
/** Lien vers la carte d'un projet (aperçu, avis, adresse /#projet-…) ; detail : { card, immediate }. La section Projets
 *  amène la carte à l'écran, épinglée ou non ; immediate : sans défilement, à l'arrivée sur la page. */
export const EVT_PROJECT = 'pf:projet';

export const state = {
  /** La scène 3D a rendu sa première image, ou a échoué (repli sans WebGL). */
  glReady: false,
  /** Le hero est affiché : la scène 3D peut assembler son symbole dès qu'elle est prête. */
  introFired: false,
  /** Vitesse de défilement, lue par le bandeau. */
  vel: 0,
  /** Bouton pause : tout ce qui bouge seul s'arrête (scène 3D, bandeau, curseur de l'invite). */
  paused: false,
  /** Branchés par le curseur personnalisé, appelés à chaque image par la scène 3D. */
  setHold: () => {},
  cursorSym: () => {},
};

/** La scène 3D signale qu'elle est prête (ok = true) ou indisponible (ok = false). */
export function signalGlReady(ok) {
  root.classList.toggle('gl-ready', ok);
  root.classList.toggle('no-gl', !ok);
  if (state.glReady) return;
  state.glReady = true;
  window.dispatchEvent(new Event(EVT_GL_READY));
}

/** Le hero est affiché (son entrée est en CSS) : la scène 3D, chargée après la page, peut assembler son symbole. */
export function fireIntro() {
  if (state.introFired) return;
  state.introFired = true;
  window.dispatchEvent(new Event(EVT_INTRO));
}

export function setPaused(paused) {
  state.paused = paused;
  root.classList.toggle('is-paused', paused);
  window.dispatchEvent(new Event(EVT_PAUSE));
}
