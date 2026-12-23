// Section « Avis » (scripts/avis.mjs), à partir de fichiers d'essai écrits dans un dossier temporaire. npm test
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, beforeEach, test } from 'node:test';
import { readReviews, section } from '../scripts/avis.mjs';

const root = mkdtempSync(join(tmpdir(), 'avis-'));
const dir = join(root, 'content/avis');
const write = (name, lines, body = '') => writeFileSync(join(dir, name), `---\n${lines.join('\n')}\n---\n${body}`);
const BASE = ['nom: Awa <Essai>', 'role: Gérante d\'un salon', 'role_en: Salon owner', 'phrase: L\'essai : une phrase !', 'accord: 2026-12-28'];

beforeEach(() => {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(join(dir, 'images'), { recursive: true });
});
after(() => rmSync(root, { recursive: true, force: true }));

test('sans avis, pas de section ; le modèle et le mode d’emploi ne comptent pas', () => {
  write('modele.md', ['nom: Prénom Nom']);
  writeFileSync(join(dir, 'README.md'), '# Avis');
  assert.equal(section(readReviews(root), 'fr'), '');
});

test('un avis s’affiche dans les deux langues, texte échappé, traduction signalée', () => {
  write('awa.md', [...BASE, 'phrase_en: The trial, one sentence.', 'projet: precious'], '\nPremier paragraphe.\n\nDeuxième <b>.');
  const [fr, en] = ['fr', 'en'].map((lang) => section(readReviews(root), lang));
  assert.match(fr, /<p>L’essai\u00a0: une phrase\u00a0!<\/p>/);
  assert.match(fr, /Awa &lt;Essai&gt;/);
  assert.match(fr, /href="#projet-precious">Voir le projet</);
  assert.match(fr, /Tout lire[\s\S]*Deuxième &lt;b&gt;\./);
  assert.doesNotMatch(fr, /Traduit|Brouillon/);
  assert.match(en, /The trial, one sentence\./);
  assert.match(en, /Translated from French/);
  assert.match(en, /Salon owner/);
  assert.match(en, /<div lang="fr"><p>Premier paragraphe\./);
});

test('sans traduction, l’original garde sa langue', () => {
  write('awa.md', BASE);
  assert.match(section(readReviews(root), 'en'), /<blockquote class="avis__quote" lang="fr">[\s\S]*In French/);
});

test('un brouillon ne sort que sur demande ; sans accord daté, un avis ne se publie pas', () => {
  write('awa.md', [...BASE.slice(0, 4), 'draft: true']);
  assert.equal(readReviews(root).length, 0);
  assert.match(section(readReviews(root, { drafts: true }), 'fr'), /Brouillon/);
  write('awa.md', BASE.slice(0, 4));
  assert.throws(() => readReviews(root), /accord/);
});

test('un texte du modèle oublié ne se publie pas comme les mots de la personne', () => {
  write('modele.md', ['nom: Prénom Nom', 'phrase_en: The same sentence, translated.'], '\nLe message entier.');
  write('awa.md', [...BASE, 'phrase_en: The same sentence, translated.']);
  assert.throws(() => readReviews(root), /« phrase_en » garde le texte du modèle/);
  write('awa.md', BASE, '\nLe message entier.');
  assert.throws(() => readReviews(root), /le message garde le texte du modèle/);
});

test('un fichier mal rempli dit quoi corriger', () => {
  for (const [lines, message] of [
    [['nom: Awa'], /« role » est vide/],
    [[...BASE, 'projet: inconnu'], /projet « inconnu »/],
    [[...BASE, 'photo: absente.webp'], /photo introuvable/],
    [[...BASE, 'note: 5'], /clé inconnue/],
    [[...BASE, 'langue: es'], /langue « es »/],
  ]) {
    write('awa.md', lines);
    assert.throws(() => readReviews(root), message);
  }
});
