// Intro « Siya », à la première visite de la page d'accueil. Le terminal demande « whoami », le site répond « Siya » : le
// curseur ambre écrit le mot, saute et devient le point du « i ». Puis les lettres rejoignent le titre (« ya » ouvre
// « Yann », « Si » ouvre « Siaka ») et la page s'ouvre en cercle depuis ce point. Environ 2,4 s.
//
// Tout est dessiné en SVG à partir des contours d'Archivo (traces.json, scripts/intro-traces.py) : aucun changement de
// police visible, et les lettres se posent exactement sur celles du titre. Le titre et le reste de la page sont affichés
// dessous dès le premier instant : l'intro ne retarde ni le chargement, ni les moteurs de recherche, ni les lecteurs
// d'écran. Un toucher, une touche ou la molette la passe.
//
// Le script en ligne de <head> décide si elle joue (classe has-intro) : jamais avec « réduire les animations », jamais
// quand l'adresse vise une section, et une seule fois par navigateur. « Rejouer l'intro », dans le pied de page, la relance.
// Ce fichier a sa propre balise, avant le script principal (scripts/intro.mjs) : il démarre sans l'attendre.
import G from './traces.json';

const SEEN = 'intro'; // clé gardée par le navigateur, lue par le script en ligne

const root = document.documentElement;
const stage = document.getElementById('intro');

