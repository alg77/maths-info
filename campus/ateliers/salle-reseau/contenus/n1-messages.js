// Niveau 1 — Découverte (4e). Trois messages dans une boîte mail fictive.
// Tout est inventé ; les adresses finissent par « .example », une extension réservée qui ne mène nulle part.
// Un passage est cliquable s'il a la forme [identifiant, texte].
const MESSAGES = [
  {
    id: 'reunion', heure: '12 h 20', nom: 'Mme Cerisier, vie du campus', adresse: 'cerisier@imagine-campus.example', objet: 'Réunion du club journal : on change de salle',
    corps: [['bonjour', 'Bonjour à tous,'], ['tard', 'Désolée de prévenir si tard !'], ['cafe', 'La réunion de 13 h a lieu au café Komorebi, pas au fablab.'], ['plan', 'Le nouveau plan est affiché à l’accueil du hall.'], ['rien', 'Rien à confirmer, à tout à l’heure.']],
  },
  {
    id: 'affiche', heure: '12 h 24', nom: 'Rédaction du site', adresse: 'redaction@imagine-campus-partage.example', objet: 'Affiche de la fête à relire',
    corps: [['salut', 'Salut l’équipe,'], ['relire', 'J’ai déposé l’affiche de la fête. Il faut la relire avant ce soir.'], ['lien', 'Voir l’affiche : imagine-campus-partage.example/affiche'], ['compte', 'Connecte-toi avec le compte du club pour l’ouvrir.'], ['merci', 'Merci !']],
  },
  {
    id: 'acces', heure: '12 h 31', nom: 'Service réseau du campus', adresse: 'support@imagine-campus.compte-verif.example', objet: 'URGENT : ton accès sera supprimé dans 30 minutes',
    corps: [['bonjour', 'Bonjour,'], ['maj', 'Nous mettons à jour le site du campus aujourd’hui.'], ['mdp', 'Confirme ton mot de passe pour garder ton accès.'], ['lien', 'Ouvrir : imagine-campus.compte-verif.example/connexion'], ['secret', 'N’en parle à personne avant la fin de la mise à jour.'], ['poste', 'Une question ? Appelle le poste 99.'], ['signature', 'Le service réseau']],
  },
];

