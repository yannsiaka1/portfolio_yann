// Demande de projet : ce que le formulaire envoie (index.html, #contactForm), vérifié, puis mis en forme pour le courriel
// que je reçois. Rien n'est gardé ici : la demande part par courriel, c'est tout. Utilisé par api/demande.js.

/** Réponses acceptées, avec leur libellé dans le courriel. Les clés sont les valeurs du formulaire (npm run verify compare). */
export const CHOIX = {
  besoin: {
    vitrine: 'Site vitrine',
    boutique: 'Boutique en ligne',
    application: 'Application web',
    refonte: 'Refonte d’un site',
    api: 'API ou back-end',
    poste: 'Poste ou stage',
    autre: 'Autre',
  },
  besoins: {
    reservation: 'Réservation ou rendez-vous',
    paiement: 'Paiement en ligne',
    espace: 'Espace client',
    tableau: 'Tableau de bord',
    langues: 'Français et anglais',
    google: 'Être trouvé sur Google',
    contenu: 'Textes et photos',
    inconnu: 'Ne sait pas encore',
  },
  contrat: { plein: 'Temps plein', partiel: 'Temps partiel', mission: 'Contrat ou pige', stage: 'Stage' },
  delai: { vite: 'Dès que possible', mois: 'D’ici un mois', trimestre: 'D’ici trois mois', libre: 'Pas de date précise' },
  modele: { precious: 'Precious', 'glorious-hall': 'Glorious Hall', 'veille-animation': 'Veille animation 3D', 'lynx-eyes': 'Lynx Eyes', easytravel: 'EasyTravel', erp: 'ERP de l’IUT' },
};

const COURRIEL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LIGNE = /[\u0000-\u001f\u007f\u2028\u2029]+/g; // retours à la ligne et caractères de contrôle
const TEXTE = /[\u0000-\u0009\u000b-\u001f\u007f]+/g; // les mêmes, sauf le retour à la ligne

const ligne = (valeur, max) => String(valeur ?? '').replace(LIGNE, ' ').trim().slice(0, max);
const texte = (valeur, max) => String(valeur ?? '').replace(/\r\n?/g, '\n').replace(TEXTE, ' ').trim().slice(0, max);
const parmi = (choix, valeur) => (Object.hasOwn(choix, String(valeur)) ? String(valeur) : '');
const liste = (choix, valeurs) => [...new Set([].concat(valeurs ?? []).map((v) => parmi(choix, v)).filter(Boolean))];

/** Lit la demande, envoyée en JSON par la page ou telle quelle par un navigateur sans JavaScript (URLSearchParams). */
export function lire(source) {
  const un = (nom) => (source instanceof URLSearchParams ? source.get(nom) : source?.[nom]);
  const tous = (nom) => (source instanceof URLSearchParams ? source.getAll(nom) : source?.[nom]);
  const besoin = parmi(CHOIX.besoin, un('besoin'));
  const poste = besoin === 'poste';
  return {
    besoin,
    modele: parmi(CHOIX.modele, un('modele')),
    besoins: poste ? [] : liste(CHOIX.besoins, tous('besoins')),
    contrat: poste ? liste(CHOIX.contrat, tous('contrat')) : [],
    delai: parmi(CHOIX.delai, un('delai')),
    nom: ligne(un('nom'), 80),
    courriel: ligne(un('courriel'), 254),
    message: texte(un('message'), 3000),
    langue: un('langue') === 'en' ? 'en' : 'fr',
    piege: ligne(un('site_web'), 200), // champ invisible : seul un robot le remplit
  };
}

/** Champs à corriger, dans l'ordre du formulaire. */
export function erreurs({ besoin, nom, courriel }) {
  return [!besoin && 'besoin', nom.length < 2 && 'nom', !COURRIEL.test(courriel) && 'courriel'].filter(Boolean);
}

/** Objet et texte du courriel, en texte simple : aucune mise en forme venue du visiteur. */
export function courriel(d) {
  const lignes = [
    ['Projet', CHOIX.besoin[d.besoin]],
    ['Modèle', CHOIX.modele[d.modele]],
    ['Besoins', d.besoins.map((b) => CHOIX.besoins[b]).join(', ')],
    ['Contrat', d.contrat.map((c) => CHOIX.contrat[c]).join(', ')],
    ['Délai', CHOIX.delai[d.delai]],
    ['Nom', d.nom],
    ['Courriel', d.courriel],
    ['Langue', d.langue === 'en' ? 'anglais' : 'français'],
  ].filter(([, valeur]) => valeur);
  const corps = lignes.map(([nom, valeur]) => `${nom} : ${valeur}`).join('\n');
  return {
    subject: `${CHOIX.besoin[d.besoin]}${d.modele ? ` (modèle ${CHOIX.modele[d.modele]})` : ''}, de la part de ${d.nom}`,
    text: `${corps}\n\n${d.message || 'Aucun détail ajouté.'}\n\nRépondre à ce courriel écrit directement à ${d.nom}.\n`,
  };
}
