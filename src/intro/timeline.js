// Rythme de l'intro « Siya » : le seul fichier à modifier pour la ralentir, l'accélérer ou décaler une étape.
// Lu par src/intro/intro.js, qui la dessine, et par scripts/verify.mjs, qui contrôle que les lettres se posent sur le titre.

/** Vitesse d'ensemble : 1, la page est entièrement ouverte à 3,8 s ; 1.2, tout dure 20 % de plus ; 0.8, 20 % de moins. */
export const PACE = 1;

/** Déroulé, en millisecondes depuis le départ. */
export const T = {
  keys: [50, 125, 205, 280, 365, 440], // w h o a m i
  glide: 80, // le curseur glisse d'une lettre à la suivante
  enter: 580, // retour à la ligne ; l'intro attend ici, au plus `patience`, que la page ait fini de se préparer
  patience: 1500,
  drop: 300, // le curseur descend au mot et grandit
  word: 810, // il écrit « Siya » d'un seul geste
  wordFor: 560,
  crouch: 1370, // il se tasse, saute, et devient le point du « i »
  leap: 1490,
  land: 1930,
  settle: 380,
  aim: 2160, // le mot est posé, rien ne bouge : c'est là que se mesure la place des lettres dans le titre
  fly: 2290, // « Siya » rejoint le titre
  flyFor: 660,
  flyStep: 22,
  rest: 2750, // « nn » et « aka » montent derrière la ligne
  restFor: 460,
  restStep: 34,
  open: 2890, // la page s'ouvre en cercle depuis le point
  openFor: 920,
  rise: 3090, // dessous, le reste du hero monte à sa place
  cool: 3810, // le point ambre reprend la couleur du titre
  coolFor: 420,
};
T.end = T.cool + T.coolFor;