export default {
  id: 'reseau-n1', version: '1.1.1', statut: 'pret', niveau: 1, titre: 'Les trois messages', sousTitre: 'Découverte',
  niveaux: ['4e', '3e', '2de', '1re', 'Tle'], prerequis: [], duree: [10, 15], difficulte: 1,
  objectifs: [
    { id: 'comparer-messages', libelle: 'Comparer des messages sans se fier à la première impression' },
    { id: 'reperer-indices', libelle: 'Repérer deux indices pertinents et expliquer pourquoi' },
    { id: 'verifier-autrement', libelle: 'Vérifier une demande auprès d’un contact déjà connu' },
  ],
  competences: ['Évaluer la fiabilité d’un message', 'Protéger ses données et celles des autres', 'Justifier une décision à partir d’indices'],
  modes: ['entrainement', 'mission'], tentatives: { aideApres: 2 }, validation: 'auto',
  recompense: { palier: 2, tampon: { titre: 'Alerte au Campus', jp: '通信', icone: '📡' } },
  intro: {
    annonce: { titre: 'La fête du campus est annulée !', texte: 'Inscriptions fermées. Ne venez pas samedi.', heure: 'publiée à 12 h 42' },
    dit: 'Cette annonce vient d’apparaître sur le site du campus. Personne ne l’a validée ! Avant de chercher d’où elle vient, regardons ce que le club journal a reçu ce midi. Il y a trois messages.',
  },
  roles: [
    { id: 'lecture', icone: '🔎', nom: 'Lecture des indices' }, { id: 'carte', icone: '🗺️', nom: 'Carte du réseau' }, { id: 'decision', icone: '⚖️', nom: 'Décision et justification' },
  ],
  plan: {
    dedans: ['Boîte mail', 'Site', 'Poste 1'], adresses: ['…@imagine-campus.example', 'imagine-campus.example'],
    regle: 'Dans une adresse, le nom qui compte est à la fin, juste avant « .example ». Dans la vraie vie, c’est juste avant « .fr » ou « .com ».',
    annuaire: [['Accueil du hall, Clapotis', 'poste 10'], ['Service réseau, Ficelle', 'poste 12'], ['Vie du campus, Mme Cerisier', 'poste 14']],
  },
  etapes: [
    {
      id: 'comparer', type: 'trier', objectif: 'comparer-messages', fragment: '7', titre: 'Comparer les messages',
      consigne: 'Ouvre les trois messages. Pour chacun, décide : faut-il vérifier avant d’agir ? Un message surprenant n’est pas forcément un piège.',
      roles: { lecture: 'lit chaque message à voix haute', carte: 'compare les adresses avec le plan', decision: 'choisit après avoir écouté les autres' },
      donnees: { messages: MESSAGES, choix: [['normal', 'Rien d’anormal repéré'], ['verifier', 'À vérifier avant d’agir']] },
      solution: { reunion: 'normal', affiche: 'verifier', acces: 'verifier' },
      retours: {
        reunion: 'Ce message est inattendu, mais son adresse est celle du campus, il ne demande rien et l’information se contrôle à l’accueil.',
        affiche: 'Le ton est normal, pourtant l’adresse n’est pas celle du campus et il faut se connecter avec le compte du club.',
        acces: 'Il presse, il demande un mot de passe et son adresse finit par « compte-verif.example ».',
      },
      indices: [
        'Ne regarde pas seulement le ton du message. Regarde aussi l’adresse et ce qu’on te demande de faire.',
        'Ouvre « Plan et annuaire ». Compare la fin de chaque adresse avec celles du campus.',
        'Pose la même question aux trois messages : est-ce qu’on me demande de me connecter ou de donner un secret ?',
        'La réunion : rien d’anormal, elle ne demande rien. L’affiche et l’accès : à vérifier, car leurs adresses sont extérieures et ils mènent à une connexion.',
      ],
      suite: 'Deux messages sont à vérifier. Cela ne prouve pas encore qu’ils sont malveillants : il faut des indices précis.',
    },
    {
      id: 'indices', type: 'surligner', objectif: 'reperer-indices', fragment: '3', titre: 'Surligner deux indices',
      consigne: 'Dans ces deux messages, surligne les deux passages qui justifient le mieux une vérification. Ils peuvent venir du même message.',
      roles: { lecture: 'propose des passages', carte: 'vérifie les adresses et les postes', decision: 'garde les deux plus solides et dit pourquoi' },
      donnees: { messages: MESSAGES.filter((m) => m.id !== 'reunion') },
      solution: { nombre: 2, pertinents: ['affiche.adresse', 'affiche.lien', 'affiche.compte', 'acces.adresse', 'acces.objet', 'acces.mdp', 'acces.lien', 'acces.secret', 'acces.poste'] },
      retours: {
        'affiche.adresse': 'L’adresse finit par « imagine-campus-partage.example ». Le nom ressemble à celui du campus, mais c’est un autre.',
        'affiche.lien': 'Le lien mène à « imagine-campus-partage.example », pas au site du campus.',
        'affiche.compte': 'Une affiche peut se lire sans donner accès au compte du club.',
        'acces.adresse': 'L’adresse finit par « compte-verif.example ». Le mot « imagine-campus » placé devant ne suffit pas.',
        'acces.objet': '« URGENT » et « 30 minutes » poussent à agir sans réfléchir.',
        'acces.mdp': 'Un service informatique n’a pas besoin de ton mot de passe. Ne le donne à personne.',
        'acces.lien': 'La page de connexion est chez « compte-verif.example », pas sur le site du campus.',
        'acces.secret': 'On te demande de te taire : cela t’empêche de vérifier auprès de quelqu’un.',
        'acces.poste': 'Le poste 99 n’est pas dans l’annuaire. Ce numéro vient du message lui-même.',
        'affiche.nom': 'N’importe qui peut écrire ce nom. Regarde plutôt ce qu’il y a à côté.',
        'affiche.objet': 'Relire une affiche est une demande courante. Seul, cet objet ne montre rien.',
        'affiche.salut': 'Une formule de politesse ne prouve rien.',
        'affiche.relire': '« Avant ce soir » est un délai ordinaire. Cherche un indice plus solide.',
        'affiche.merci': 'Une formule de politesse ne prouve rien.',
        'acces.nom': 'N’importe qui peut écrire ce nom. Regarde plutôt ce qu’il y a à côté.',
        'acces.bonjour': 'Une formule de politesse ne prouve rien.',
        'acces.maj': 'C’est peut-être vrai, peut-être faux : cette phrase seule ne permet pas de décider.',
        'acces.signature': 'Une signature se recopie facilement. Elle ne prouve rien, ni dans un sens ni dans l’autre.',
      },
      indices: [
        'Un bon indice peut se contrôler ou s’expliquer. Une impression ne suffit pas.',
        'Cherche où mène vraiment le lien, et ce qu’on te demande de donner.',
        'Compare « imagine-campus.example » avec l’adresse de chaque expéditeur, lettre par lettre, en partant de la fin.',
        'Par exemple : la demande de mot de passe (un service n’en a pas besoin) et l’adresse qui finit par « compte-verif.example » (ce n’est pas le campus).',
      ],
      suite: 'Plusieurs réponses étaient possibles. Deux indices qui vont dans le même sens valent mieux qu’un seul.',
    },
    {
      id: 'verifier', type: 'choisir', objectif: 'verifier-autrement', fragment: '9', titre: 'Vérifier la demande',
      consigne: 'Le message « URGENT » dit venir du service réseau. Comment savoir si c’est vrai, et auprès de qui ?',
      roles: { lecture: 'relit ce que demande le message', carte: 'ouvre l’annuaire du campus', decision: 'choisit et explique à l’équipe' },
      donnees: {
        questions: [
          { id: 'moyen', texte: 'Que fais-tu d’abord ?', choix: [['repondre', 'Répondre au message pour demander si c’est vrai'], ['ouvrir', 'Ouvrir le lien sans rien taper, juste pour voir'], ['message', 'Appeler le poste 99, écrit dans le message'], ['annuaire', 'Contacter le service avec l’annuaire du campus'], ['diffuser', 'Transférer le message à toute la classe pour prévenir']] },
          { id: 'contact', texte: 'Qui contactes-tu ?', choix: [['kawa', 'Clapotis, accueil du hall, poste 10'], ['nagi', 'Ficelle, service réseau, poste 12'], ['hoshino', 'Mme Cerisier, vie du campus, poste 14']] },
        ],
      },
      solution: { moyen: 'annuaire', contact: 'nagi' },
      retours: {
        moyen: {
          repondre: 'La réponse arriverait à l’expéditeur du message. S’il ment, il répondra que tout va bien.',
          ouvrir: 'Ouvrir le lien n’apprend rien de sûr, et peut signaler à l’expéditeur que quelqu’un a cliqué.',
          message: 'Ce numéro vient du message à vérifier. Il faut un contact trouvé ailleurs.',
          annuaire: 'L’annuaire existait avant ce message : c’est un moyen de contact indépendant.',
          diffuser: 'Le lien circulerait encore plus. On prévient un adulte ou le service concerné.',
        },
        contact: {
          kawa: 'Clapotis pourrait t’orienter, mais ne sait pas ce que le service réseau a envoyé.',
          nagi: 'Le message dit venir du service réseau : c’est à lui de confirmer.',
          hoshino: 'Mme Cerisier s’occupe de la vie du campus. Qui peut confirmer un message du service réseau ?',
        },
      },
      indices: [
        'Demande-toi à qui appartient chaque moyen de contact : au campus, ou à l’auteur du message ?',
        'Un moyen de vérification sûr ne vient jamais du message à vérifier.',
        'Ouvre « Plan et annuaire » et cherche le service dont le message porte le nom.',
        'Il faut passer par l’annuaire du campus et contacter Ficelle, au service réseau, poste 12.',
      ],
      suite: 'Ficelle répond : « Nous n’avons rien envoyé. Et nous ne demandons jamais de mot de passe. Merci d’avoir vérifié ! »',
    },
  ],
  // Après l'enquête, l'équipe remplace l'annonce du grand écran. Phrases prévues seulement, avec leur traduction.
  final: {
    titre: 'Remettre la bonne annonce', dit: 'J’ai appelé Mme Cerisier avec l’annuaire : la fête a bien lieu, samedi à 14 h, au jardin. À toi d’écrire la nouvelle annonce. Une bonne annonce dit quoi, quand, où, et qui a vérifié.',
    noms: { titre: 'Le titre', detail: 'Les informations', source: 'La vérification', decor: 'La décoration' },
    blocs: {
      titre: [{ id: 'maintenue', fr: 'La fête du campus a bien lieu !', en: 'The campus festival is on!' }, { id: 'rectificatif', fr: 'Rectificatif : la fête n’est pas annulée', en: 'Correction: the festival is not cancelled.' }, { id: 'rendezvous', fr: 'Bonne nouvelle, rendez-vous samedi !', en: 'Good news, see you on Saturday!' }],
      detail: [{ id: 'simple', fr: 'Samedi à 14 h, au jardin japonais.', en: 'Saturday at 2 pm, in the Japanese garden.' }, { id: 'inscription', fr: 'Samedi à 14 h, au jardin. Les inscriptions sont ouvertes.', en: 'Saturday at 2 pm, in the garden. Registration is open.' }, { id: 'lanternes', fr: 'Samedi à 14 h, au jardin. Apporte ta lanterne !', en: 'Saturday at 2 pm, in the garden. Bring your lantern!' }],
      source: [{ id: 'hoshino', fr: 'vérifié auprès de la vie du campus' }, { id: 'nagi', fr: 'vérifié par le service réseau' }, { id: 'accueil', fr: 'affiché aussi à l’accueil du hall' }],
      decor: [{ id: 'sakura', fr: '🌸' }, { id: 'fete', fr: '🎉' }, { id: 'lampion', fr: '🏮' }, { id: 'manchot', fr: '🐧' }],
    },
  },
  poste: { ouvrir: 'Ouvrir le poste 1', titre: 'Poste 1 déverrouillé', texte: 'Le premier constat s’affiche : le message « URGENT » se fait passer pour le service réseau. Ficelle le met de côté sans l’effacer, car il servira à la suite de l’enquête.' },
  bilan: {
    sait: ['Le service réseau n’a pas envoyé le message « URGENT ».', 'Deux messages viennent d’adresses extérieures au campus.', 'Le changement de salle se contrôle à l’accueil.'],
    ignore: ['Qui a écrit ces messages.', 'S’ils ont un lien avec l’annonce du site.', 'Si quelqu’un a donné un mot de passe.'],
    ensuite: ['Garder les messages, sans ouvrir les liens.', 'Prévenir un adulte ou le service concerné.', 'N’accuser personne : recevoir ou ouvrir un message ne rend pas coupable.'],
    question: 'Pour finir, à l’oral : un camarade avoue qu’il a cliqué. Que lui dis-tu, et qui préviens-tu ?',
  },
};
