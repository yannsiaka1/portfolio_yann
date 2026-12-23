// Contact : la demande de projet, une question à la fois. Quatre étapes (projet, besoins, délai, coordonnées), un aperçu
// de la requête qui suit la saisie, puis un envoi par le serveur (api/demande.js). Si l'envoi échoue, rien n'est perdu :
// la même demande s'ouvre dans le logiciel de courriel du visiteur, ou se copie.
// Un bouton « Un site comme celui-ci » (cartes des projets) ou une adresse ?modele=precious#contact ouvre la demande sur
// le modèle choisi, à la deuxième question. Sans JavaScript, le formulaire s'affiche en entier et s'envoie tel quel.
import { $, $$, reduced } from '../core/env.js';
import { t } from '../core/i18n.js';
import { EVT_MODEL } from '../core/state.js';

const TO = 'yannsiaka1@gmail.com';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TIMEOUT = 12000; // ms avant de proposer le courriel

const TEXT = t({
  fr: {
    keys: { besoin: 'projet', modele: 'modele', besoins: 'besoins', contrat: 'contrat', delai: 'delai', nom: 'nom', courriel: 'courriel', message: 'message' },
    step: (n, total) => `Étape ${n} sur ${total}`,
    next: 'Continuer',
    pick: 'Choisissez ce qui s’en rapproche le plus.',
    name: 'Indiquez votre nom.',
    email: 'Adresse incomplète. Exemple : nom@domaine.com',
    sending: 'Envoi en cours…',
    tooMany: 'Plusieurs demandes viennent de partir de votre connexion. Réessayez dans dix minutes, ou envoyez celle-ci par courriel.',
    subject: (project, name) => `${project}, de la part de ${name}`,
    copied: 'Demande copiée.',
    notCopied: 'La copie a été refusée par le navigateur. Utilisez le bouton du courriel.',
  },
  en: {
    keys: { besoin: 'project', modele: 'model', besoins: 'needs', contrat: 'contract', delai: 'timing', nom: 'name', courriel: 'email', message: 'message' },
    step: (n, total) => `Step ${n} of ${total}`,
    next: 'Continue',
    pick: 'Choose the closest match.',
    name: 'Enter your name.',
    email: 'Incomplete email address. Example: name@domain.com',
    sending: 'Sending…',
    tooMany: 'Several requests have just been sent from your connection. Try again in ten minutes, or send this one by email.',
    subject: (project, name) => `${project}, from ${name}`,
    copied: 'Request copied.',
    notCopied: 'The browser refused the copy. Use the email button.',
  },
});

