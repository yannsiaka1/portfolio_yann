// Intro « Siya », à chaque chargement de la page d'accueil. Le terminal demande « whoami », le site répond « Siya » : le
// curseur ambre écrit le mot, saute et devient le point du « i ». Puis les lettres rejoignent le titre (« ya » ouvre
// « Yann », « Si » ouvre « Siaka ») et la page s'ouvre en cercle depuis ce point. Son rythme est dans timeline.js.
//
// Tout est dessiné en SVG à partir des contours d'Archivo (traces.json, scripts/intro-traces.py) : aucun changement de
// police visible, et les lettres se posent exactement sur celles du titre. Le titre et le reste de la page sont affichés
// dessous dès le premier instant : l'intro ne retarde ni le chargement, ni les moteurs de recherche, ni les lecteurs
// d'écran. Un toucher, une touche ou la molette la passe. Quand le titre n'est pas à l'écran (page rechargée plus bas),
// le cercle s'ouvre directement depuis le mot.
//
// Elle reste fluide sur un téléphone moyen parce que rien d'autre ne travaille pendant qu'elle bouge : la page se prépare
// pendant la frappe de « whoami », que ces calculs ne gênent pas ; le retour à la ligne attend qu'elle ait fini
// (pf:intro-calme, src/core/intro.js) ; ce que l'intro a elle-même à mesurer l'est quand le mot est immobile.
//
// Le script en ligne de <head> décide si elle joue (classe has-intro) : jamais avec « réduire les animations », jamais
// quand l'adresse vise une section. « Rejouer l'intro », dans le pied de page, la relance.
// Ce fichier a sa propre balise, avant le script principal (scripts/intro.mjs) : il démarre sans l'attendre.
import G from './traces.json';
import { PACE, T } from './timeline.js';

const root = document.documentElement;
const stage = document.getElementById('intro');

