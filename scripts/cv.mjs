// Rend le CV en PDF, en français et en anglais, depuis scripts/cv/contenu.mjs : npm run cv
//
//   public/cv/yann-siaka-cv.pdf      CV en français
//   public/cv/yann-siaka-cv-en.pdf   CV en anglais
//
// Une seule mise en page pour les deux langues : celle du CV d'origine (format Lettre, une page, Arimo, la famille
// de Liberation Sans), avec les liens cliquables. Les polices sont incluses dans la page : le rendu est le même sur
// tous les ordinateurs. Chaque PDF doit tenir sur une page ; sinon rien n'est écrit et le script dit lequel déborde.
// Chrome requis, comme pour npm run verify (CHROME_PATH=/chemin/vers/chrome pour en désigner un).
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_URL } from '../site.config.js';
import { CV } from './cv/contenu.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(ROOT, 'public/cv');
const require = createRequire(import.meta.url);

const fail = (message) => {
  console.error(`✗ ${message}`);
  process.exit(1);
};

let chromium;
try {
  ({ chromium } = await import('playwright-core'));
} catch (err) {
  fail('outils absents : lancer npm install (playwright-core est dans devDependencies)');
}

// Arimo, incluse dans la page : latin (accents du français) et latin étendu, normal et gras
const fontFace = (subset, weight, range) => {
  const file = require.resolve(`@fontsource/arimo/files/arimo-${subset}-${weight}-normal.woff2`);
  const data = readFileSync(file).toString('base64');
  return `@font-face{font-family:"Arimo CV";font-style:normal;font-weight:${weight};src:url(data:font/woff2;base64,${data}) format("woff2");unicode-range:${range}}`;
};
const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const LATIN_EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
const FONTS = [400, 700].flatMap((w) => [fontFace('latin', w, LATIN), fontFace('latin-ext', w, LATIN_EXT)]).join('');

// mesures reprises du CV d'origine (points PDF) : marges de 41,8 pt, deuxième colonne à mi-largeur
const CSS = `
@page { size: Letter; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { width: 612pt; padding: 43pt 41.8pt 0; font-family: "Arimo CV", "Liberation Sans", Arial, sans-serif; font-size: 10.5pt; line-height: 1.245; color: #000; }
a { color: #1f4e79; text-decoration: none; }
.tete { text-align: center; }
.nom { font-size: 22pt; font-weight: 700; line-height: 1.12; color: #1b3654; }
.accroche { margin-top: 0; font-size: 12pt; font-weight: 700; white-space: pre; }
.contact { margin-top: 2.3pt; font-size: 10pt; color: #505050; white-space: pre; }
h2 { margin: 7.5pt 0 3pt; padding-bottom: 1.2pt; border-bottom: 0.75pt solid #a9bacd; font-size: 12.5pt; line-height: 1.2; text-transform: uppercase; color: #1b3654; }
.profil { font-size: 11pt; line-height: 1.264; }
.grille { display: grid; grid-template-columns: 264.3pt 1fr; row-gap: 2.1pt; }
.grille dt { font-weight: 700; color: #1b3654; }
.bloc + .bloc { margin-top: 5.5pt; }
.ligne { display: flex; justify-content: space-between; gap: 12pt; }
.ligne b, .projet b { font-weight: 700; }
.gris { font-size: 10pt; color: #555; white-space: pre; }
.outils { font-size: 10pt; color: #4b4b4b; white-space: pre; }
.date { flex: none; font-size: 10pt; font-weight: 700; color: #555; }
.projet a { font-size: 10pt; }
.points { list-style: none; }
.points li { margin-top: 2.4pt; }
.points li::before { content: "• "; }
.projet .points li { margin-top: 0.6pt; }
.bloc.projet + .bloc.projet { margin-top: 3.8pt; }
.deux { display: grid; grid-template-columns: 1fr auto; column-gap: 18pt; } /* les langues prennent leur largeur, la formation le reste */
.deux p + p { margin-top: 1.7pt; }
.langue b { font-size: 10pt; color: #1b3654; }
`;