export function initContact() {
  const form = $('#contactForm');
  if (!form) return;
  form.noValidate = true; // les messages ci-dessous remplacent ceux du navigateur, gardés sans JavaScript
  const steps = ['besoin', 'besoins', 'delai', 'coordonnees'];
  const sets = $$('.demande__step', form);
  const preview = $('#previewBody');
  const status = $('#form-status');
  const next = $('#demandeNext');
  const back = $('#demandeBack');
  const count = $('#demandeCount');
  const bar = $('#demandeBar');
  const model = $('#demandeModel');
  const modelName = $('#demandeModelName');
  const modelInput = $('#f-modele');
  const rescue = $('#demandeRescue');
  const mail = $('#demandeMail');
  const done = $('#demandeDone');
  const nextLabel = $('.btn__label', next) || next; // enveloppé à la souris (src/ui/cursor.js)
  const sendLabel = next.textContent;
  let step = 0;
  let sending = false;

  /* ---------- ce qui est saisi : les valeurs pour le serveur, les libellés pour l'aperçu et le courriel ---------- */
  const labelOf = (input) => input.closest('label').textContent.trim();
  const checked = (name) => $$(`[name="${name}"]:checked`, form);
  const isJob = () => (checked('besoin')[0] || {}).value === 'poste';
  function read() {
    const pick = (name) => checked(name).map((i) => i.value);
    return {
      besoin: pick('besoin')[0] || '',
      modele: modelInput.value,
      besoins: isJob() ? [] : pick('besoins'),
      contrat: isJob() ? pick('contrat') : [],
      delai: pick('delai')[0] || '',
      nom: form.elements.nom.value.trim(),
      courriel: form.elements.courriel.value.trim(),
      message: form.elements.message.value.trim(),
      langue: form.elements.langue.value,
      site_web: form.elements.site_web.value,
    };
  }
  /** Les mêmes réponses, telles qu'elles se lisent à l'écran. */
  function readable() {
    const names = (name) => checked(name).map(labelOf);
    const data = read();
    const rows = {
      besoin: names('besoin')[0] || '',
      modele: modelInput.value ? modelName.textContent : '',
      [isJob() ? 'contrat' : 'besoins']: names(isJob() ? 'contrat' : 'besoins'),
      delai: names('delai')[0] || '',
      nom: data.nom,
      courriel: data.courriel,
      message: data.message,
    };
    if (!rows.modele) delete rows.modele;
    return Object.entries(rows).map(([k, v]) => [TEXT.keys[k], v]);
  }

  function render() {
    if (!preview) return;
    const span = (cls, text) => {
      const el = document.createElement('span');
      el.className = cls;
      el.textContent = text;
      return el;
    };
    const rows = readable();
    const nodes = ['{\n'];
    rows.forEach(([key, value], i) => {
      nodes.push('  ', span('k', JSON.stringify(key)), ': ');
      if (Array.isArray(value)) {
        nodes.push('[');
        value.forEach((v, j) => nodes.push(span('s', JSON.stringify(v)), j < value.length - 1 ? ', ' : ''));
        nodes.push(']');
      } else nodes.push(span('s', JSON.stringify(value)));
      nodes.push(i < rows.length - 1 ? ',\n' : '\n');
    });
    preview.replaceChildren(...nodes, '}');
  }

  /* ---------- étapes ---------- */
  const setOf = (i) => sets.find((s) => s.dataset.step === steps[i] && (!s.dataset.pour || (s.dataset.pour === 'poste') === isJob()));
  function show(i, { focus = true } = {}) {
    const forward = i >= step;
    step = i;
    const current = setOf(i);
    sets.forEach((s) => {
      s.hidden = s !== current;
    });
    current.classList.remove('is-next', 'is-back');
    if (!reduced()) {
      void current.offsetWidth;
      current.classList.add(forward ? 'is-next' : 'is-back');
    }
    count.textContent = TEXT.step(i + 1, steps.length);
    bar.style.setProperty('--step', String(i + 1));
    $$('i', bar).forEach((seg, k) => seg.classList.toggle('is-on', k <= i));
    back.hidden = i === 0;
    nextLabel.textContent = i === steps.length - 1 ? sendLabel : TEXT.next;
    status.textContent = '';
    rescue.hidden = true;
    if (focus) $('.demande__question', current).focus({ preventScroll: true });
    render();
  }

  const setError = (input, errorEl, message) => {
    if (input) {
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
    errorEl.textContent = message;
  };
  /** Vérifie l'étape affichée ; renvoie le premier champ à corriger. */
  function firstBad() {
    if (steps[step] === 'besoin') {
      const missing = !checked('besoin').length;
      $('#err-besoin').textContent = missing ? TEXT.pick : '';
      return missing ? $('[name="besoin"]', form) : null;
    }
    if (steps[step] !== 'coordonnees') return null;
    const data = read();
    const fields = [
      [$('#f-nom'), $('#err-nom'), data.nom.length < 2 ? TEXT.name : ''],
      [$('#f-courriel'), $('#err-courriel'), EMAIL_RE.test(data.courriel) ? '' : TEXT.email],
    ];
    fields.forEach((f) => setError(...f));
    return (fields.find((f) => f[2]) || [null])[0];
  }

  /* ---------- modèle choisi : « Un site comme celui-ci » ---------- */
  function setModel(key, name) {
    modelInput.value = key;
    modelName.textContent = name;
    model.hidden = !key;
    render();
  }
  /** Ouvre la demande sur le modèle d'un projet : le type est connu, on passe à la deuxième question. */
  function startFrom(link) {
    if (!done.hidden) restart(); // une demande vient de partir : la suivante repart de zéro
    const radio = $(`[name="besoin"][value="${link.dataset.besoin}"]`, form);
    if (radio) radio.checked = true;
    const card = link.closest('.card');
    setModel(link.dataset.modele, card ? $('.card__title', card).textContent.trim() : link.dataset.modele);
    $('#err-besoin').textContent = '';
    show(1, { focus: false });
  }
  // au clic sur la carte, ou depuis le bouton de la barre devant cette carte (src/ui/cta.js)
  $$('[data-modele]').forEach((link) => ['click', EVT_MODEL].forEach((type) => link.addEventListener(type, () => startFrom(link))));
  form.addEventListener(EVT_MODEL, () => setModel('', ''));
  $('#demandeModelClear').addEventListener('click', () => {
    setModel('', '');
    $('.demande__question', setOf(step)).focus({ preventScroll: true });
  });

  /* ---------- envoi ---------- */
  function mailLink() {
    const rows = readable().filter(([, v]) => v && v.length);
    const body = rows.map(([k, v]) => `${k} : ${Array.isArray(v) ? v.join(', ') : v}`).join('\n');
    return { body, href: `mailto:${TO}?subject=${encodeURIComponent(TEXT.subject(labelOf(checked('besoin')[0]), read().nom))}&body=${encodeURIComponent(body)}` };
  }
  function offerMail(message = '') {
    mail.href = mailLink().href;
    rescue.hidden = false;
    status.textContent = message;
    rescue.focus({ preventScroll: true });
    rescue.scrollIntoView({ block: 'nearest' });
  }
  mail.addEventListener('click', () => {
    mail.href = mailLink().href; // une réponse a pu changer depuis l'échec
  });
  $('#demandeCopy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(mailLink().body);
      status.textContent = TEXT.copied;
    } catch (err) {
      status.textContent = TEXT.notCopied;
    }
  });

  async function send() {
    sending = true;
    next.setAttribute('aria-disabled', 'true');
    status.textContent = TEXT.sending;
    rescue.hidden = true;
    let code = 0;
    try {
      const response = await fetch(form.getAttribute('action'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(read()),
        signal: AbortSignal.timeout(TIMEOUT),
      });
      // une copie du site sans serveur peut répondre 200 avec une page : seule la réponse attendue compte
      code = response.ok && (await response.json()).ok !== true ? 502 : response.status;
    } catch (err) {
      code = 0;
    }
    sending = false;
    next.removeAttribute('aria-disabled');
    if (code === 200) {
      $('#demandeDoneTo').textContent = read().courriel;
      form.hidden = true;
      done.hidden = false;
      done.focus({ preventScroll: true });
      done.scrollIntoView({ block: 'nearest' });
    } else offerMail(code === 429 ? TEXT.tooMany : '');
  }

  function restart() {
    form.reset();
    setModel('', '');
    done.hidden = true;
    form.hidden = false;
  }
  $('#demandeAgain').addEventListener('click', () => {
    restart();
    show(0);
  });
  // après un envoi, un lien vers le formulaire (hero, barre du pouce, cartes) le rouvre avant que la page n'y défile
  document.addEventListener(
    'click',
    (e) => {
      if (done.hidden || !(e.target instanceof Element) || !e.target.closest('a[href="#contactForm"]')) return;
      restart();
      show(0, { focus: false });
    },
    true,
  );

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (sending) return;
    const bad = firstBad();
    if (bad) {
      bad.focus();
      return;
    }
    if (step < steps.length - 1) show(step + 1);
    else send();
  });
  back.addEventListener('click', () => show(step - 1));
  form.addEventListener('input', render);
  form.addEventListener('change', (e) => {
    if (e.target.name === 'besoin') $('#err-besoin').textContent = '';
    render();
  });

  count.hidden = false;
  bar.hidden = false;
  show(0, { focus: false });

  // lien de prospection : ?modele=precious#contact ouvre la demande sur ce modèle
  const wanted = new URLSearchParams(window.location.search).get('modele');
  const from = wanted && $$('[data-modele]').find((link) => link.dataset.modele === wanted);
  if (from) startFrom(from);
}
