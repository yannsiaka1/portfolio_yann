// Avis : les messages reçus, un fichier par personne dans content/avis/, forment la section « Avis » des deux pages
// d'accueil, à la place du repère <!-- avis -->, juste sous le premier écran. Sans avis publié, elle n'existe pas.
// Mode d'emploi, modèle et message pour demander un avis : content/avis/README.md
//
// Un avis se publie seulement avec la date où la personne a accepté d'être citée (accord). Les brouillons
// (draft: true) se voient avec npm run dev et sur les aperçus Vercel, jamais sur le site en ligne. Un fichier mal
// rempli arrête le build avec ce qu'il faut corriger.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const CONTENT = 'content/avis';
const SAMPLE = 'modele.md';
const HOME = { '/index.html': 'fr', '/en/index.html': 'en' };
const MARK = '<!-- avis -->';
const KEYS = ['nom', 'role', 'role_en', 'projet', 'langue', 'phrase', 'phrase_en', 'phrase_fr', 'photo', 'accord', 'draft'];
const PROJECTS = ['precious', 'glorious-hall', 'veille-animation', 'lynx-eyes', 'easytravel', 'easy-life', 'erp']; // #projet-… de la page
const LANGS = ['fr', 'en'];

const TEXT = {
  fr: { up: './', path: '~/avis', eyebrow: 'Avis', title: 'Ce qu’on dit <em>de mon travail.</em>', more: 'Tout lire', project: 'Voir le projet', draft: 'Brouillon', from: { en: 'Traduit de l’anglais' }, in: { en: 'En anglais' } },
  en: { up: '../', path: '~/reviews', eyebrow: 'Reviews', title: 'What they say <em>about my work.</em>', more: 'Read it all', project: 'See the project', draft: 'Draft', from: { fr: 'Translated from French' }, in: { fr: 'In French' } },
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** Apostrophe typographique et, en français, espace insécable avant la ponctuation double. */
function text(s, lang) {
  const t = String(s).replace(/([\p{L}\p{N}])'(?=[\p{L}\p{N}])/gu, '$1’');
  return esc(lang === 'fr' ? t.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : t);
}

/** L'en-tête « clé: valeur » entre deux lignes ---, puis, s'il y a lieu, le message entier. */
function parse(root, file, fail) {
  const parts = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n([\s\S]*))?$/.exec(readFileSync(join(root, CONTENT, file), 'utf8').replace(/^\uFEFF/, ''));
  if (!parts) fail('l’en-tête manque, entre deux lignes « --- » (voir modele.md).');
  const data = {};
  for (const line of parts[1].split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    const [, key, value] = /^([a-z_]+)\s*:\s*(.*?)\s*$/.exec(line) || fail(`ligne illisible : « ${line} » (attendu : clé: valeur).`);
    if (!KEYS.includes(key)) fail(`clé inconnue : « ${key} ». Clés possibles : ${KEYS.join(', ')}.`);
    data[key] = value.replace(/^"(.*)"$/, '$1');
  }
  return { data, body: (parts[2] || '').trim() };
}

/** Lit un avis et vérifie qu'il est complet. */
function read(root, file) {
  const fail = (message) => {
    throw new Error(`${CONTENT}/${file} : ${message}`);
  };
  const { data, body } = parse(root, file, fail);
  const lang = data.langue || 'fr';
  for (const key of ['nom', 'role', 'phrase']) if (!data[key]) fail(`« ${key} » est vide.`);
  if (!LANGS.includes(lang)) fail(`langue « ${lang} » : écrire fr ou en.`);
  if (data.projet && !PROJECTS.includes(data.projet)) fail(`projet « ${data.projet} » inconnu. Projets possibles : ${PROJECTS.join(', ')}.`);
  if (data.photo && !existsSync(join(root, CONTENT, 'images', data.photo))) fail(`photo introuvable dans ${CONTENT}/images/ : ${data.photo}`);
  const draft = data.draft === 'true';
  if (!draft && !/^\d{4}-\d{2}-\d{2}$/.test(data.accord || '')) fail('« accord » manque : la date (AAAA-MM-JJ) où la personne a accepté d’être citée avec son nom. Sans elle, garder « draft: true ».');
  // un texte d'exemple oublié passerait pour les mots de la personne
  if (!draft && existsSync(join(root, CONTENT, SAMPLE))) {
    const sample = parse(root, SAMPLE, fail);
    for (const key of ['nom', 'role', 'role_en', 'phrase', 'phrase_en', 'phrase_fr']) if (data[key] && data[key] === sample.data[key]) fail(`« ${key} » garde le texte du modèle.`);
    if (body && body === sample.body) fail('le message garde le texte du modèle : le remplacer, ou le supprimer.');
  }
  return { ...data, lang, draft, paragraphs: body ? body.split(/\r?\n\s*\r?\n/).map((p) => p.replace(/\s+/g, ' ').trim()) : [] };
}

/** Les avis à montrer, du plus récent au plus ancien. */
export function readReviews(root, { drafts = false } = {}) {
  const dir = join(root, CONTENT);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md') && !['README.md', SAMPLE].includes(f))
    .map((f) => read(root, f))
    .filter((r) => drafts || !r.draft)
    .sort((a, b) => (b.accord || '9').localeCompare(a.accord || '9'));
}

/** La section « Avis » d'une page d'accueil ; rien du tout sans avis. */
export function section(reviews, lang) {
  if (!reviews.length) return '';
  const t = TEXT[lang];
  const item = (r) => {
    // la phrase dans la langue de la page : l'original, ou sa traduction, qui se dit ; à défaut, l'original tel quel
    const translated = r.lang !== lang && r[`phrase_${lang}`];
    const quote = translated || r.phrase;
    const quoteLang = translated ? lang : r.lang;
    const foreign = quoteLang === lang ? '' : ` lang="${quoteLang}"`;
    const notes = [r.draft && t.draft, translated && t.from[r.lang], foreign && t.in[r.lang]].filter(Boolean);
    const role = (lang === 'en' && r.role_en) || r.role;
    return `        <li class="avis__item">
          <figure class="avis__figure">
            <blockquote class="avis__quote"${foreign}><p>${text(quote, quoteLang)}</p></blockquote>
${notes.length ? `            <p class="avis__note">${notes.join('. ')}</p>\n` : ''}${
  r.paragraphs.length
    ? `            <details class="avis__more"><summary>${t.more}</summary><div${r.lang === lang ? '' : ` lang="${r.lang}"`}>${r.paragraphs.map((p) => `<p>${text(p, r.lang)}</p>`).join('')}</div></details>\n`
    : ''
}            <figcaption class="avis__who">${
      r.photo ? `<img class="avis__photo" src="${t.up}content/avis/images/${esc(r.photo)}" width="96" height="96" alt="" loading="lazy" decoding="async">` : ''
    }<span class="avis__name"><strong translate="no">${esc(r.nom)}</strong><span>${text(role, lang)}</span></span>${
      r.projet ? `<a class="link link--standalone" href="#projet-${r.projet}">${t.project}</a>` : ''
    }</figcaption>
          </figure>
        </li>`;
  };
  return `<!-- ============ AVIS (content/avis/, scripts/avis.mjs) ============ -->
  <section class="section" id="avis" data-path="${t.path}" aria-labelledby="avis-label">
    <div class="container">
      <div class="section-head">
        <p class="eyebrow" id="avis-label">${t.eyebrow}</p>
        <h2 id="avis-title" data-reveal="words">${t.title}</h2>
      </div>
      <ul class="avis" role="list">
${reviews.map(item).join('\n')}
      </ul>
    </div>
  </section>`;
}

/** Extension Vite. drafts : inclure les brouillons ; strict : un avis mal rempli arrête le build au lieu d'être signalé. */
export function avis({ root, drafts, strict }) {
  return {
    name: 'avis',
    transformIndexHtml: {
      order: 'pre', // avant Vite, qui publie alors les photos comme les autres images
      handler(html, ctx) {
        const lang = HOME[ctx.path];
        if (!lang) return html;
        let reviews = [];
        try {
          reviews = readReviews(root, { drafts });
        } catch (err) {
          if (strict) throw err;
          console.error(`\n[avis] ${err.message}\n`);
        }
        return html.replace(MARK, () => section(reviews, lang));
      },
    },
    configureServer(server) {
      const dir = join(root, CONTENT);
      server.watcher.add(dir);
      server.watcher.on('all', (event, file) => {
        if (file.startsWith(dir)) server.ws.send({ type: 'full-reload' });
      });
    },
  };
}
