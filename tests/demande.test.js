// Fonction d'envoi (api/demande.js), sans réseau : Resend est remplacé par une fausse réponse. npm test
import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import fonction from '../api/demande.js';
import { courriel, erreurs, lire } from '../server/demande.js';

const BONNE = { besoin: 'vitrine', modele: 'precious', besoins: ['reservation', 'langues'], delai: 'mois', nom: 'Awa Test', courriel: 'awa@exemple.com', message: 'Bonjour,\nun salon de coiffure.', langue: 'fr' };
const vraiFetch = globalThis.fetch;
let envois;
let reponse;
let ip = 0;

beforeEach(() => {
  envois = [];
  reponse = () => Response.json({ id: 'x' });
  globalThis.fetch = async (url, options) => {
    envois.push({ url, ...options, corps: JSON.parse(options.body) });
    return reponse();
  };
  Object.assign(process.env, { RESEND_API_KEY: 'cle', DEMANDE_DE: 'Portfolio <demande@exemple.com>', DEMANDE_A: 'moi@exemple.com' });
  ip += 1;
});
afterEach(() => {
  globalThis.fetch = vraiFetch;
});

const poster = (corps, { type = 'application/json', origin = 'https://site.test', adresse = `10.0.0.${ip}`, method = 'POST' } = {}) =>
  fonction.fetch(
    new Request('https://site.test/api/demande/', {
      method,
      headers: { 'content-type': type, host: 'site.test', 'x-real-ip': adresse, ...(origin ? { origin } : {}) },
      ...(method === 'POST' ? { body: typeof corps === 'string' ? corps : JSON.stringify(corps) } : {}),
    }),
  );

test('une demande complète part en un seul courriel, avec réponse au visiteur', async () => {
  const r = await poster(BONNE);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true });
  assert.equal(envois.length, 1);
  const { url, headers, corps } = envois[0];
  assert.equal(url, 'https://api.resend.com/emails');
  assert.equal(headers.Authorization, 'Bearer cle');
  assert.deepEqual(corps.to, ['moi@exemple.com']);
  assert.equal(corps.reply_to, 'awa@exemple.com');
  assert.equal(corps.subject, 'Site vitrine (modèle Precious), de la part de Awa Test');
  assert.match(corps.text, /Besoins : Réservation ou rendez-vous, Français et anglais/);
  assert.match(corps.text, /Délai : D’ici un mois/);
  assert.match(corps.text, /Bonjour,\nun salon de coiffure\./);
  assert.equal(corps.html, undefined);
});

test('sans JavaScript, le formulaire envoyé tel quel fonctionne et répond par une page', async () => {
  const corps = new URLSearchParams([['besoin', 'poste'], ['contrat', 'stage'], ['besoins', 'paiement'], ['nom', 'Léa'], ['courriel', 'lea@exemple.com'], ['langue', 'en']]);
  const r = await poster(corps.toString(), { type: 'application/x-www-form-urlencoded' });
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /text\/html/);
  assert.match(await r.text(), /Request sent/);
  assert.match(envois[0].corps.text, /Contrat : Stage/);
  assert.doesNotMatch(envois[0].corps.text, /Paiement/);
});

test('champs manquants ou inconnus : refus, rien ne part', async () => {
  for (const [corps, champs] of [
    [{ ...BONNE, besoin: 'pirate' }, ['besoin']],
    [{ ...BONNE, nom: ' ' }, ['nom']],
    [{ ...BONNE, courriel: 'awa@' }, ['courriel']],
    [{}, ['besoin', 'nom', 'courriel']],
  ]) {
    const r = await poster(corps);
    assert.equal(r.status, 422);
    assert.deepEqual((await r.json()).champs, champs);
  }
  assert.equal(envois.length, 0);
});

test('robots, autres sites, mauvaises méthodes et corps illisibles : rien ne part', async () => {
  assert.equal((await poster({ ...BONNE, site_web: 'http://spam' })).status, 200);
  assert.equal((await poster(BONNE, { origin: 'https://ailleurs.test' })).status, 403);
  assert.equal((await poster(BONNE, { origin: 'null' })).status, 403);
  assert.equal((await poster(null, { method: 'GET' })).status, 405);
  assert.equal((await poster('{')).status, 400);
  assert.equal((await poster('null')).status, 400);
  assert.equal((await poster({ ...BONNE, message: 'x'.repeat(13000) })).status, 413);
  assert.equal(envois.length, 0);
});

test('pas de retour à la ligne dans l’objet, ni de champ sans limite', () => {
  const d = lire({ ...BONNE, nom: 'Awa\r\nBcc: x@y.zz', message: `a\u0000b${'c'.repeat(5000)}` });
  assert.doesNotMatch(courriel(d).subject, /[\r\n]/);
  assert.equal(d.message.length, 3000);
  assert.deepEqual(erreurs(d), []);
  assert.deepEqual(lire({ ...BONNE, besoins: ['paiement', 'paiement', 'constructor', '__proto__'] }).besoins, ['paiement']);
});

test('sans réglage : 503, pour que la page propose le courriel', async () => {
  delete process.env.RESEND_API_KEY;
  const r = await poster(BONNE);
  assert.equal(r.status, 503);
  assert.equal(envois.length, 0);
});

test('Resend en panne : 502, sans compter ; au-delà de trois demandes envoyées en dix minutes : 429', async () => {
  reponse = () => new Response('{}', { status: 500 });
  const erreur = console.error;
  console.error = () => {};
  for (let i = 0; i < 6; i++) assert.equal((await poster(BONNE)).status, 502);
  console.error = erreur;
  reponse = () => Response.json({ id: 'x' });
  for (let i = 0; i < 3; i++) assert.equal((await poster(BONNE)).status, 200);
  const r = await poster(BONNE);
  assert.equal(r.status, 429);
  assert.equal(r.headers.get('retry-after'), '600');
  assert.equal((await poster(BONNE, { adresse: '10.9.9.9' })).status, 200);
});
