// Texte du CV, en français et en anglais : la même mise en page (scripts/cv.mjs) les rend en PDF.
// Les deux langues gardent les mêmes rubriques, dans le même ordre. Aucun numéro de téléphone : le CV est public.
// Les noms propres, les outils et les adresses ne se traduisent pas ; l'intitulé du diplôme camerounais reste en
// français dans les deux versions, avec son équivalence WES.

const contact = {
  ville: 'Montréal, QC',
  courriel: 'yannsiaka1@gmail.com',
  github: 'yannsiaka1',
  linkedin: 'yann-johan-siaka-siaka',
};

export const CV = {
  fr: {
    fichier: 'yann-siaka-cv.pdf',
    titreDocument: 'Yann Johan Siaka Siaka, développeur full-stack junior',
    nom: 'YANN JOHAN SIAKA SIAKA',
    accroche: 'DÉVELOPPEUR FULL-STACK JUNIOR  |  LARAVEL · REACT · PYTHON',
    contact,
    rubriques: {
      profil: 'Profil',
      competences: 'Compétences techniques',
      experience: 'Expérience en développement',
      projets: 'Projets techniques',
      formation: 'Formation & langues',
    },
    profil:
      'Développeur logiciel junior diplômé en génie logiciel, avec une expérience pratique en Laravel, React.js et Python. Conception d’applications web et d’API REST, modélisation de bases de données, tests, versionnement Git/GitHub et déploiement cloud. Intérêt marqué pour le back-end, l’architecture applicative et la qualité logicielle.',
    competences: [
      ['Langages', 'PHP, JavaScript, Python, SQL, HTML5, CSS3'],
      ['Frameworks', 'Laravel, React.js, Flask, Django, Node.js, Bootstrap'],
      ['Data & API', 'PostgreSQL, MySQL, SQLite, PostGIS, Redis, API REST, Laravel Sanctum'],
      ['Outils & méthodes', 'Git/GitHub, Docker, Postman, Vercel, Render, Trello, Figma, Scrum/Kanban, tests & documentation'],
    ],
    experience: [
      {
        poste: 'Développeur Web - Stagiaire',
        lieu: 'Inchclass - Douala, Cameroun',
        dates: 'Jan. 2025 - Mai 2025',
        points: [
          'Développement et intégration d’interfaces web responsives avec Laravel et React.js, avec attention portée à la maintenabilité et à l’expérience utilisateur.',
          'Versionnement et collaboration via Git/GitHub, suivi des tâches avec Trello et travail en environnement Agile.',
        ],
      },
      {
        poste: 'Développeur Python - Stagiaire',
        lieu: 'CCN Technology - Douala, Cameroun',
        dates: 'Avr. 2024 - Juin 2024',
        points: [
          'Développement d’outils internes et d’interfaces en Python avec Tkinter et Flask.',
          'Documentation technique, tests fonctionnels et intégration de modules en collaboration avec plusieurs intervenants.',
        ],
      },
    ],
    projets: [
      {
        nom: 'Precious Jus',
        outils: 'React.js, Vercel, Resend, Payhip',
        lien: 'precious-jus.com',
        point: 'SPA responsive en production sur domaine personnalisé : formulaire de contact, formations et paiement.',
      },
      {
        nom: 'Veille animation 3D',
        outils: 'Next.js, TypeScript, PostgreSQL, Python, GitHub Actions',
        lien: 'veille-animation-3d.vercel.app',
        point: 'Application installable (PWA) qui signale les postes en animation 3D publiés au Canada : robot Python lisant les offres de plus de 130 studios toutes les 5 minutes, alertes Web Push, 58 tests automatisés.',
      },
      {
        nom: 'Lynx Eyes Basketball',
        outils: 'Python, Django',
        lien: 'yannsiaka1.pythonanywhere.com',
        point: 'Site d’un club de Douala (en ligne, en construction) : cinq pages gérées depuis l’administration Django, 33 tests.',
      },
      {
        nom: 'EasyMoov',
        outils: 'Laravel, PostgreSQL/PostGIS, Redis, API REST',
        point: 'Projet personnel en développement : architecture back-end modulaire, authentification/autorisation, gestion utilisateurs-agences et conception des flux de réservation, paiement et e-ticket QR.',
      },
      {
        nom: 'EasyTravel - projet académique',
        outils: 'React / Vite',
        lien: 'easytravel-front-vada.vercel.app',
        point: 'Application web académique développée avec React/Vite et déployée sur Vercel.',
      },
      {
        nom: 'Projet tutoré - ERP documentaire',
        outils: 'Application web / gestion de données',
        lien: 'projet-tutore-front.vercel.app',
        point: 'ERP académique de gestion numérique et d’archivage des documents pour l’IUT.',
      },
    ],
    formation: [
      'Bachelor’s degree in Software Engineering (équivalence WES) / Licence technologique en génie logiciel - Université de Douala, 2025',
      'DUT en génie informatique - IUT de Douala, 2024',
      'Certification Développement Web - OIF / D-CLIC, 2025',
    ],
    langues: [
      ['Français', 'natif (C2 oral / C1 écrit)'],
      ['Anglais', 'B2'],
    ],
    deuxPoints: '\u00a0: ', // espace insécable : le deux-points ne passe jamais seul à la ligne
  },

  en: {
    fichier: 'yann-siaka-cv-en.pdf',
    titreDocument: 'Yann Johan Siaka Siaka, junior full-stack developer',
    nom: 'YANN JOHAN SIAKA SIAKA',
    accroche: 'JUNIOR FULL-STACK DEVELOPER  |  LARAVEL · REACT · PYTHON',
    contact,
    rubriques: {
      profil: 'Profile',
      competences: 'Technical skills',
      experience: 'Development experience',
      projets: 'Technical projects',
      formation: 'Education & languages',
    },
    profil:
      'Junior software developer with a degree in software engineering and hands-on experience with Laravel, React.js and Python. Web application and REST API design, database modelling, testing, Git/GitHub version control and cloud deployment. Strong interest in back-end development, application architecture and software quality.',
    competences: [
      ['Languages', 'PHP, JavaScript, Python, SQL, HTML5, CSS3'],
      ['Frameworks', 'Laravel, React.js, Flask, Django, Node.js, Bootstrap'],
      ['Data & APIs', 'PostgreSQL, MySQL, SQLite, PostGIS, Redis, REST APIs, Laravel Sanctum'],
      ['Tools & methods', 'Git/GitHub, Docker, Postman, Vercel, Render, Trello, Figma, Scrum/Kanban, testing & documentation'],
    ],
    experience: [
      {
        poste: 'Web Developer - Intern',
        lieu: 'Inchclass - Douala, Cameroon',
        dates: 'Jan. 2025 - May 2025',
        points: [
          'Built and integrated responsive web interfaces with Laravel and React.js, with attention to maintainability and user experience.',
          'Version control and collaboration via Git/GitHub, task tracking in Trello and work in an Agile environment.',
        ],
      },
      {
        poste: 'Python Developer - Intern',
        lieu: 'CCN Technology - Douala, Cameroon',
        dates: 'Apr. 2024 - June 2024',
        points: [
          'Developed internal tools and interfaces in Python with Tkinter and Flask.',
          'Technical documentation, functional testing and module integration in collaboration with several contributors.',
        ],
      },
    ],
    projets: [
      {
        nom: 'Precious Jus',
        outils: 'React.js, Vercel, Resend, Payhip',
        lien: 'precious-jus.com',
        point: 'Responsive SPA in production on a custom domain, with an integrated contact form and training/payment flow.',
      },
      {
        nom: 'Veille animation 3D',
        outils: 'Next.js, TypeScript, PostgreSQL, Python, GitHub Actions',
        lien: 'veille-animation-3d.vercel.app',
        point: 'Installable app (PWA) that flags 3D animation jobs posted in Canada: Python robot reading the job postings of more than 130 studios every 5 minutes, Web Push alerts, 58 automated tests.',
      },
      {
        nom: 'Lynx Eyes Basketball',
        outils: 'Python, Django',
        lien: 'yannsiaka1.pythonanywhere.com',
        point: 'Website for a club in Douala (live, under construction): five pages managed from the Django admin, 33 tests.',
      },
      {
        nom: 'EasyMoov',
        outils: 'Laravel, PostgreSQL/PostGIS, Redis, REST API',
        point: 'Personal project in development: modular back-end architecture, authentication/authorization, user and agency management, and design of the booking, payment and QR e-ticket flows.',
      },
      {
        nom: 'EasyTravel - academic project',
        outils: 'React / Vite',
        lien: 'easytravel-front-vada.vercel.app',
        point: 'Academic web application built with React/Vite and deployed on Vercel.',
      },
      {
        nom: 'Capstone project - Document ERP',
        outils: 'Web application / data management',
        lien: 'projet-tutore-front.vercel.app',
        point: 'Academic ERP for the digital management and archiving of the IUT’s documents.',
      },
    ],
    formation: [
      'Bachelor’s degree in Software Engineering (WES equivalency) / Licence technologique en génie logiciel - University of Douala, 2025',
      'DUT (two-year university diploma) in Computer Engineering - IUT de Douala, 2024',
      'Web Development Certification - OIF / D-CLIC, 2025',
    ],
    langues: [
      ['French', 'native (C2 spoken / C1 written)'],
      ['English', 'B2'],
    ],
    deuxPoints: ': ',
  },
};