if (stage) {
  /* ---------- repères, en millièmes de cadratin ---------- */
  const PEN = { S: 0, ı: 826, y: 1087, a: 1722 }; // position de chaque lettre dans « Siya », approche comprise
  const DOT = { x: 69, y: 609, w: 153, h: 115 }; // le point du « i » : un rectangle, de la largeur du fût
  const STEM = 527; // sommet du fût, où le point touche avant de remonter à sa place
  const CARET_H = 724; // le curseur monte du pied des lettres au sommet du point
  const CROUCHED = 0.8; // hauteur du curseur tassé, avant le saut
  const STOPS = [56, 868, 1108, 1806, 2546]; // bord gauche du curseur avant et après chaque lettre

  /* ---------- outils ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const out3 = (p) => 1 - (1 - p) ** 3;
  const out4 = (p) => 1 - (1 - p) ** 4;
  const outExpo = (p) => (p >= 1 ? 1 : 1 - 2 ** (-10 * p));
  const smooth = (p) => p ** 3 * (p * (6 * p - 15) + 10); // part et arrive sans vitesse ni secousse
  const spring = (p) => (p - 0.05 * (1 - Math.exp(-p / 0.05))) / 0.95; // un élan, puis une vitesse constante
  const outBack = (p, s = 2.2) => 1 + (s + 1) * (p - 1) ** 3 + s * (p - 1) ** 2;
  const el = (name, attrs, parent) => {
    const node = document.createElementNS(NS, name);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  };
  const seen = new WeakMap(); // dernière valeur écrite : on ne touche à la page que si elle change
  const set = (node, attrs) => {
    let last = seen.get(node);
    if (!last) seen.set(node, (last = {}));
    for (const k in attrs) {
      if (last[k] === attrs[k]) continue;
      last[k] = attrs[k];
      if (attrs[k] === null) node.removeAttribute(k);
      else node.setAttribute(k, attrs[k]);
    }
  };
  const show = (node, on) => set(node, { visibility: on ? 'visible' : 'hidden' });
  /** Place un contour : échelle k (px par unité), origine de la lettre en x, ligne de base en y. */
  const place = (node, k, x, y, sy = 1) => set(node, { transform: `matrix(${k.toFixed(5)} 0 0 ${(-k * sy).toFixed(5)} ${x.toFixed(2)} ${y.toFixed(2)})` });
  /** Rectangle centré sur (cx, cy), tourné de r degrés. */
  const block = (node, cx, cy, w, h, r = 0) => set(node, { x: (-w / 2).toFixed(2), y: (-h / 2).toFixed(2), width: w.toFixed(2), height: h.toFixed(2), transform: `translate(${cx.toFixed(2)} ${cy.toFixed(2)}) rotate(${r.toFixed(1)})` });
  const poly = (p) => {
    let d = 'M';
    for (let i = 0; i < G.y.length; i += 2) d += `${i ? 'L' : ''}${lerp(G.y[i], G.Y[i], p).toFixed(1)} ${lerp(G.y[i + 1], G.Y[i + 1], p).toFixed(1)}`;
    return `${d}Z`;
  };

  /* ---------- dessin ---------- */
  const svg = el('svg', { class: 'intro__svg', focusable: 'false' });
  const defs = el('defs', {}, svg);
  const clip = (id) => el('rect', { x: 0, y: 0, width: 0, height: 0 }, el('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, defs));
  const wipe = clip('introWipe');
  const mask1 = clip('introMask1');
  const mask2 = clip('introMask2');
  const hole = el('path', { 'clip-rule': 'evenodd' }, el('clipPath', { id: 'introHole', clipPathUnits: 'userSpaceOnUse' }, defs));
  // ce qui couvre la page, d'un seul bloc : le cercle le perce, et dedans on ne voit que la vraie page
  const cover = el('g', {}, svg);
  const bg = el('rect', { class: 'intro__bg', x: 0, y: 0, width: '100%', height: '100%' }, cover);
  const ring = el('circle', { class: 'intro__ring' }, cover);
  const line = el('g', {}, cover);
  const mono = [...'$whoami'].map((c, i) => el('path', { d: G.mono[c], class: i ? 'intro__ink' : 'intro__muted' }, line));
  const word = el('g', { 'clip-path': 'url(#introWipe)', class: 'intro__ink' }, cover);
  const L = { S: el('path', { d: G.S }, word), ı: el('path', { d: G.ı }, word), y: el('path', { d: poly(0) }, word), a: el('path', { d: G.a }, word) };
  const g1 = el('g', { 'clip-path': 'url(#introMask1)', class: 'intro__ink' }, cover);
  const g2 = el('g', { 'clip-path': 'url(#introMask2)', class: 'intro__ink' }, cover);
  const rest = [
    [el('path', { d: G.n }, g1), 0, 2],
    [el('path', { d: G.n }, g1), 0, 3],
    [el('path', { d: G.a }, g2), 1, 2],
    [el('path', { d: G.k }, g2), 1, 3],
    [el('path', { d: G.a }, g2), 1, 4],
  ];
  // éclats : de petits carrés, comme des pixels (écart final en x et y, taille, rotation)
  const BITS = [[-430, 90, 66, -200], [-340, 300, 46, 160], [-215, 170, 40, -180], [-110, 440, 58, 120], [90, 380, 42, -140], [190, 200, 62, 200], [310, 390, 40, -170], [420, 140, 54, 180], [540, 270, 36, -120]];
  const bits = BITS.map(() => el('rect', { class: 'intro__amber' }, svg));
  const caret = el('rect', { class: 'intro__amber' }, svg);

  /* ---------- mesures ---------- */
  let W, H, K, X0, Y0, KM, XM, YM;
  let target; // place des lettres dans le titre, mesurée à T.aim ; null : pas de titre à l'écran, ou sa police manque
  let shape = 0; // où en est le passage du « y » au « Y »
  let opened; // la partie déjà ouverte de la page, un cercle
  function layout() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    const size = Math.min((W * 0.74) / 2.473, H * 0.3, 280); // corps du mot, en px
    K = size / 1000;
    X0 = W / 2 - 1264.5 * K;
    Y0 = H / 2 + 300 * K;
    const small = clamp(size * 0.15, 17, 26);
    KM = small / 1000;
    XM = X0 + 56 * K;
    YM = Y0 - CARET_H * K - small * 1.35;
    set(svg, { viewBox: `0 0 ${W} ${H}` });
    mono.forEach((m, i) => place(m, KM, XM + (i ? i + 1 : 0) * 600 * KM, YM));
    target = undefined;
    opened = { cx: 0, cy: 0, r: 0 };
  }
  /** Où se trouve chaque lettre du titre, une fois la page en place. Rien si le titre n'est pas à l'écran. */
  function aim() {
    const lines = [...document.querySelectorAll('.hero__name-line')];
    if (lines.length < 2) return null;
    const css = getComputedStyle(lines[0]);
    const size = parseFloat(css.fontSize);
    if (document.fonts && !document.fonts.check(`${css.fontWeight} ${size}px "Archivo Variable"`)) return null;
    const range = document.createRange();
    const snap = navigator.vendor.startsWith('Apple') ? (v) => v : Math.round; // Chrome pose le texte sur un pixel entier
    const rows = lines.map((l) => {
      const text = l.firstChild;
      // une boîte vide se pose sur la ligne de base : elle la donne au pixel près, quel que soit le navigateur
      const probe = document.createElement('span');
      probe.style.cssText = 'display:inline-block;width:0;height:0';
      l.prepend(probe);
      const y = snap(probe.getBoundingClientRect().bottom);
      probe.remove();
      return [...text.data.trim()].map((_, i) => {
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        return { x: range.getBoundingClientRect().left, y };
      });
    });
    const [a, b] = rows;
    if (a.length !== 4 || b.length !== 5 || a[0].y < 0 || b[0].y > H) return null;
    return { k: size / 1000, rows };
  }

  /* ---------- une image de l'intro, à l'instant t ---------- */
  /** Le cercle s'ouvre une fois les lettres posées ; sans titre où les poser, à l'instant où elles seraient parties. */
  const opensAt = () => (target ? T.open : T.fly);

  function draw(t) {
    const u = (from, length) => clamp((t - from) / length);
    if (target === undefined && t >= T.aim) target = aim();

    // « $ whoami » : le curseur glisse d'une lettre à la suivante
    const typed = T.keys.filter((k) => t >= k).length;
    const cell = typed ? typed - 1 + out3(u(T.keys[typed - 1], T.glide)) : 0;
    mono.forEach((m, i) => show(m, i <= typed));
    set(line, { opacity: (1 - u(T.fly - 140, 240)).toFixed(3) });

    // le mot s'écrit d'un seul geste : le curseur découvre chaque lettre en passant, et s'y attarde à peine
    const written = u(T.word, T.wordFor);
    const stroke = lerp(written, smooth(written), 0.5) * 4;
    const n = Math.min(3, Math.floor(stroke));
    const caretX = lerp(STOPS[n], STOPS[n + 1], lerp(stroke - n, smooth(stroke - n), 0.6));
    // jusqu'à son bord gauche, à un cheveu près : la queue du « y », plus basse que lui, n'apparaît qu'après son passage
    set(wipe, { x: 0, y: 0, width: t >= T.leap ? W : Math.max(0, X0 + caretX * K + 1).toFixed(2), height: H });
    show(word, t >= T.word);

    // l'arrivée du point : le fût plie, puis revient en ressort
    const land = u(T.land, T.settle);
    const dent = 0.17 * Math.exp(-4.2 * land) * Math.sin(8.5 * land) * (1 - land);

    // les lettres rejoignent le titre
    const fly = (i) => (target ? smooth(u(T.fly + i * T.flyStep, T.flyFor)) : 0);
    const spot = (c, row, col, p) => ({ k: lerp(K, target ? target.k : K, p), x: lerp(X0 + PEN[c] * K, target ? target.rows[row][col].x : 0, p), y: lerp(Y0, target ? target.rows[row][col].y : 0, p) - Math.sin(Math.PI * p) * (row ? -110 : 430) * K });
    const pS = spot('S', 1, 0, fly(2));
    const pI = spot('ı', 1, 1, fly(3));
    const pY = spot('y', 0, 0, fly(0));
    const pA = spot('a', 0, 1, fly(1));
    place(L.S, pS.k, pS.x, pS.y);
    place(L.ı, pI.k, pI.x, pI.y, 1 - dent);
    place(L.y, pY.k, pY.x, pY.y);
    place(L.a, pA.k, pA.x, pA.y);
    const morph = fly(0);
    if (morph !== shape) L.y.setAttribute('d', poly((shape = morph)));

    // « nn » et « aka » montent derrière la ligne de base
    rest.forEach(([node, row, col], i) => {
      const p = target ? out4(u(T.rest + i * T.restStep, T.restFor)) : 0;
      show(node, p > 0);
      if (target) place(node, target.k, target.rows[row][col].x, target.rows[row][col].y + (1 - p) * 760 * target.k);
    });
    if (target) [mask1, mask2].forEach((m, row) => set(m, { x: 0, y: target.rows[row][0].y - 900 * target.k, width: W, height: 914 * target.k }));

    // le curseur, un seul objet du début à la fin : il tape la commande, descend en grandissant, écrit le mot, saute, puis
    // devient le point du « i »
    if (t < T.leap) {
      const down = u(T.enter, T.drop);
      const across = smooth(down);
      const crouch = smooth(u(T.crouch, T.leap - T.crouch));
      const h = CARET_H * K * lerp(1, CROUCHED, crouch);
      block(
        caret,
        lerp(XM + (cell + 2.36) * 600 * KM, X0 + (caretX + DOT.w / 2) * K, across),
        lerp(YM - 340 * KM, Y0 - h / 2, out3(down)), // il descend d'abord : il ne passe pas sur la commande
        lerp(600 * KM, DOT.w * K * (1 + 0.14 * crouch), across),
        lerp(1100 * KM, h, across),
      );
    } else if (t < T.land) {
      const air = spring(u(T.leap, T.land - T.leap));
      const from = { x: X0 + (STOPS[4] + DOT.w / 2) * K, y: Y0 - (CARET_H * CROUCHED * K) / 2 };
      const to = { x: X0 + (PEN.ı + DOT.x + DOT.w / 2) * K, y: Y0 - (STEM + DOT.h / 2) * K };
      const top = Y0 - 1980 * K; // sommet de la courbe : un saut au-dessus du mot
      const shrink = out3(clamp(air * 1.4));
      block(caret, lerp(from.x, to.x, air), (1 - air) ** 2 * from.y + 2 * air * (1 - air) * top + air ** 2 * to.y, DOT.w * K * lerp(1.14, 1, shrink), lerp(CARET_H * CROUCHED, DOT.h, shrink) * K, -180 * smooth(air));
    } else {
      // il touche le fût, s'écrase un peu avec lui, puis remonte à sa place
      const press = 0.42 * Math.sin(Math.PI * Math.min(1, land * 3.1));
      const h = DOT.h * (1 - press);
      const cy = lerp(STEM * (1 - dent) + h / 2, DOT.y + DOT.h / 2, outBack(clamp((land - 0.15) / 0.85)));
      block(caret, pI.x + (DOT.x + DOT.w / 2) * pI.k, pI.y - cy * pI.k, DOT.w * pI.k * (1 + press * 0.55), h * pI.k);
    }

    // éclats : ils partent vite, freinent, retombent un peu et s'éteignent
    bits.forEach((node, i) => {
      const [dx, dy, size, spin] = BITS[i];
      const life = u(T.land, 560 + (i % 3) * 90);
      const on = life > 0 && life < 1;
      show(node, on);
      if (!on) return;
      const far = outExpo(life);
      const side = size * K * (1 - life ** 3);
      block(node, X0 + (PEN.ı + 145 + dx * far) * K, Y0 - (590 + dy * far - 260 * life * life) * K, side, side, spin * far);
    });

    // la page s'ouvre en cercle depuis le point ; l'anneau ambre borde l'ouverture
    const reveal = smooth(u(opensAt(), T.openFor));
    show(cover, reveal < 1);
    show(ring, reveal > 0 && reveal < 1);
    if (reveal > 0) {
      const cx = pI.x + (DOT.x + DOT.w / 2) * pI.k;
      const cy = pI.y - (DOT.y + DOT.h / 2) * pI.k;
      const r = reveal * (Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 40);
      const band = lerp(Math.min(30, 12 + W * 0.014), 4, reveal);
      opened = { cx, cy, r };
      set(hole, { d: `M0 0H${W}V${H}H0ZM${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z` });
      set(ring, { cx, cy, r: r + band / 2, 'stroke-width': band.toFixed(2), opacity: (1 - reveal ** 3).toFixed(3) });
    }
    set(cover, { 'clip-path': reveal > 0 ? 'url(#introHole)' : null });
    // le point ambre reprend la couleur du titre ; sans titre dessous, il s'efface dès que le cercle s'ouvre
    set(caret, { opacity: (1 - (target ? u(T.cool, T.coolFor) : u(T.fly, 300))).toFixed(3) });
  }

  /* ---------- lecture ---------- */
  // un à-coup de plus de STEP ms ralentit l'intro un instant, au lieu de lui faire sauter des images ; ses mouvements n'en
  // sont allongés que de SLACK ms en tout, pour qu'un ordinateur qui dessine lentement ne la fasse pas durer
  const STEP = 40;
  const SLACK = 400;
  let frame = 0;
  let playing = false;
  let run = 0;
  let fade = null;
  let calm = false; // la page a fini de se préparer
  let entrances = null;
  const passed = { opened: false, ready: false, ended: false };
  const GESTURES = ['pointerdown', 'wheel', 'touchmove', 'keydown'];

  /** L'entrée du reste du hero. Elle attend l'ouverture, en pause (intro.css), et repart par l'API des animations : une
   *  classe de plus sur la page en ferait recalculer tous les styles au moment précis où le cercle s'ouvre. */
  function heroEntrances() {
    if (!entrances) entrances = document.querySelector('.hero').getAnimations({ subtree: true }).filter((a) => !a.effect.target.classList.contains('hero__name-line'));
    return entrances;
  }
  function open() {
    if (passed.opened) return;
    passed.opened = true;
    heroEntrances().forEach((a) => a.play());
    stage.classList.add('is-open'); // la page reçoit de nouveau les gestes
  }
  /** La page est entièrement visible : les sections et la scène 3D peuvent démarrer (src/core/intro.js). */
  function ready() {
    if (passed.ready) return;
    passed.ready = true;
    window.dispatchEvent(new Event('pf:intro-end'));
  }
  function end() {
    if (passed.ended) return;
    open();
    ready();
    passed.ended = true;
    playing = false;
    cancelAnimationFrame(frame);
    GESTURES.forEach((g) => window.removeEventListener(g, skip));
    window.removeEventListener('resize', turned);
    root.classList.remove('has-intro');
    stage.classList.remove('is-moving');
    svg.remove();
  }
  /** La fenêtre change de largeur, téléphone tourné par exemple : les mesures ne valent plus, la page s'affiche. */
  function turned() {
    if (stage.clientWidth !== W) end();
  }
  /** Un toucher sur ce qui est encore caché ne sert qu'à passer l'intro : son clic, qui arrive juste après, n'ouvre pas ce
   *  qui est dessous. Dans la partie déjà ouverte, il agit comme d'habitude. */
  function swallowClick() {
    const stop = (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    window.addEventListener('click', stop, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', stop, { capture: true }), 600);
  }
  function skip(e) {
    if (!playing) return;
    playing = false;
    if (e.type === 'pointerdown' && Math.hypot(e.clientX - opened.cx, e.clientY - opened.cy) >= opened.r) swallowClick();
    cancelAnimationFrame(frame);
    open();
    const current = run;
    fade = stage.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out', fill: 'forwards' });
    fade.onfinish = () => {
      if (current !== run) return;
      end();
      fade.cancel();
    };
  }
  function prepare(again) {
    passed.opened = false;
    passed.ready = false;
    passed.ended = false;
    root.classList.add('has-intro');
    stage.classList.remove('is-open', 'is-moving');
    stage.appendChild(svg);
    stage.classList.add('is-drawn'); // le fond est peint par le dessin : il peut s'ouvrir
    layout();
    if (!again) return;
    // relecture : le reste du hero reprend son entrée du début, et l'attend comme au chargement
    heroEntrances().forEach((a) => {
      a.pause();
      a.currentTime = 0;
    });
  }
  function play(again = false) {
    cancelAnimationFrame(frame);
    run += 1;
    if (fade) fade.cancel();
    prepare(again);
    playing = true;
    let first = 0;
    let last = 0;
    let t = 0;
    let slack = T.patience - T.enter; // pendant la frappe
    GESTURES.forEach((g) => window.addEventListener(g, skip, { passive: true }));
    window.addEventListener('resize', turned);
    const tick = (now) => {
      if (!playing) return;
      const moving = stage.classList.contains('is-moving');
      first = first || now;
      last = last || now;
      const held = Math.min(Math.max(0, now - last - STEP), slack);
      slack -= held;
      t += (now - last - held) / PACE;
      last = now;
      if (t > T.enter && !moving) {
        // la commande est tapée : la suite, tout en mouvement, attend que la page soit au calme
        if (calm || now - first > T.patience) {
          stage.classList.add('is-moving');
          slack = SLACK;
        } else t = T.enter;
      }
      try {
        draw(t);
      } catch (err) {
        end(); // jamais de page cachée derrière un dessin en panne
        throw err;
      }
      const opensFully = opensAt() + T.openFor;
      if (t >= (target ? T.rise : T.fly)) open();
      if (t >= opensFully) ready();
      if (t >= (target ? T.end : opensFully)) end();
      else frame = requestAnimationFrame(tick);
    };
    draw(0);
    frame = requestAnimationFrame(tick);
  }

  window.addEventListener('pf:intro-calme', () => {
    calm = true;
  });
  if (root.classList.contains('has-intro')) play();
  window.addEventListener('pf:intro-play', () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    play(true);
  });
}