// l'adresse du site vient de site.config.js ; elle s'écrit sans www, et le CV anglais ouvre la version anglaise
const SITE = new URL(SITE_URL).host.replace(/^www\./, '');
const siteLink = (lang) => `${SITE_URL}/${lang === 'en' ? 'en/' : ''}`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function page(lang, c) {
  const { contact } = c;
  const sep = '  |  ';
  return `<!doctype html><html lang="${lang === 'en' ? 'en-CA' : 'fr-CA'}"><head><meta charset="utf-8">
<title>${esc(c.titreDocument)}</title><style>${FONTS}${CSS}</style></head><body>
<header class="tete">
  <h1 class="nom">${esc(c.nom)}</h1>
  <p class="accroche">${esc(c.accroche)}</p>
  <p class="contact">${esc(contact.ville)}${sep}<a href="${esc(siteLink(lang))}">${esc(SITE)}</a>${sep}<a href="mailto:${esc(contact.courriel)}">${esc(contact.courriel)}</a>${sep}GitHub${esc(c.deuxPoints)}<a href="https://github.com/${esc(contact.github)}">${esc(contact.github)}</a>${sep}LinkedIn${esc(c.deuxPoints)}<a href="https://www.linkedin.com/in/${esc(contact.linkedin)}/">${esc(contact.linkedin)}</a></p>
</header>
<h2>${esc(c.rubriques.profil)}</h2>
<p class="profil">${esc(c.profil)}</p>
<h2>${esc(c.rubriques.competences)}</h2>
<dl class="grille">${c.competences.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
<h2>${esc(c.rubriques.experience)}</h2>
${c.experience
  .map(
    (e) => `<div class="bloc"><p class="ligne"><span><b>${esc(e.poste)}</b><span class="gris">${sep}${esc(e.lieu)}</span></span><span class="date">${esc(e.dates)}</span></p>
<ul class="points">${e.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>`,
  )
  .join('')}
<h2>${esc(c.rubriques.projets)}</h2>
${c.projets
  .map(
    (p) => `<div class="bloc projet"><p><b>${esc(p.nom)}</b><span class="outils">${sep}${esc(p.outils)}${p.lien ? sep : ''}</span>${p.lien ? `<a href="https://${esc(p.lien)}">${esc(p.lien)}</a>` : ''}</p>
<ul class="points"><li>${esc(p.point)}</li></ul></div>`,
  )
  .join('')}
<h2>${esc(c.rubriques.formation)}</h2>
<div class="deux">
  <div>${c.formation.map((f) => `<p>${esc(f)}</p>`).join('')}</div>
  <div>${c.langues.map(([k, v]) => `<p class="langue"><b>${esc(k)}${esc(c.deuxPoints)}</b>${esc(v)}</p>`).join('')}</div>
</div>
</body></html>`;
}

let browser;
for (const opts of [process.env.CHROME_PATH && { executablePath: process.env.CHROME_PATH }, { channel: 'chrome' }, { channel: 'msedge' }, {}].filter(Boolean)) {
  try {
    browser = await chromium.launch(opts);
    break;
  } catch (err) {
    /* navigateur suivant */
  }
}
if (!browser) fail('aucun navigateur trouvé : installer Google Chrome, ou lancer CHROME_PATH=/chemin/vers/chrome npm run cv');

const files = new Map();
let overflow; // rien n'est écrit si une version déborde, et le navigateur est fermé avant de s'arrêter
try {
  for (const [lang, content] of Object.entries(CV)) {
    const tab = await browser.newPage();
    await tab.setContent(page(lang, content), { waitUntil: 'load' });
    await tab.evaluate(() => document.fonts.ready);
    const pdf = await tab.pdf({ format: 'Letter', printBackground: true, preferCSSPageSize: true, tagged: true });
    await tab.close();
    // une page, pas deux : le CV se lit d'un coup d'œil
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g) || []).length;
    if (pages !== 1) {
      overflow = `${content.fichier} tient sur ${pages} pages au lieu d'une : raccourcir le texte de scripts/cv/contenu.mjs`;
      break;
    }
    files.set(join(OUT, content.fichier), pdf);
  }
} finally {
  await browser.close();
}
if (overflow) fail(overflow);
for (const [file, data] of files) {
  writeFileSync(file, data);
  console.log(`✓ ${file.slice(ROOT.length)} : une page, ${Math.round(data.length / 1000)} ko (taille à reporter à côté des liens du CV)`);
}