if (stage) {
  /* ---------- repères, en millièmes de cadratin ---------- */
  const PEN = { S: 0, ı: 826, y: 1087, a: 1722 }; // position de chaque lettre dans « Siya », approche comprise
  const DOT = { x: 69, y: 609, w: 153, h: 115 }; // le point du « i » : un rectangle, de la largeur du fût
  const CARET_H = 724; // le curseur monte du pied des lettres au sommet du point
  const STOPS = [56, 868, 1108, 1806, 2546]; // bord gauche du curseur avant et après chaque lettre

  /* ---------- déroulé, en millisecondes ---------- */
  const T = {
    keys: [40, 78, 110, 150, 186, 220], // w h o a m i
    enter: 300,
    grow: 70,
    word: 360, // S i y a, une frappe toutes les `key` ms
    key: 80,
    crouch: 690,
    leap: 750,
    land: 1030,
    fly: 1320,
    flyFor: 400,
    flyStep: 16,
    rest: 1640, // « nn » et « aka »
    restFor: 280,
    restStep: 30,
    open: 1760,
    openFor: 620,
    cool: 2380, // le point ambre reprend la couleur du titre
    coolFor: 360,
  };
  T.end = T.cool + T.coolFor;

  /* ---------- outils ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const out3 = (p) => 1 - (1 - p) ** 3;
  const outExpo = (p) => (p >= 1 ? 1 : 1 - 2 ** (-10 * p));
  const inOut = (p) => (p < 0.5 ? 8 * p ** 4 : 1 - (-2 * p + 2) ** 4 / 2);
  const inOutSoft = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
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
  let W, H, K, X0, Y0, KM, XM, YM, target;
  let shape = 0; // où en est le passage du « y » au « Y »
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
    target = null;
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
  function draw(t) {
    const u = (from, length) => clamp((t - from) / length);

    // « $ whoami »
    const typed = T.keys.filter((k) => t >= k).length;
    mono.forEach((m, i) => show(m, i <= typed));
    set(line, { opacity: (1 - u(T.fly - 90, 140)).toFixed(3) });

    // le mot s'écrit : le curseur découvre chaque lettre en passant
    const n = clamp(Math.floor((t - T.word) / T.key), 0, 3);
    const stroke = out3(u(T.word + n * T.key, T.key * 0.92));
    const caretX = lerp(STOPS[n], STOPS[n + 1], stroke);
    const flying = t >= T.fly;
    set(wipe, flying ? { x: 0, y: 0, width: W, height: H } : { x: 0, y: 0, width: Math.max(0, X0 + (caretX + 76) * K).toFixed(2), height: H });
    if (t >= T.leap) set(wipe, { width: W });
    show(word, t >= T.word);

    // l'arrivée du point : le « i » plie, le point rebondit
    const land = u(T.land, 230);
    const dent = t >= T.land ? 0.1 * Math.sin(Math.PI * Math.min(1, land * 1.15)) * (1 - land * 0.4) : 0;

    // les lettres rejoignent le titre
    if (flying && !target) target = aim() || 'fade';
    const goal = target && target !== 'fade' ? target : null;
    const fly = (i) => (goal ? inOut(u(T.fly + i * T.flyStep, T.flyFor)) : 0);
    const spot = (c, row, col, p) => ({ k: lerp(K, goal ? goal.k : K, p), x: lerp(X0 + PEN[c] * K, goal ? goal.rows[row][col].x : 0, p), y: lerp(Y0, goal ? goal.rows[row][col].y : 0, p) - Math.sin(Math.PI * p) * (row ? -110 : 430) * K });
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
      const p = goal ? outExpo(u(T.rest + i * T.restStep, T.restFor)) : 0;
      show(node, p > 0);
      if (goal) place(node, goal.k, goal.rows[row][col].x, goal.rows[row][col].y + (1 - p) * 760 * goal.k);
    });
    if (goal) [mask1, mask2].forEach((m, row) => set(m, { x: 0, y: goal.rows[row][0].y - 900 * goal.k, width: W, height: 914 * goal.k }));

    // le curseur : petit dans la commande, grand dans le mot, puis point du « i »
    if (t < T.enter) {
      block(caret, XM + (typed + 2.36) * 600 * KM, YM - 340 * KM, 600 * KM, 1100 * KM);
    } else if (t < T.leap) {
      const grow = out3(u(T.enter, T.grow));
      const crouch = Math.sin((Math.PI / 2) * u(T.crouch, T.leap - T.crouch));
      const h = CARET_H * K * grow * (1 - 0.2 * crouch);
      block(caret, X0 + (caretX + DOT.w / 2) * K, Y0 - h / 2, DOT.w * K * (1 + 0.14 * crouch), h);
    } else {
      const air = u(T.leap, T.land - T.leap);
      const home = { x: pI.x + (DOT.x + DOT.w / 2) * pI.k, y: pI.y - (DOT.y + DOT.h / 2) * pI.k };
      if (air < 1) {
        const from = { x: X0 + (STOPS[4] + DOT.w / 2) * K, y: Y0 - (CARET_H / 2) * K };
        const top = Y0 - 1980 * K; // sommet de la courbe : un saut au-dessus du mot
        const x = lerp(from.x, home.x, air);
        const y = (1 - air) ** 2 * from.y + 2 * air * (1 - air) * top + air ** 2 * home.y;
        const shrink = out3(clamp(air * 1.5));
        block(caret, x, y, DOT.w * K, lerp(CARET_H, DOT.h, shrink) * K, -180 * out3(clamp(air * 1.25)));
      } else {
        // il touche le fût, s'écrase un peu, puis remonte à sa place
        const settle = outBack(land);
        const press = (1 - clamp(land * 2.2)) * 0.45;
        block(caret, home.x, home.y + (DOT.y - 527) * (1 - settle) * pI.k + dent * 527 * pI.k, DOT.w * pI.k * (1 + press * 0.55), DOT.h * pI.k * (1 - press));
      }
    }

    // éclats : ils partent vite, freinent, retombent un peu et s'éteignent
    bits.forEach((node, i) => {
      const [dx, dy, size, spin] = BITS[i];
      const life = u(T.land, 360 + (i % 3) * 60);
      const on = life > 0 && life < 1;
      show(node, on);
      if (!on) return;
      const far = outExpo(life);
      const side = size * K * (1 - life ** 3);
      block(node, X0 + (PEN.ı + 145 + dx * far) * K, Y0 - (590 + dy * far - 260 * life * life) * K, side, side, spin * far);
    });

    // la page s'ouvre en cercle depuis le point ; l'anneau ambre borde l'ouverture
    const open = goal ? inOutSoft(u(T.open, T.openFor)) : 0;
    show(cover, t < T.cool || !goal);
    show(ring, open > 0 && open < 1);
    if (open > 0) {
      const cx = pI.x + (DOT.x + DOT.w / 2) * pI.k;
      const cy = pI.y - (DOT.y + DOT.h / 2) * pI.k;
      const r = open * (Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 40);
      const band = lerp(Math.min(30, 12 + W * 0.014), 4, open);
      set(hole, { d: `M0 0H${W}V${H}H0ZM${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z` });
      set(ring, { cx, cy, r: r + band / 2, 'stroke-width': band.toFixed(2), opacity: (1 - open ** 3).toFixed(3) });
    }
    set(cover, { 'clip-path': open > 0 ? 'url(#introHole)' : null });
    set(caret, { opacity: (1 - u(T.cool, T.coolFor)).toFixed(3) });
    if (target === 'fade') stage.style.opacity = (1 - u(T.fly, 260)).toFixed(3); // titre hors de l'écran ou police absente : simple fondu
  }

  /* ---------- lecture ---------- */
  let frame = 0;
  let playing = false;
  let run = 0;
  let fade = null;
  const passed = { opened: false, ready: false, ended: false };
  const GESTURES = ['pointerdown', 'wheel', 'touchmove', 'keydown'];
  function open() {
    if (passed.opened) return;
    passed.opened = true;
    root.classList.add('intro-open'); // le reste du hero entre en scène (hero.css)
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
    root.classList.remove('has-intro');
    svg.remove();
  }
  /** Le toucher qui passe l'intro s'arrête là : son clic, qui arrive juste après, n'ouvre pas ce qui est dessous. */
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
    if (e.type === 'pointerdown') swallowClick();
    cancelAnimationFrame(frame);
    open();
    const current = run;
    fade = stage.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
    fade.onfinish = () => {
      if (current !== run) return;
      end();
      fade.cancel();
    };
  }
  function prepare() {
    passed.opened = false;
    passed.ready = false;
    passed.ended = false;
    root.classList.add('has-intro');
    root.classList.remove('intro-open');
    stage.classList.remove('is-open');
    stage.style.opacity = '';
    stage.appendChild(svg);
    stage.classList.add('is-drawn'); // le fond est peint par le dessin : il peut s'ouvrir
    layout();
  }
  /** Relecture : le reste du hero reprend son entrée du début, et l'attend comme à la première visite (intro.css). */
  function rewindHero() {
    document.querySelectorAll('.hero *').forEach((node) => {
      if (node.classList.contains('hero__name-line')) return;
      node.getAnimations().forEach((a) => {
        if (/^(hero|teaser)-/.test(a.animationName)) a.currentTime = 0;
      });
    });
  }
  function play(again = false) {
    cancelAnimationFrame(frame);
    run += 1;
    if (fade) fade.cancel();
    prepare();
    if (again) rewindHero();
    playing = true;
    let start = 0;
    GESTURES.forEach((g) => window.addEventListener(g, skip, { passive: true }));
    const tick = (now) => {
      if (!playing) return;
      start = start || now;
      const t = now - start;
      draw(t);
      if (t >= T.open) open();
      if (t >= T.cool) ready();
      if (t >= T.end || (target === 'fade' && t >= T.fly + 260)) end();
      else frame = requestAnimationFrame(tick);
    };
    draw(0);
    frame = requestAnimationFrame(tick);
  }

  if (root.classList.contains('has-intro')) {
    try {
      localStorage.setItem(SEEN, '1');
    } catch (err) {
      /* stockage refusé : le script en ligne ne la joue pas non plus */
    }
    play();
  }
  window.addEventListener('pf:intro-play', () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    play(true);
  });
}
