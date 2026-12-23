# Portfolio de Yann Siaka

Je suis développeur full-stack à Montréal, et voici mon portfolio. J'ai pensé la page d'accueil pour un recruteur et pour un client : qui je suis, trois preuves et mes sites en ligne dès le premier écran, ce que je sais faire, mes projets en ligne, mon parcours, ma méthode, une présentation plus personnelle, puis comment me joindre. J'y tiens aussi un journal de ce que j'apprends, écrit en Markdown. Pour le motion design, je me suis inspiré de [trionn.com](https://trionn.com/) (symbole 3D, révélations au défilement, bandeau, curseur, projets qui défilent un par un) et j'ai repris les codes de la première version du site (titres avec mots d'accent en italique, cartes de projet avec maquettes, grain), sur une hiérarchie et une typographie pensées pour rester lisibles.

**Stack** : [Vite](https://vite.dev) · [marked](https://marked.js.org) (Markdown du journal, au build) · [three.js](https://threejs.org) · [GSAP](https://gsap.com) + ScrollTrigger · [Lenis](https://lenis.darkroom.engineering) · polices auto-hébergées ([Fontsource](https://fontsource.org)) : Archivo pour le texte, Newsreader en italique pour les mots d'accent, JetBrains Mono pour le code et les petites étiquettes techniques.
Aucun framework : HTML, CSS et JavaScript en modules.

## Démarrer

Prérequis : Node.js 20.19+ ou 22.12+ (exigence de Vite 8).

```bash
npm install
npm run dev       # serveur de développement sur http://localhost:5173
npm run build     # build de production dans dist/
npm run preview   # sert dist/ pour vérifier le build
npm run check:i18n  # vérifie que les pages française et anglaise gardent la même structure
npm test          # la fonction qui envoie les demandes de projet, et la section Avis
npm run verify    # vérification complète, point par point : build, deux langues, demande de projet, référencement, liens, sécurité, navigateur dans les deux thèmes
npm run symbole   # photographie la scène 3D dans les deux thèmes : affiches du symbole et image de partage
npm run cv        # refait les deux CV en PDF (français et anglais) depuis scripts/cv/contenu.mjs
JOURNAL_DRAFTS=1 npm run build  # build avec les brouillons du journal (sinon visibles seulement en dev et sur les aperçus Vercel)
```

`verify`, `symbole` et `cv` ont besoin de Google Chrome (ou de `CHROME_PATH=/chemin/vers/chrome` devant la commande).

## Structure

```
index.html                 tout le contenu de la page en français, balises de partage
en/index.html              la même page en anglais : même balisage, texte traduit à la main
404.html                   page servie par Vercel à toute adresse inconnue, en français et en anglais
site.config.js             l'adresse publique du site, écrite à un seul endroit (canonique, plan du site, partage, flux)
api/demande.js             fonction Vercel : reçoit une demande de projet et me l'envoie par courriel (Resend)
server/demande.js          les réponses acceptées, leur lecture et le texte du courriel ; utilisé par la fonction et par npm run verify
tests/                     les essais (npm test) : la fonction, Resend remplacé par une fausse réponse, et les avis
scripts/check-i18n.mjs     compare la structure des deux pages (npm run check:i18n)
scripts/verify.mjs         vérification complète, point par point (npm run verify)
scripts/journal.mjs        journal : notes Markdown → pages, section de l'accueil, flux Atom (extension Vite)
scripts/avis.mjs           avis : fichiers de content/avis/ → section de l'accueil, dans les deux langues (extension Vite)
scripts/intro.mjs          intro « Siya » dans son propre fichier, chargé avant le script principal (extension Vite)
scripts/intro-traces.py    contours des lettres de l'intro, tirés des polices du site (src/intro/traces.json)
scripts/site.mjs           adresse du site dans les pages, sitemap.xml, robots.txt, page 404 (extension Vite)
scripts/icons.mjs          génère public/icons.svg à partir de Simple Icons (mode d'emploi en tête du fichier)
scripts/symbole.mjs        photographie la vraie scène 3D, thème sombre et thème clair : affiches du symbole et image de partage (npm run symbole)
scripts/og/og-image.html   mise en page de l'image de partage public/og/yann-siaka-3d.png, autour du symbole (symbole.png)
scripts/cv.mjs             les deux CV en PDF, une page chacun, polices incluses (npm run cv)
scripts/cv/contenu.mjs     le texte du CV, en français et en anglais
content/avis/              les avis reçus, un fichier par personne, un modèle et le mode d'emploi (README.md)
content/journal/           les notes du journal : fr/, en/, images/, trois modèles et le mode d'emploi (README.md)
journal/, en/journal/      pages du journal, générées à chaque lancement de Vite (ignorées par Git : ne pas modifier)
vercel.json                en-têtes de sécurité et de cache ; adresses toujours terminées par « / » (/en/, /journal/…) ; l'ancienne image de partage redirigée vers la nouvelle
public/favicon.svg         icône d'onglet : « Si », avec le point ambre laissé par le curseur de l'intro
public/icons.svg           les logos des outils (hero et compétences), une seule couleur, générés par scripts/icons.mjs
public/og/                 image de partage (LinkedIn, messageries), 1200 × 630, avec le symbole en 3D
public/posters/            affiches des vidéos de prototypes, posées à l'approche de leur carte (src/ui/posters.js)
public/proofs/             pièce justificative agrandissable : attestation D-CLIC (720 et 1200 px)
public/cv/                 les deux CV à télécharger, en français (yann-siaka-cv.pdf) et en anglais (yann-siaka-cv-en.pdf), sans numéro de téléphone ; générés par npm run cv
src/
├── main.js                point d'entrée : polices, styles, interface, puis scène 3D chargée à part
├── journal.js             point d'entrée des pages du journal et de la page 404 : polices, styles, barre (sans 3D)
├── app.js                 assemble l'interface : le premier écran tout de suite, puis chaque section dans sa propre tâche
├── core/
│   ├── env.js             préférences de l'appareil (souris, tactile, mouvement réduit), jetons, utilitaires DOM
│   ├── state.js           état partagé avec la scène 3D, pause globale des animations, changement de thème
│   ├── intro.js           ce qui doit se faire avant ou après l'intro, jamais pendant ses mouvements
│   ├── i18n.js            langue de la page, pour les textes écrits par les scripts : t({ fr, en })
│   ├── gsap.js            GSAP + ScrollTrigger enregistrés une seule fois
│   ├── scroll.js          défilement doux Lenis, synchronisé avec ScrollTrigger et avec le focus clavier
│   ├── gpu.js             vraie carte graphique ou rendu par le processeur : testé avant de télécharger three.js
│   └── text.js            découpe de texte et effet de brouillage « terminal »
├── ui/
│   ├── nav.js             invite « siya:~/section$ », section en cours, menu mobile, ancres
│   ├── cta.js             accès à la demande de projet : bouton de la barre qui suit la lecture, barre du pouce
│   ├── cursor.js          curseur personnalisé, « Voir » sur l'éventail, boutons magnétiques, libellés qui roulent (souris seulement)
│   ├── pause.js           bouton pause de toutes les animations
│   ├── theme.js           thème clair ou sombre : réglage de l'appareil, bouton de la barre, choix mémorisé
│   ├── clocks.js          horloges Montréal et Douala, démarrées à l'approche de l'écran
│   ├── posters.js         affiches des vidéos de prototypes, posées à l'approche de leur carte
│   ├── video.js           vidéo d'une ressource du journal : le lecteur YouTube remplace le lien au clic
│   └── copy.js            bouton « Copier l'adresse » et son message
├── sections/              éventail du premier écran et aperçu d'un projet (teaser.js), révélations, bandeau, projets (épinglés ou empilés, vidéo de l'ERP), compétences (six couches parcourues au défilement), méthode, contact, pied de page
├── intro/
│   ├── intro.js           intro « Siya », dessinée en SVG à chaque chargement de l'accueil
│   ├── timeline.js        son rythme : le seul fichier à modifier pour la ralentir ou l'accélérer
│   └── traces.json        contours des lettres, générés par scripts/intro-traces.py
├── hero/
│   ├── scene.js           scène three.js : rendu, interactions, boucle d'animation
│   ├── formations.js      les 7 symboles, décrits panneau par panneau
│   └── helpers.js         géométrie arrondie, courbes d'animation
└── styles/                importés dans cet ordre par index.css
    ├── tokens.css         la seule source des couleurs (thème sombre, puis thème clair), tailles, espacements et rayons
    ├── base.css           remise à zéro, titres, focus, utilitaires
    ├── layout.css         conteneur, barre de navigation, sections, pied de page
    ├── components.css     bouton, lien, statut, outils, sur-titre, compteur, élément à filet, code, progression au défilement, formulaire, progression
    ├── chrome.css         curseur et grain
    ├── hero.css           hero (nom, preuves, actions, outils, entrée en CSS) et scène 3D
    ├── teaser.css         éventail des sites en ligne, aperçu d'un projet
    ├── intro.css          couche de l'intro, et entrée du hero mise en attente pendant qu'elle joue
    ├── sections.css       bandeau, projets, à propos, compétences, méthode, parcours, contact, signature
    ├── journal.css        liste des notes (accueil et journal) et page d'une note
    ├── demande.css        demande de projet guidée, et barre du pouce
    └── journal-page.css   styles des pages du journal : les communs du site, plus journal.css
```

## Deux langues

- **Deux pages, une structure** : le français à la racine (`index.html`), l'anglais dans `en/` (`en/index.html`). Mêmes balises, mêmes identifiants, mêmes classes ; seuls changent le texte, les attributs lisibles (`alt`, `aria-label`, `title`, valeurs des choix), la langue (`lang="fr-CA"` ou `lang="en-CA"`) et les chemins (`../` dans `en/`).
- **Traduction faite à la main** : je traduis moi-même, sans traducteur automatique, en vérifiant les termes métier et techniques (récit utilisateur, idempotence, jalons, projet tutoré traduit par *capstone project*) et en suivant l'orthographe canadienne (*colour*, *modelling*, *traveller*). Les visiteurs anglophones lisent ainsi un texte juste au lieu d'une traduction automatique de la page française.
- **Textes des scripts** (menu mobile, bouton pause, vidéos, formulaire, indications du symbole 3D, horloges) : ils suivent la langue de la page par `src/core/i18n.js`, écrits sous la forme `t({ fr: '…', en: '…' })`.
- **Passer d'une langue à l'autre** : un bouton toujours visible dans la barre, sur ordinateur comme sur mobile, avec un globe à l'accent : « English » ou « Français » dès 1440 px, « EN » ou « FR » en dessous (le mot entier reste lu par les lecteurs d'écran). Aussi « English version » ou « Version française » dans le pied de page. Attributs `hreflang` et `lang` sur ces liens. Pour que la barre tienne sur une ligne à toutes les largeurs, l'invite « siya:~/section$ » se raccourcit dans les sections : « ~/section$ » entre 1024 et 1279 px (les liens du menu y sont aussi resserrés, comme entre 1280 et 1439 px) et sous 432 px ; sous 375 px, le chemin le plus long se coupe (« ~/competen…$ ») plutôt que de faire passer la barre sur deux lignes. À l'accueil, elle reste « siya:~$ ». Sous 336 px, le bouton de langue ne garde que son globe, dans un carré de 48 px.
- **Traducteurs automatiques** : `translate="no"` protège ce qui ne doit jamais être traduit. Il est posé sur les blocs (noms des projets, listes d'outils, extraits de code, invite de commande, adresses des maquettes, courriel, signature) et, dans le texte courant, sur chaque nom propre ou outil au nom de mot ordinaire, par un `<span translate="no">` (Precious, Glorious Hall, EasyTravel, Easy Life, Mobile Money, Vite, Render, Railway, Resend, Postman, Payhip, Flask, Laravel Sail, Search Console, GitHub Projects, IncH Class, World Education Services, le nom, les adresses de courriel). Une page traduite par Chrome ou Google Traduction dans une autre langue garde ces termes intacts. Limite : un texte alternatif (`alt`) ne peut pas être protégé en partie, un nom propre peut donc y être traduit.
- **Modifier le contenu** : faire le même changement dans `index.html` et dans `en/index.html`, en protégeant les nouveaux noms propres de la même façon, puis lancer `npm run check:i18n`. Le script signale toute balise qui diffère et tout chemin de la page anglaise qui ne remonte pas d'un dossier (`../`).
- **CV** : en français et en anglais, même mise en page et même contenu (voir [CV](#cv)). Chaque page propose d'abord celui de sa langue, puis l'autre.

## Système de design

Toutes les valeurs viennent de `src/styles/tokens.css` : aucune couleur, taille ou marge écrite en dur ailleurs.

| Jeton | Sombre | Clair | Usage |
| --- | --- | --- | --- |
| `--bg` | `#121211` | `#F4F3EF` | fond de page, identique au fond de la scène 3D |
| `--surface` | `#1A1A18` | `#FFFFFF` | menu mobile, fond des captures pendant leur chargement |
| `--text` | `#EEECE6` | `#171613` | titres et texte courant (15,9:1 et 16,3:1 sur le fond) |
| `--text-2` | `#ABA79E` | `#4F4B44` | texte secondaire (7,8:1 dans les deux thèmes) |
| `--accent` | `#F2B13A` | `#6A4100` | texte, focus, pastilles et traits d'accent (9,9:1 et 8:1) |
| `--accent-bright` | `#F2B13A` | `#F2B13A` | ambre vif sous du texte foncé (9,8:1) : bouton principal, sélection, bouton de lecture ; lumière du symbole |
| `--live` / `--neutral` | `#7CC48E` / `#8A867E` | `#13562A` / `#66625A` | pastilles de statut |
| `--surface-2`, `--chrome` | `#201F1C`, `#1D1C19` | `#E9E7E1`, `#E2DFD8` | visuel d'un projet, barre du navigateur des maquettes |
| `--bezel` | `#23252C` | `#23252C` | contour du téléphone des maquettes |
| `--tint-*` | une par projet | les mêmes | lueur du visuel, dans la couleur de la marque du projet |

- **Typographie** : Archivo pour le texte (chasse 125 % pour le nom, 112 % pour les titres de niveau 3, normale ailleurs) ; Newsreader en italique fin pour les mots d'accent des titres et de la phrase d'À propos ; JetBrains Mono pour le code et les petites étiquettes techniques (sur-titres, outils, compteurs), jamais en capitales. Tailles de lecture : 15, 18, 21 ou 28 px ; tailles d'affichage fluides pour le nom, les titres de section (40 à 100 px, comme la première version), le nom des projets, la phrase d'À propos, les chiffres, le bandeau et la signature. Texte courant en 18 px, interligne 1,6, 62 caractères au plus par ligne. Aucun texte lisible sous 15 px (le texte dessiné dans une maquette fait partie de l'illustration).
- **Espacement** : base 8 px (8, 16, 24, 32, 48, 64, 96, 128). Toute cible cliquable fait 48 px de haut.
- **Composants** (`components.css`) : `.btn` (`--primary`, `--secondary`, `--icon`), `.swap` (bouton à deux libellés, un seul visible), `.link` (`--standalone` hors d'une phrase, `.ext` pour un lien externe), `.status` (`--live`, `--progress`, neutre), `.tools` (une étiquette par outil), `.eyebrow` (sur-titre d'une section), `.count` (nombre d'éléments en exposant d'un titre), `.items` et `.item` (élément à filet), `.checks`, `.code`, `.tabs`, `.field` et `.chip`, `.progress`. Dans `sections.css` : `.card` (carte de projet : `.card__visual` avec `.browser` et `.device`, puis `.card__body`).
- **Règles** : un seul bouton principal par bloc, celui de la barre mis à part ; un statut a toujours un texte, jamais la couleur seule ; un lien externe ouvre un nouvel onglet et le dit aux lecteurs d'écran ; casse de phrase partout, sans capitales ; chaque section s'ouvre sur son nom dans le menu (sur-titre, qui nomme aussi la section pour les lecteurs d'écran), puis un titre dont la fin est en italique.
- **Titres** : un seul `h1` (le nom et le rôle), un `h2` par section, `h3` pour un projet ou une sous-section, `h4` pour un élément de liste.

## Thème clair et thème sombre

- **Par défaut, le réglage de l'appareil** : le site s'affiche en clair ou en sombre selon `prefers-color-scheme`, et suit ce réglage s'il change pendant la visite, tant que le visiteur n'a rien choisi.
- **Un bouton toujours dans la barre**, juste après celui de langue, sur mobile comme sur ordinateur : on change de thème à tout moment, sans ouvrir le menu. Un carré de 48 px avec un soleil ou une lune à l'accent, comme le globe du bouton de langue ; son libellé dit l'action (« Passer au thème clair », « Passer au thème sombre »), lu par les lecteurs d'écran et affiché en infobulle. Le choix est gardé dans le navigateur (`localStorage`, clé `theme`) et vaut pour toutes les pages, journal compris ; les onglets ouverts suivent (`src/ui/theme.js`).
- **Une seule source, l'attribut `data-theme`** de `<html>` : quoi qu'il le change (le bouton, l'appareil, un autre onglet, ou un outil d'aperçu qui affiche une copie du site dans un cadre hors de Vercel ; en ligne, `frame-ancestors 'none'` interdit tout cadre), le bouton, la couleur de la barre du navigateur et la scène 3D suivent.
- **Pas d'éclair au chargement** : une ligne de script dans le `<head>` pose `data-theme` sur `<html>` avant le premier affichage ; elle est autorisée par son empreinte dans `vercel.json`, que `npm run verify` contrôle. Sans JavaScript, le site reste sombre et le bouton n'apparaît pas.
- **Jetons** : le bloc `:root[data-theme="light"]` de `tokens.css` redéfinit les couleurs (deux colonnes du tableau ci-dessus) ; aucun autre fichier n'écrit de couleur.
- **Deux ambres** : sur le fond clair, l'ambre vif ne tient pas 7:1 comme texte. `--accent` (texte, focus, pastilles, traits) y devient un ambre d'encre, `--accent-bright` garde l'ambre vif là où du texte foncé est posé dessus et pour la lumière du symbole. En sombre, c'est le même ambre.
- **Symbole 3D** : il change de thème sans recharger la scène. Fond pris sur `--bg` ; en clair, étincelles et paquets tracés à l'encre (la lumière additive disparaîtrait sur un fond clair), pistes qui passent de l'encre adoucie à l'encre pleine quand on les survole (l'ambre vif s'effacerait), et verre fumé au lieu de doré.
- **Affiches du symbole** : une par thème et par matériau (`symbole-verre`, `symbole-metal`, suivies de `-clair` pour le thème clair) ; seule celle du thème affiché est téléchargée.
- **Grain** : inversé sur le fond clair, par un jeton (`--grain-filter`) ; aucun filtre en sombre.
- **Vérifié** : `npm run verify` passe axe et le contraste du texte à 7:1 sur toutes les pages dans les deux thèmes, à 390 et 1 440 px, puis clique le bouton : le thème et le libellé changent, et le choix tient sur une page du journal. Il vérifie aussi que le bouton suit un thème posé de l'extérieur, qu'il reste un carré de 48 px, et que sur téléphone il est dans la barre et change le thème sans ouvrir le menu.

## Le hero 3D

Les mêmes panneaux de verre se recomposent en sept symboles, environ toutes les 7 secondes :

| Fig. | Symbole | Idée |
| --- | --- | --- |
| 01 | `</>` | interfaces |
| 02 | `{ }` | logique métier |
| 03 | `>_` | outillage (terminal avec curseur clignotant) |
| 04 | `GET /` | API REST (nœud central et branches) |
| 05 | `⇄` | intégrations (réseau de services) |
| 06 | `[■]` | modules (cube et noyau) |
| 07 | `≡` | full-stack (pile interface → API → données) |

**Interactions**

- **Survol** (souris) : le symbole s'incline vers le curseur et le panneau survolé s'illumine.
- **Clic court** ou toucher : symbole suivant.
- **Clic maintenu** ou appui long : le symbole éclate, puis se reconstruit au relâchement.
- **Défilement** : les panneaux s'écartent quand le symbole quitte l'écran ; sur téléphone, ils restent assemblés jusqu'à ce qu'on l'ait vu en entier.
- **Pistes du circuit** : les survoler, ou les toucher au doigt, lance des étincelles et envoie des paquets de données vers le symbole.
- **Pause** : le bouton placé sous le symbole fige tout ce qui bouge seul (scène, bandeau, curseur de l'invite, horloges, grain, vidéos des prototypes, vague de la signature), puis le relance.

**Placement** : la boîte `.hero__stage` (CSS) décide où se pose le symbole : à droite du nom sur ordinateur, en bas du hero sur téléphone, après les projets et les outils. Déplacer cette boîte suffit, la scène suit.

**Ajouter un symbole** : dans `src/hero/formations.js`, écrire une fonction qui renvoie une liste de panneaux (avec `bar`, `splitBar`, `cube` ou `slab`), puis l'ajouter au tableau `FORMS`. Le nombre de panneaux s'adapte tout seul au plus grand symbole.

## Intro « Siya »

À chaque chargement de l'accueil, le terminal tape `$ whoami` et le site répond « Siya » : le curseur ambre descend à la ligne, écrit le mot, saute et devient le point du « i ». Les lettres rejoignent ensuite le titre (« ya » ouvre « Yann », « Si » ouvre « Siaka ») et la page s'ouvre en cercle depuis ce point. Le titre est en place à 3 s, la page entière à 3,8 s.

- **Quand elle joue** : à chaque chargement de l'accueil, en français et en anglais ; jamais avec « réduire les animations », jamais quand l'adresse vise une section (`/#contact`). Le script en ligne de `<head>` en décide avant le premier affichage. Un toucher, une touche ou la molette la passe ; « Rejouer l'intro », dans le pied de page, la relance. Quand la page est rechargée plus bas, le cercle s'ouvre directement depuis le mot, sur l'endroit où l'on était.
- **Pourquoi elle reste fluide** : rien d'autre ne travaille pendant ses mouvements. La page se prépare pendant la frappe de « whoami », puis dit qu'elle est prête (`pf:intro-calme`) ; le retour à la ligne l'attend, 1,5 s au plus. Les sections et la scène 3D se préparent après l'ouverture. Sur un processeur quatre fois plus lent, aucune image ne se fait attendre plus de 50 ms ; `npm run verify` le contrôle.
- **Ce qu'elle ne retarde pas** : la page est affichée dessous dès le premier instant. Les moteurs de recherche et les lecteurs d'écran ne l'attendent pas.
- **Si le script n'arrive pas** : la couche disparaît d'elle-même après 4 s, et les sections démarrent au plus tard après 4,5 s.
- **La ralentir ou l'accélérer** : `PACE`, dans `src/intro/timeline.js`. À 1.2, tout dure 20 % de plus ; à 0.8, 20 % de moins. Le même fichier donne l'instant de chaque étape. Les couleurs viennent des jetons, dans les deux thèmes. Changer la police ou la graisse du nom demande de relancer `scripts/intro-traces.py`.

## Sections

| Section | Contenu | Animation |
| --- | --- | --- |
| Barre | invite « siya:~/section$ » qui suit la section lue, langue, thème, six onglets (Compétences, Projets, Parcours, Méthode, Journal, À propos), « Me contacter » plein à l'accent, qui devient « Un site pareil » devant les projets ; sur mobile, langue, thème et Menu, et une barre du pouce en bas de l'écran (projets, demande, courriel) | dès 1280 px, onglets centrés sur l'écran ; survol et section lue à l'accent, avec un trait qui se dessine sous l'onglet |
| Hero | nom, rôle, une phrase et le slogan ; trois chiffres, chacun relié à sa preuve (projets, repères, mesure de Google PageSpeed) ; « Décrire mon projet », CV en français et en anglais (celui de la langue de la page d'abord), GitHub ; symbole 3D ; l'éventail des six sites en ligne, dont le haut se voit sans défiler ; disponibilité et quinze outils (logo d'une seule couleur et nom écrit, de l'analyse à la mise en ligne, puis les outils d'IA) | chaque ligne monte à sa place en CSS, sans jamais être cachée ; l'éventail se déplie depuis son milieu (sur téléphone, une rangée à faire glisser) ; symbole qui s'assemble |
| Bandeau | les étapes, du problème à la maintenance | défilement infini qui suit la vitesse du scroll |
| Avis | la phrase d'une personne avec qui j'ai travaillé, son nom, son rôle, le projet, le message entier avec « Tout lire » ; juste sous le premier écran, pour qu'il se lise sans chercher ; absente tant qu'aucun avis n'est publié | blocs qui montent |
| Compétences | six couches, de l'analyse du besoin à la mise en ligne ; pour chacune : les outils d'abord, une phrase, trois puces, ce que l'IA y fait et ce que je vérifie, un extrait de code au plus ; l'introduction nomme les méthodes de travail | on parcourt les couches au défilement, une par hauteur d'écran ; sur grand écran, la pile et la progression restent à l'écran et s'allument sur la couche lue ; un clic sur la pile mène à sa couche |
| Projets | sept cartes : Precious, Glorious Hall, Veille animation 3D (application en ligne), Lynx Eyes Basketball (en ligne, en construction), EasyTravel, Easy Life (prototype, schéma, jalons), l'ERP de l'IUT (vidéo du prototype) | grand écran : section épinglée, chaque projet arrive par la droite pendant que le précédent bascule à gauche ; ailleurs, cartes empilées qui arrivent par la droite et repartent à gauche |
| Repères | quatre chiffres en cartes, dont les horloges Montréal et Douala ; ils prolongent les projets (l'onglet Projets reste allumé) | compteurs à rouleaux |
| Parcours | journal des versions (diplômes, stages ; l'équivalence canadienne en une ligne sous la licence), langues, attestation D-CLIC avec qui contacter pour la faire confirmer, certifications | blocs qui montent |
| Méthode | sept étapes, du besoin à la maintenance, lues comme un historique Git (le design et le prototypage avant le développement) | graphe tracé au défilement |
| Journal | « Ce que j'apprends, au jour le jour » : les trois dernières entrées (note courte lue en entier, article ou ressource) et le lien vers toutes ; absente, avec son lien du menu, tant qu'aucune note n'est publiée | blocs qui montent |
| À propos | titre, phrase d'accroche avec mots d'accent, présentation | phrase éclairée mot par mot (du gris au blanc, lisible à plus de 7:1 à chaque instant) |
| Contact | demande de projet en quatre questions, envoyée par le site ; aperçu JSON, courriel direct, LinkedIn, GitHub, CV en français et en anglais | une question à la fois, la suivante arrive par la droite ; aperçu mis à jour à la saisie |
| Pied de page | signature, horloges Montréal et Douala | une vague gonfle les lettres de la signature, en boucle, tant qu'elle est à l'écran ; à la souris, graisse et chasse suivent le curseur. Le nom tient sur une ou deux lignes selon la largeur, choisi une fois en rejouant la vague hors écran : l'animation ne le fait jamais changer de ligne (la page ne saute plus) |

## Aperçu d'un projet

Une carte de l'éventail s'ouvre en cercle, depuis l'endroit touché, sur tout l'écran : la maquette, une phrase, les outils, « Un site comme celui-ci », « Voir le site » et « Lire le détail du projet ». C'est une boîte de dialogue native (`<dialog>`) : Échap et le geste retour d'Android la referment, le focus revient à la carte.

- **Un seul texte à tenir à jour** : l'aperçu copie la carte de la section Projets au moment de l'ouverture (`src/sections/teaser.js`). Sans JavaScript, la carte de l'éventail est un lien vers cette section.
- **Ajouter un site à l'éventail** : une ligne `<li class="teaser__item">` dans `index.html` et `en/index.html`, dont le lien vise le titre de sa carte (`#projet-…`), avec sa capture en 720 px de large. Six cartes au plus sur ordinateur : au-delà, revoir le nombre de colonnes et `--k` dans `teaser.css`, `--fan-turn` et `--fan-drop` dans `tokens.css`. Le nom doit rester entier dans la partie de sa carte que la suivante ne recouvre pas (`npm run verify` le contrôle).
- **Toujours un projet au premier écran** : `--teaser-peek` règle ce que l'on en voit sur ordinateur ; `npm run verify` le contrôle de 360 × 640 à 1920 × 950.

## Demande de projet

La section Contact pose quatre questions, une à la fois : le projet, les besoins (ou le type de contrat, pour un poste), le délai, puis le nom et le courriel. La demande part du site et arrive dans ma boîte de réception ; répondre au courriel écrit directement à la personne.

- **D'où elle s'ouvre** : la section Contact ; « Un site comme celui-ci » sur chaque site en ligne, qui choisit ce projet comme modèle ; le bouton de la barre, qui prend devant les projets le modèle de la carte affichée ; la barre du pouce sur téléphone et tablette ; un lien de prospection, `/?modele=precious#contact` (`precious`, `glorious-hall`, `veille-animation`, `lynx-eyes`, `easytravel` ou `erp`).
- **L'envoi** : `api/demande.js`, une fonction Vercel, vérifie la demande et la confie à [Resend](https://resend.com). En service depuis le 22 décembre 2026, avec trois variables posées dans Vercel (Settings, Environment Variables) pour la production seulement ; en changer une demande un nouveau déploiement :

| Variable | Valeur |
| --- | --- |
| `RESEND_API_KEY` | une clé Resend limitée à l'envoi |
| `DEMANDE_DE` | l'expéditeur, sur un domaine vérifié dans Resend : `Portfolio <demande@yannsiaka.com>` |
| `DEMANDE_A` | l'adresse qui reçoit les demandes |

- **Le domaine** `yannsiaka.com` est vérifié dans Resend par trois enregistrements DNS, tenus dans Vercel : `resend._domainkey`, `send` et `rsend`. Les supprimer arrête l'envoi.
- **Si l'envoi échoue** (variables absentes, comme sur les aperçus de branche, ou Resend injoignable) : rien n'est perdu, la page propose d'ouvrir la même demande dans le logiciel de courriel du visiteur, ou de la copier.
- **Contre les abus** : un autre site ne peut pas faire envoyer le formulaire par ses visiteurs, taille limitée, réponses hors liste ignorées, champ piège pour les robots, trois demandes envoyées par dix minutes et par adresse (dans la mémoire de l'instance : en cas d'attaque, ajouter une règle de débit sur `/api/demande/` dans le pare-feu de Vercel). Rien n'est enregistré sur le site et les journaux ne contiennent aucune donnée du visiteur.
- **Sans JavaScript** : les questions s'affichent toutes, le formulaire s'envoie tel quel et une page simple confirme l'envoi.
- **Ajouter une réponse** : la même valeur dans `index.html`, dans `en/index.html` et dans `CHOIX` (`server/demande.js`). `npm run verify` signale un oubli.

## Journal

Les notes sont des fichiers Markdown dans `content/journal/` : `fr/` pour le français, `en/` pour l'anglais, `images/` pour leurs images. Le mode d'emploi complet est dans [`content/journal/README.md`](content/journal/README.md), que GitHub affiche en ouvrant le dossier.

- **Trois formats** : la note courte (`type: note`, quelques lignes lues en entier dans la liste), l'article (par défaut) et la ressource (`type: ressource` et `lien:`, une vidéo ou une page à voir ; une vidéo YouTube se lit dans la note, chargée au clic seulement).
- **Publier une note** : copier le modèle du format dans `fr/`, le renommer (le nom devient l'adresse), remplir l'en-tête, écrire, puis faire un commit directement sur `main` (c'est du contenu, pas du code). Possible depuis github.com, même sur téléphone.
- **Ce que produit le build** (`scripts/journal.mjs`, branché dans `vite.config.js`) : une page par note (`/journal/<adresse>/`, `/en/journal/<adresse>/`), un index par langue, la section Journal de l'accueil (trois dernières notes) et le flux Atom `/journal/feed.xml`. Les pages reprennent la barre et le pied de page de `index.html` et `en/index.html`, liens recalculés : modifier l'accueil suffit.
- **Langues** : une note s'écrit dans une seule langue ; l'autre version du site l'affiche avec « In French » ou « En anglais ». Le même nom de fichier dans `fr/` et `en/` relie deux traductions.
- **Brouillons** (`draft: true`) : visibles avec `npm run dev` et sur les aperçus Vercel des branches, avec la mention « Brouillon » et `noindex` ; jamais sur le site en ligne, ni dans le flux, ni dans le plan du site.
- **Référencement** : chaque page publiée a son adresse canonique, est reliée à sa traduction, entre dans `sitemap.xml` et porte l'image de partage ; un article publié porte sa fiche schema.org.
- **Erreurs** : une note mal écrite arrête le build avec le fichier et ce qu'il faut corriger ; en développement, elle est mise de côté et le message s'affiche dans le terminal.
- **Texte** : noms propres protégés des traducteurs automatiques (même liste que l'accueil), apostrophes typographiques, espace insécable avant le deux-points ; le code n'est jamais traduit. `##` ouvre une partie : le titre de la note est le seul `h1`.

## Avis

Un avis est un fichier dans `content/avis/` ; le mode d'emploi, le modèle et le message pour en demander un sont dans [`content/avis/README.md`](content/avis/README.md). La section paraît avec le premier avis publié, juste sous le premier écran, dans les deux langues : plus bas, il fallait passer les sept projets pour la voir.

- **Seulement de vrais avis** : un avis ne se publie qu'avec la date où la personne a accepté d'être citée (`accord`). Ses mots ne sont pas réécrits ; une traduction se signale (« Traduit de l'anglais »).
- **Brouillons** (`draft: true`) : visibles avec `npm run dev` et sur les aperçus Vercel des branches, jamais en ligne.

## Projets présentés

- **Projets en ligne** (Precious, Glorious Hall, EasyTravel) : vraies captures dans `src/assets/projects/`, sur ordinateur (1440 × 900) et sur mobile (390 × 844).
- **Veille animation 3D** (application en ligne) : captures de l'écran des offres, aux mêmes formats, dans la palette par défaut. Elles sont prises sur le code de son dépôt lancé en local avec sa base de développement, remplie avec les offres publiques affichées en ligne le 23 décembre 2026 : aucun appareil ni aucune personne n'y figure. Les chiffres de sa carte viennent de son dépôt, le même jour : 21 connecteurs, 137 studios surveillés, 58 tests (32 pour l'application, 26 pour le robot).
- **Lynx Eyes Basketball** (en ligne, en construction) : captures de la page d'accueil après la refonte visuelle du site, aux mêmes formats. Elles sont prises sur le code de son dépôt lancé en local, base vide : la page montre son état sans données, sans aucune personne. Sa police (Archivo) est servie depuis `@fontsource-variable/archivo`, à la place de Google Fonts, et les animations sont réduites pour que chaque élément soit à sa place finale.
- **Easy Life** : deux boucles de 11 s du prototype mobile (Figma), les mêmes écrans en thème clair et en thème sombre (`easylife-clair.mp4`, `easylife-sombre.mp4`), devant un schéma de six tables tirées de son modèle de données (le dépôt est privé). Elles viennent d'un enregistrement d'écran : bouton flottant d'iOS effacé avec un modèle mesuré sur deux fonds connus, écrans choisis et alignés d'un thème à l'autre.
- **ERP de l'IUT** : vidéo du prototype Figma de l'espace étudiant (`erp-prototype.mp4`, 15 s, sans son, avec son affiche WebP). Elle vient d'un enregistrement d'écran sur téléphone : recadrée sur le prototype, bandes noires remplacées par le prolongement de l'écran, bouton flottant d'iOS retiré (la zone du tableau de bord vient d'une capture propre), coupée avant que le bouton ne s'allume et que le centre de contrôle s'ouvre, dernière image prolongée deux secondes pour boucler calmement.

Pour rafraîchir une capture : construire le site depuis son dépôt (`npm run build`, puis `npm run preview`), capturer la page d'accueil aux deux formats, puis convertir en WebP : 720 et 1200 px de large pour l'ordinateur, 360 px pour le mobile. Garder les mêmes noms de fichiers.

| Projet | Nature | Lien |
| --- | --- | --- |
| Precious | site client | [precious-jus.com](https://precious-jus.com/) |
| Glorious Hall | site client | [glorious-hall-4wah.vercel.app](https://glorious-hall-4wah.vercel.app/) (le domaine principal, glorioushall.com, est momentanément indisponible) |
| Veille animation 3D | application en ligne | [application](https://veille-animation-3d.vercel.app/) · [code](https://github.com/yannsiaka1/veille-animation-3d) |
| Lynx Eyes Basketball | site en ligne, en construction | [site](https://yannsiaka1.pythonanywhere.com/) · [code](https://github.com/yannsiaka1/lynx-eyes-basketball) |
| EasyTravel | projet d'études | [site](https://easytravel-front-wine.vercel.app/) · [interface](https://github.com/yannsiaka1/easytravel-front) · [API](https://github.com/yannsiaka1/easytravel-back) |
| Easy Life | produit en construction | pas de lien public (dépôt privé ; le prototype est montré en vidéo) |
| ERP de l'IUT de Douala | projet tutoré | [site](https://projet-tutore-front.vercel.app/) · [prototype Figma](https://www.figma.com/proto/7nfi85vIzlb9tWb1Ba9PSs?node-id=26-330&starting-point-node-id=8%3A2) · [interface](https://github.com/yannsiaka1/projet-tutore-front) · [API](https://github.com/yannsiaka1/projet-tutore-back) |

Chaque site en ligne a aussi sa fiche schema.org, dans le `<head>` des deux pages d'accueil : son nom, son adresse, une phrase, et moi comme auteur. L'ajouter en même temps qu'un projet.

## CV

- **Deux versions** : `public/cv/yann-siaka-cv.pdf` (français) et `public/cv/yann-siaka-cv-en.pdf` (anglais), même mise en page et même contenu, une page au format Lettre, sans numéro de téléphone. Proposées dans le hero, dans Contact et dans le pied de page ; le nom donné au fichier téléchargé suit sa langue (`Yann-Siaka-CV-FR.pdf`, `Yann-Siaka-CV-EN.pdf`).
- **Le texte** est dans `scripts/cv/contenu.mjs`, une entrée par langue, rubrique par rubrique. Après une modification, `npm run cv` refait les deux PDF : mise en page du CV d'origine, police Arimo (la famille de Liberation Sans) incluse dans le fichier, liens cliquables (site, courriel, GitHub, LinkedIn, sites des projets), PDF balisé pour les lecteurs d'écran. Si une version dépasse une page, le script s'arrête sans rien écrire et dit laquelle.
- **L'adresse du site** vient de `site.config.js` et s'écrit sans www ; le CV anglais ouvre la version anglaise. Après un changement de domaine, relancer `npm run cv`.
- **Traduction** faite à la main, comme le site, en orthographe canadienne : la licence garde son intitulé d'origine à côté de son équivalent anglais, et le DUT est expliqué (*two-year university diploma*).
- **Taille annoncée** : à côté de chaque lien, les lecteurs d'écran entendent la taille du fichier (36 ko dans les deux langues, en ko de 1 000 octets). `npm run cv` l'affiche : la reporter dans `index.html` et `en/index.html` si elle change.

## Accessibilité et performance

- **Objectif WCAG 2.2 AA** : texte à 7:1 au moins, focus visible sur toute cible, navigation complète au clavier, lien d'évitement, cibles de 48 px, page lisible de 320 à 2 560 px de large sans défilement horizontal ; le nom de chaque lien contient son texte visible. `npm run verify` le vérifie avec axe sur toutes les pages, dans les deux thèmes, contraste du texte à 7:1 compris.
- **Mouvement réduit** (réglage système, suivi aussi s'il change pendant la visite) : pas de défilement doux, contenu visible tout de suite, hero immobile, symbole immobile, projets empilés, vidéos, grain et signature à l'arrêt.
- **Pause** : un bouton fige tout ce qui bouge seul (WCAG 2.2.2).
- **Liens vers une section** (`/#contact`, onglets du journal, liens du CV) : la page s'ouvre directement sur la section, juste sous la barre, son contenu déjà affiché. Au démarrage, rien de ce qui est déjà à l'écran n'est masqué puis révélé.
- **Clavier** : les blocs pas encore révélés restent focalisables ; un élément qui reçoit le focus du clavier est amené à l'écran sous la barre (un clic de souris ne fait jamais défiler la page) ; dans les projets épinglés, sa carte est amenée au repos.
- **Projets** : épinglés seulement sur un écran d'au moins 1024 × 640 px où chaque carte tient en entier (mesuré au chargement et à chaque redimensionnement : c'est le cas sur les ordinateurs portables courants, jusqu'à une fenêtre de 1280 × 640) ; sinon les cartes s'empilent, et rien n'est jamais coupé. Aux flèches du clavier, un pas suffit pour passer à la carte suivante. La vidéo de l'ERP ne joue que visible, a son propre bouton lecture et pause, et ne se lance jamais seule avec « réduire les animations ».
- **Compétences** : les six couches sont toutes dans la page, chacune avec son titre de niveau 3 ; la pile isométrique est décorative. Sur grand écran, elle reste à l'écran par une simple position collante, sans épinglage : rien n'est coupé, quelle que soit la hauteur de l'écran.
- **Code** : les lignes trop longues passent à la ligne, aucune zone ne défile à l'horizontale.
- **Sans WebGL 2** : l'affiche du symbole, une photo de la vraie scène en relief dans le thème affiché (`src/assets/symbole/`, refaite par `npm run symbole`), remplace la scène ; le reste du site fonctionne. Même repli sans accélération graphique (robots, outils de mesure, machines virtuelles), avec l'économiseur de données, ou si elle tourne trop lentement (moins de 22 images par seconde en moyenne, le pire à-coup mis de côté ; décision en deux secondes environ sur une carte lente) : elle s'arrête alors pour de bon, l'affiche revient tout de suite, et la mémoire de la carte graphique est rendue dès que la carte a fini son travail en retard, sans figer la page. Même chose si le navigateur lui retire sa carte graphique (contexte WebGL perdu). Personne ne voit plus un symbole plat.
- **Mobile** : matériau métal à la place du verre réfractif (l'affiche aussi), résolution limitée, interactions au toucher. Sous 1024 px, le symbole est en bas du hero : la scène se charge quand il approche de l'écran, et s'assemble sous les yeux du visiteur.
- **Vidéos des prototypes** : lecture automatique, muettes, dès qu'elles arrivent à l'écran, sur ordinateur comme sur mobile ; arrêt hors de l'écran. Si un téléphone refuse la lecture automatique (mode économie d'énergie, données limitées), la vidéo repart au premier toucher. Jamais de lecture automatique avec « réduire les animations » : le bouton de lecture reste là.
- three.js (≈ 140 ko gzip) arrive après la page, quand le navigateur est libre, et seulement si une vraie carte graphique est là : le test (`src/core/gpu.js`) précède le téléchargement, les robots et les outils de mesure ne le paient pas.
- **Aucun saut au chargement** : en attendant Archivo, le texte s'affiche en Arial à la chasse d'Archivo (`@font-face` « Archivo Repli », `base.css`, une valeur par graisse et par largeur de caractère) et passe à la ligne aux mêmes endroits. Décalage mesuré de 360 à 1 920 px, avec des polices en retard : 0,001 au plus sur l'accueil et l'index du journal, 0,015 sur un article. `npm run verify` refuse plus de 0,05.
- **Ouverture** (Lighthouse, mobile, médiane de cinq passages) : performance 95 (de 95 à 98), accessibilité 100, bonnes pratiques 100, référencement 100 ; plus grand élément affiché vers 1,7 s ; sur ordinateur, 100 partout. En ligne, le 22 décembre 2026 : 98 sur mobile, 100 sur ordinateur. Le texte du hero se lit dès la première image ; l'interface démarre après le premier affichage, chaque section dans sa propre tâche ; les révélations passent par IntersectionObserver et Web Animations ; affiches des vidéos, police des mots d'accent et horloges arrivent après le premier écran.
- **Sécurité** (`vercel.json`) : politique de sécurité du contenu stricte (rien ne se charge ni ne s'exécute hors du site, sauf le lecteur YouTube après un clic ; aucun style ni script en ligne, sauf une ligne autorisée par son empreinte, que `npm run verify` contrôle), pas d'intégration dans un cadre, référent limité, caméra, micro et géolocalisation coupés. Aucun témoin, aucune mesure d'audience ; un seul service tiers, Resend, appelé par le serveur quand une demande de projet part.
- Le rendu 3D s'arrête quand le hero sort de l'écran ou que l'onglet est caché.

## Ce qui reste à faire

- **Glorious Hall** : remettre `glorioushall.com` (lien et barre de la maquette) quand le domaine principal sera rétabli.
- **Prototype Figma de l'ERP** : le lien « Voir le prototype » ne s'ouvre pour les visiteurs que si le fichier est partagé en lecture à toute personne qui a le lien.

## Déploiement

Le build utilise des chemins relatifs (`base: './'`) : `dist/` fonctionne à la racine d'un domaine comme dans un sous-dossier. Il produit deux pages, `dist/index.html` (français) et `dist/en/index.html` (anglais), qui partagent les mêmes fichiers de `dist/assets/`.

- **Adresse** : [www.yannsiaka.com](https://www.yannsiaka.com/), écrite une seule fois, dans `site.config.js` ; adresses canoniques, versions FR et EN, plan du site, image de partage et flux suivent au build. `yannsiaka.com` y renvoie par un réglage de Vercel, l'ancienne adresse `portfolioyann-wine.vercel.app` par `vercel.json`, page par page.
- **Vercel** : commande `npm run build`, dossier `dist` ; `vercel.json` ajoute les redirections, les en-têtes de sécurité et de cache, et la page 404.
- **Netlify** : même build ; les en-têtes de `vercel.json` sont à reporter dans `netlify.toml`.
- **GitHub Pages** : publier le contenu de `dist/`.

## Contribuer

1. Créer une branche depuis `main` (`feat/…`, `fix/…`, `docs/…`).
2. Lancer `npm run verify` : tous les points doivent passer.
3. Ouvrir une pull request vers `main`.
4. Relecture, corrections, validation, puis fusion. Pas de push direct sur `main`, sauf pour une note du journal (du contenu, pas du code).
