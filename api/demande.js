// POST /api/demande/ : reçoit la demande de projet et me l'envoie par courriel, par Resend. Fonction Vercel, à la norme
// Fetch (Request, Response). Rien n'est enregistré ; les journaux ne contiennent aucune donnée du visiteur.
//
// Trois variables d'environnement, à poser dans Vercel (Settings, Environment Variables) :
//   RESEND_API_KEY   clé d'envoi de Resend (resend.com), limitée à l'envoi
//   DEMANDE_DE       expéditeur, sur un domaine vérifié dans Resend : Portfolio <demande@yannsiaka.com>
//   DEMANDE_A        adresse qui reçoit les demandes
// Tant qu'elles manquent, la réponse est 503 : la page propose alors d'envoyer la même demande par courriel.
import { courriel, erreurs, lire } from '../server/demande.js';

const TAILLE_MAX = 12000; // caractères
const FENETRE = 10 * 60 * 1000; // ms
const PAR_FENETRE = 3; // demandes envoyées par adresse IP et par fenêtre, dans la mémoire de l'instance
const recentes = new Map();

const PAGES = {
  fr: { ok: ['Demande envoyée', 'Merci. Je vous réponds par courriel.'], ko: ['La demande n’est pas partie', 'Écrivez-moi directement, l’adresse est dans la section Contact.'], retour: 'Retour au site', accueil: '/' },
  en: { ok: ['Request sent', 'Thank you. I will reply by email.'], ko: ['The request was not sent', 'Please write to me directly: the address is in the Contact section.'], retour: 'Back to the site', accueil: '/en/' },
};

/** Les envois récents d'une adresse ; une panne ne compte pas, la personne peut réessayer. */
function envoyees(ip) {
  const maintenant = Date.now();
  for (const [cle, dates] of recentes) if (maintenant - dates.at(-1) > FENETRE) recentes.delete(cle);
  return (recentes.get(ip) || []).filter((d) => maintenant - d < FENETRE);
}

export default {
  async fetch(request) {
    const { headers } = request;
    const json = (headers.get('content-type') || '').includes('application/json');
    let langue = 'fr';
    // la page lit du JSON ; un navigateur sans JavaScript reçoit une page simple
    const repondre = (status, corps, extra = {}) => {
      const commun = { 'Cache-Control': 'no-store', ...extra };
      if (json || status === 405) return Response.json(corps, { status, headers: commun });
      const p = PAGES[langue];
      const [titre, texte] = status === 200 ? p.ok : p.ko;
      return new Response(
        `<!doctype html><html lang="${langue}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>${titre}</title><h1>${titre}</h1><p>${texte}</p><p><a href="${p.accueil}#contact">${p.retour}</a></p></html>`,
        { status, headers: { ...commun, 'Content-Type': 'text/html; charset=utf-8' } },
      );
    };

    if (request.method !== 'POST') return repondre(405, { erreur: 'methode' }, { Allow: 'POST' });
    // un autre site ne peut pas faire envoyer le formulaire par ses visiteurs
    const origine = headers.get('origin');
    if (origine) {
      let hote = '';
      try {
        hote = new URL(origine).host;
      } catch (err) {
        /* « null » : page isolée */
      }
      if (hote !== (headers.get('host') || new URL(request.url).host)) return repondre(403, { erreur: 'origine' });
    }

    const brut = await request.text();
    if (brut.length > TAILLE_MAX) return repondre(413, { erreur: 'taille' });
    let source;
    try {
      source = json ? JSON.parse(brut) : new URLSearchParams(brut);
    } catch (err) {
      return repondre(400, { erreur: 'format' });
    }
    if (!source || typeof source !== 'object') return repondre(400, { erreur: 'format' });

    const demande = lire(source);
    langue = demande.langue;
    if (demande.piege) return repondre(200, { ok: true }); // un robot : il croit avoir réussi, rien ne part
    const champs = erreurs(demande);
    if (champs.length) return repondre(422, { erreur: 'champs', champs });

    const { RESEND_API_KEY: cle, DEMANDE_DE: de, DEMANDE_A: a } = process.env;
    if (!cle || !de || !a) return repondre(503, { erreur: 'configuration' });
    const ip = headers.get('x-real-ip') || (headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'inconnue';
    if (envoyees(ip).length >= PAR_FENETRE) return repondre(429, { erreur: 'rythme' }, { 'Retry-After': '600' });

    try {
      const envoi = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${cle}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: de, to: [a], reply_to: demande.courriel, ...courriel(demande) }),
        signal: AbortSignal.timeout(8000),
      });
      if (envoi.ok) {
        recentes.set(ip, [...envoyees(ip), Date.now()]);
        return repondre(200, { ok: true });
      }
      console.error(`Resend a refusé l'envoi : ${envoi.status}`);
    } catch (err) {
      console.error(`Resend injoignable : ${err.name}`);
    }
    return repondre(502, { erreur: 'envoi' });
  },
};
