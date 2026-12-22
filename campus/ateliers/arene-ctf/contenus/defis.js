// Défis du mini-CTF. Fichier produit par un générateur : les messages sont déjà chiffrés et les flags remplacés par leur empreinte.
// Un flag se vérifie en minuscules, sans accents ni signes : empreinte SHA-256 du mot en minuscules.
export default {
 "junior": [
  {
   "id": "cle-main",
   "type": "saisie",
   "objectif": "crypto",
   "titre": "La clé dans la main",
   "icone": "🔐",
   "difficulte": 1,
   "consigne": "Un César, encore. La clé est le nombre de doigts d’une main.",
   "donnees": {
    "champ": "Le flag",
    "blocs": [ [ "message", "QJ KQFL JXY UNATNSJ" ]
    ]
   },
   "solution": {
    "empreinte": "eaf467c489de624115a84a1d34a210f1ed78703000d288ed5c9a6ab0d47692bb"
   },
   "retours": {
    "juste": "Flag validé !",
    "faux": "Ce n’est pas le flag attendu."
   },
   "indices": [
    "Compte tes doigts : c’est la clé.",
    "Ouvre l’outil « César et ROT13 » dans la boîte à outils.",
    "Il faut déchiffrer, donc reculer.",
    "Clé 5, bouton Déchiffrer : la phrase commence par LE FLAG EST."
   ],
   "suite": "Repérer la clé dans l’énoncé, c’est souvent la première étape."
  },
  {
   "id": "cinq-octets",
   "type": "saisie",
   "objectif": "encodage",
   "titre": "Cinq octets",
   "icone": "💡",
   "difficulte": 1,
   "consigne": "Cinq octets, cinq lettres. Quel animal est-ce ?",
   "donnees": {
    "champ": "Le flag",
    "blocs": [ [ "message", "01010100 01001001 01000111 01010010 01000101" ]
    ]
   },
   "solution": {
    "empreinte": "ca9e65176325575454892bf1d1b69a94610f03769e48d60a6add9361d130beba"
   },
   "retours": {
    "juste": "Flag validé !",
    "faux": "Ce n’est pas le flag attendu."
   },
   "indices": [
    "Chaque groupe de huit chiffres est une lettre.",
    "Calcule le premier nombre : 64 + 16 + 4 = 84.",
    "Dans la table ASCII, 84 est un T.",
    "L’outil « Texte et octets » décode tout le message en une fois."
   ],
   "suite": "À plusieurs, vous pouviez vous partager les lettres."
  },
  {
   "id": "envers",
   "type": "saisie",
   "objectif": "web",
   "titre": "L’envers du décor",
   "icone": "🌐",
   "difficulte": 2,
   "consigne": "Le flag est caché dans le code de cette page. Il n’est pas écrit dans le bon sens.",
   "donnees": {
    "champ": "Le flag",
    "blocs": [ [ "code", "<h1>Le club Nature</h1>\n<p>Sortie en forêt samedi à 10 h.</p>\n<!-- à lire dans un miroir : LIUERUCE -->\n<p>Prends de bonnes chaussures.</p>" ]
    ]
   },
   "solution": {
    "empreinte": "51f6eaf170b3f465d276a1db9f1b53814109b720c19f02738beca4f89da78cab"
   },
   "retours": {
    "juste": "Flag validé !",
    "faux": "Ce n’est pas le flag attendu."
   },
   "indices": [
    "Quelle ligne n’est pas affichée aux visiteurs ?",
    "C’est la ligne entre <!-- et -->.",
    "Un miroir inverse le sens de lecture.",
    "Lis le mot de la troisième ligne de droite à gauche."
   ],
   "suite": "Inverser un texte n’est pas un chiffrement : il n’y a aucune clé."
  },
  {
   "id": "sous-image",
   "type": "calques",
   "objectif": "investigation",
   "titre": "Sous la montagne",
   "icone": "🔍",
   "difficulte": 2,
   "consigne": "Un mot est caché dans ce dessin.",
   "donnees": {
    "champ": "Le flag",
    "cache": "Q0FSUEU="
   },
   "solution": {
    "empreinte": "f1c2961a950bc8cee097baf3f9136d88c0f97806cf5661a393a333ee6853c23b"
   },
   "retours": {
    "juste": "Flag validé !",
    "faux": "Ce n’est pas le flag attendu."
   },
   "indices": [
    "Tu as déjà vu cette astuce dans les coulisses de la page.",
    "Déplace la réglette lentement.",
    "Le mot n’est pas dans les premiers calques.",
    "Va jusqu’au huitième bit, tout à droite."
   ],
   "suite": "Le bit le moins important est la meilleure cachette."
  },
  {
   "id": "bavard",
   "type": "saisie",
   "objectif": "reseau",
   "titre": "L’appareil bavard",
   "icone": "📡",
   "difficulte": 2,
   "consigne": "Un appareil a envoyé beaucoup trop de demandes en une minute. Le flag est son nom.",
   "donnees": {
    "champ": "Le flag",
    "blocs": [ [ "table", [ "Heure", "Appareil", "Demande" ], [ [ "10 h 02 min 04 s", "ERABLE", "accueil" ], [ "10 h 02 min 08 s", "LAMPION", "menu" ], [ "10 h 02 min 12 s", "GALET", "photo" ], [ "10 h 02 min 16 s", "SAPIN", "agenda" ], [ "10 h 02 min 20 s", "LAMPION", "accueil" ], [ "10 h 02 min 24 s", "GALET", "menu" ], [ "10 h 02 min 28 s", "LAMPION", "photo" ], [ "10 h 02 min 32 s", "GALET", "agenda" ], [ "10 h 02 min 36 s", "LAMPION", "accueil" ], [ "10 h 02 min 40 s", "FOUGERE", "menu" ], [ "10 h 02 min 44 s", "LAMPION", "photo" ], [ "10 h 02 min 48 s", "GALET", "agenda" ], [ "10 h 02 min 52 s", "LAMPION", "accueil" ] ] ]
    ]
   },
   "solution": {
    "empreinte": "0b15746043afc2b82baecade9b60979a59ddd4824e0636d7abb82f6ec4e5ed32"
   },
   "retours": {
    "juste": "Flag validé !",
    "faux": "Ce n’est pas le flag attendu."
   },
   "indices": [
    "Compte les lignes de chaque appareil.",
    "Partagez-vous les noms : chacun compte le sien.",
    "Deux noms reviennent plus souvent que les autres. Lequel a six lignes ?",
    "Le nom cherché est aussi une lanterne en papier."
   ],
   "suite": "Compter avant de conclure : un journal se lit avec méthode."
  },
  {
   "id": "digicode",
   "type": "saisie",
   "objectif": "encodage",
   "titre": "Le digicode",
   "icone": "🔢",
   "difficulte": 3,
   "consigne": "La porte affiche 7E, en hexadécimal. Le digicode n’accepte que des nombres ordinaires. Quel nombre faut-il taper ?",
   "donnees": {
    "champ": "Le flag, un nombre",
    "nombre": true
   },
   "solution": {
    "empreinte": "65a699905c02619370bcf9207f5a477c3d67130ca71ec6f750e07fe8d510b084"
   },
   "retours": {
    "juste": "Flag validé !",
    "faux": "Ce n’est pas le flag attendu."
   },
   "indices": [
    "En hexadécimal, le premier chiffre compte les paquets de 16.",
    "E vaut 14.",
    "Calcule 7 paquets de 16, puis ajoute 14.",
    "7 × 16 = 112. Il reste une addition à faire."
   ],
   "suite": "Un même nombre, deux écritures."
  }
 ],
 "confirme": [
  {
   "id": "demi-tour",
   "type": "saisie",
   "objectif": "crypto",
   "titre": "Demi-tour",
   "icone": "🔐",
   "difficulte": 1,
   "consigne": "Deux transformations sans clé ont été appliquées à ce mot. Chacune s’annule quand on la refait une deuxième fois.",
   "donnees": {
    "champ": "Le flag",
    "blocs": [ [ "message", "RAVENQANZ" ]
    ]
   },
   "solution": {
    "empreinte": "e8298542358283d3f0957aefe5a81a246b3adf1abdd00dfb5b7f64bb0ba29296"
   },
   "retours": {
    "juste": "Flag validé !",
    "faux": "Ce n’est pas le flag attendu."
   },
   "indices": [
    "Quel décalage s’annule quand on l’applique deux fois ?",
    "Applique ROT13. Le résultat ne se lit pas encore.",
    "La deuxième transformation est la plus simple du monde.",
    "Après ROT13, lis le mot de droite à gauche."
   ],
   "suite": "L’ordre des deux transformations n’avait ici aucune importance. Sais-tu dire pourquoi ?"
  },
  {
   "id": "poupees",
   "type": "saisie",
   "objectif": "encodage",
   "titre": "Deux emballages",
   "icone": "🪆",
   "difficulte": 2,
   "consigne": "Reconnais le premier emballage, ouvre-le, et recommence.",
   "donnees": {
    "champ": "Le flag",
    "blocs": [ [ "message", "NTAgNDkgNTYgNDUgNTIgNTQ=" ]
    ]
   },
   "solution": {
    "empreinte": "5a9e93f50adc9e231ae448daa4224c41e633620d98db7d39918ec7e299a77d11"
   },
   "retours": {
    "juste": "Flag validé !",
    "faux": "Ce n’est pas le flag attendu."
   },
   "indices": [
    "Majuscules et minuscules mélangées : quel encodage est-ce ?",
    "Commence par Base64.",
    "Le résultat est fait de paires de chiffres et de lettres.",
    "Base64, puis hexadécimal, avec les outils « Base64 » et « Texte et octets »."
   ],
   "suite": "Reconnaître une écriture à son allure fait gagner beaucoup de temps."
  },
  {
   "id": "dans-l-ordre",
   "type": "saisie",
   "objectif": "web",
   "titre": "Dans le bon ordre",
   "icone": "🌐",
   "difficulte": 2,
   "consigne": "Trois morceaux, trois cachettes. Le code dit aussi dans quel ordre les lire.",
   "donnees": {
    "champ": "Le flag",
    "blocs": [ [ "code", "<body data-regle=\"lire dans l'ordre des numéros\">\n  <h1>Le club Ornithologie</h1>\n  <img src=\"nid.png\" data-ordre=\"2\" alt=\"SIG\">\n  <p>Observation dimanche à 7 h.</p>\n  <p data-ordre=\"3\" hidden>NOL</p>\n  <footer data-ordre=\"1\" title=\"ROS\">Contact : bureau de la vie du campus</footer>\n</body>" ]
    ]
   },
   "solution": {
    "empreinte": "2917e9b0101239788c5f4f50470ef31b28d0388e02e390b39b16efabefb69dc8"
   },
   "retours": {
    "juste": "Flag validé !",
    "faux": "Ce n’est pas le flag attendu."
   },
   "indices": [
    "Cherche les attributs que les visiteurs ne voient pas.",
    "Trois balises portent data-ordre.",
    "Les morceaux sont dans alt, hidden et title.",
    "Commence par la balise footer, qui porte le numéro 1."
   ],
   "suite": "data-… sert à ranger des informations utiles au programme de la page."
  },
  {
   "id": "mot-cle",
   "type": "saisie",
   "objectif": "crypto",
   "titre": "Le mot-clé",
   "icone": "🔑",
   "difficulte": 3,
   "consigne": "L’alphabet secret part du mot-clé BAMBOU. Lis le message.",
   "donnees": {
    "champ": "Le flag",
    "blocs": [ [ "message", "IU CIBD URS RBNEFQ" ], [ "texte", "Rappel : on écrit le mot-clé sans répéter de lettre, puis le reste de l’alphabet dans l’ordre." ]
    ]
   },
   "solution": {
    "empreinte": "1b631144072d84c2dcadbf07836adaa894e4f25360273771afba010c1a91d12d"
   },
   "retours": {
    "juste": "Flag validé !",
    "faux": "Ce n’est pas le flag attendu."
   },
   "indices": [
    "Écris l’alphabet clair, et dessous l’alphabet secret.",
    "L’alphabet secret commence par B A M O U, puis C, D, E…",
    "Pour lire, cherche la lettre du message dans l’alphabet secret et remonte à l’alphabet clair.",
    "La phrase commence par LE FLAG EST. Vérifie tes premières lettres avec elle."
   ],
   "suite": "Un début de phrase connu est une aide précieuse : on l’appelle un mot probable."
  },
  {
   "id": "visiteur",
   "type": "saisie",
   "objectif": "reseau",
   "titre": "Le visiteur du soir",
   "icone": "📡",
   "difficulte": 3,
   "consigne": "Les appareils du campus ont une adresse en 192.168.… Un visiteur extérieur a laissé un message avec les pages qu’il a demandées.",
   "donnees": {
    "champ": "Le flag",
    "blocs": [ [ "table", [ "Heure", "Adresse", "Page demandée" ], [ [ "18:01", "192.168.1.12", "/menu" ], [ "18:02", "203.0.113.7", "/galerie" ], [ "18:02", "192.168.1.30", "/agenda" ], [ "18:03", "203.0.113.7", "/lune" ], [ "18:05", "192.168.1.12", "/photos" ], [ "18:06", "203.0.113.7", "/accueil" ], [ "18:07", "192.168.1.44", "/clubs" ], [ "18:08", "203.0.113.7", "/carte" ], [ "18:09", "203.0.113.7", "/ecole" ], [ "18:11", "192.168.1.30", "/menu" ] ] ]
    ]
   },
   "solution": {
    "empreinte": "baeab1651af3e1481c2cddeb4babbcd2fa7a77b8c5643a85ecf3daaaacce0c37"
   },
   "retours": {
    "juste": "Flag validé !",
    "faux": "Ce n’est pas le flag attendu."
   },
   "indices": [
    "Garde seulement les lignes dont l’adresse ne vient pas du campus.",
    "Il reste cinq pages, dans l’ordre des heures.",
    "Pense au poème du jardin.",
    "Prends la première lettre de chaque page demandée par 203.0.113.7."
   ],
   "suite": "Filtrer, trier, puis lire : la base de l’analyse d’un journal."
  },
  {
   "id": "sans-nom",
   "type": "saisie",
   "objectif": "investigation",
   "titre": "Le fichier sans nom",
   "icone": "🔍",
   "difficulte": 2,
   "consigne": "Un fichier a perdu son nom. Voici ses huit premiers octets. Le flag est formé de son type en trois lettres, suivi du dernier chiffre.",
   "donnees": {
    "champ": "Le flag",
    "blocs": [ [ "message", "25 50 44 46 2D 31 2E 37" ]
    ]
   },
   "solution": {
    "empreinte": "e9cbd61050df59c8f0d9dcfd223a90b08a85f791d4f7e8584d58925f2c28d5dd"
   },
   "retours": {
    "juste": "Flag validé !",
    "faux": "Ce n’est pas le flag attendu."
   },
   "indices": [
    "Convertis les octets en texte.",
    "25 est le signe %. 50 est P.",
    "Tu obtiens le type du fichier, puis un numéro de version.",
    "Trois lettres, puis le dernier chiffre du numéro de version, sans espace."
   ],
   "suite": "La version du format est écrite dans le fichier lui-même."
  }
 ],
 "expert": [
  {
   "id": "cle-perdue",
   "type": "saisie",
   "objectif": "crypto",
   "titre": "La clé perdue",
   "icone": "🔐",
   "difficulte": 3,
   "consigne": "C’est un chiffre de Vigenère, et la clé a trois lettres. Personne ne la retrouve. Mais le message commence sûrement par LE FLAG EST. Les espaces ne font pas avancer la clé.",
   "donnees": {
    "champ": "Le flag",
    "blocs": [ [ "message", "KI SKET DWG ZQRSLLRXR" ]
    ]
   },
   "solution": {
    "empreinte": "bc963bb19253ec1c10acdbaba8217396d0c12e2b0416eff394bb4ab7237d494d"
   },
   "retours": {
    "juste": "Flag validé !",
    "faux": "Ce n’est pas le flag attendu."
   },
   "indices": [
    "Tu connais le début du message clair ET le début du message chiffré.",
    "Pour chaque lettre, clé = (chiffré − clair) modulo 26.",
    "Trois lettres suffisent : L, E et F. Vérifie avec les trois suivantes.",
    "La clé est un mot calme de trois lettres, qui commence par Z."
   ],
   "suite": "Connaître un bout du message clair suffit à casser Vigenère."
  },
  {
   "id": "ou-exclusif",
   "type": "saisie",
   "objectif": "crypto",
   "titre": "Ou exclusif",
   "icone": "✖️",
   "difficulte": 3,
   "consigne": "Chaque octet du message a été combiné par XOR avec le même octet secret, entre 0 et 255.",
   "donnees": {
    "champ": "Le flag",
    "blocs": [ [ "message", "6C 66 6B 6D 0A 6F 79 7E 0A 7E 65 7A 6B 70 6F" ], [ "code", "octets = [int(x, 16) for x in \"6C 66 6B 6D 0A 6F 79 7E 0A 7E 65 7A 6B 70 6F\".split()]\n\ndef estLisible(texte):\n    # À compléter : que des majuscules et des espaces ?\n    ...\n\n# À compléter : essayer les 256 clés. En Python, XOR s'écrit ^\n", "Programme à compléter" ]
    ]
   },
   "solution": {
    "empreinte": "46be109d81ea8fc2721b631e6760fa2110c979403b7a2da380398676af16bf01"
   },
   "retours": {
    "juste": "Flag validé !",
    "faux": "Ce n’est pas le flag attendu."
   },
   "indices": [
    "256 clés possibles : la force brute est immédiate.",
    "texte = \"\".join(chr(o ^ cle) for o in octets)",
    "estLisible peut renvoyer all(c == \" \" or \"A\" <= c <= \"Z\" for c in texte).",
    "Un seul texte est lisible, et il commence par FLAG EST."
   ],
   "suite": "XOR s’annule quand on l’applique deux fois avec la même clé, comme ROT13."
  },
  {
   "id": "script",
   "type": "saisie",
   "objectif": "web",
   "titre": "Le script bavard",
   "icone": "🌐",
   "difficulte": 2,
   "consigne": "Cette page compare ta réponse à un mot calculé dans le navigateur.",
   "donnees": {
    "champ": "Le flag",
    "blocs": [ [ "code", "<script>\nconst n = [73, 86, 92, 90, 90, 86, 83, 76];\nconst attendu = n.map((x) => String.fromCharCode(x - 7)).join(\"\");\nif (prompt(\"Mot ?\") === attendu) alert(\"Bravo\");\n</script>", "Code de la page (texte seulement)" ]
    ]
   },
   "solution": {
    "empreinte": "c9e249076b83a1040a351fe9cf42c9bdc60d24eac7568500737f26890420ec70"
   },
   "retours": {
    "juste": "Flag validé !",
    "faux": "Ce n’est pas le flag attendu."
   },
   "indices": [
    "Lis le script : que fait-il de chaque nombre ?",
    "Il enlève 7, puis transforme le nombre en caractère.",
    "Le premier nombre moins 7 donne 66, c’est-à-dire B.",
    "En Python : \"\".join(chr(x - 7) for x in n)"
   ],
   "suite": "Un calcul fait dans le navigateur peut toujours être refait par le visiteur."
  },
  {
   "id": "a-rebours",
   "type": "saisie",
   "objectif": "investigation",
   "titre": "À rebours",
   "icone": "🧬",
   "difficulte": 3,
   "consigne": "Un mot de six lettres est caché dans les bits de poids faible de ces 48 pixels. Le message a été écrit en partant de la fin.",
   "donnees": {
    "champ": "Le flag",
    "blocs": [ [ "code", "pixels = [129, 138, 123, 132, 142, 126, 137, 120, 130, 140, 125, 135,\n          144, 128, 139, 122, 133, 142, 126, 136, 120, 130, 141, 124,\n          135, 145, 129, 138, 122, 132, 143, 126, 137, 120, 130, 141,\n          124, 134, 145, 128, 139, 123, 132, 142, 126, 136, 121, 130]", "Les pixels" ]
    ]
   },
   "solution": {
    "empreinte": "f863aca42e0a2cbaeb231e453f51ea781082e5543f501fa0afb88ceb2cfc0aab"
   },
   "retours": {
    "juste": "Flag validé !",
    "faux": "Ce n’est pas le flag attendu."
   },
   "indices": [
    "Récupère d’abord le dernier bit de chaque nombre.",
    "Si tu lis directement, tu n’obtiens pas de lettres. Relis la dernière phrase de l’énoncé.",
    "Inverse la suite complète des 48 bits, puis lis par paquets de 8.",
    "bits = \"\".join(str(p % 2) for p in pixels)[::-1]"
   ],
   "suite": "Quand la méthode semble bonne mais que rien ne se lit, change le sens de lecture."
  },
  {
   "id": "mot-et-nombre",
   "type": "saisie",
   "objectif": "crypto",
   "titre": "Un mot et deux chiffres",
   "icone": "🧾",
   "difficulte": 3,
   "consigne": "Le flag est un mot de la liste, suivi de deux chiffres (de 00 à 99). Voici son empreinte SHA-256.",
   "donnees": {
    "champ": "Le flag",
    "blocs": [ [ "message", "6879ff2c3f0f44bd0df81db2b72a03019b57d493db10709afc26083af6166be3" ], [ "code", "import hashlib\n\nmots = [\"BAMBOU\",\"CASCADE\",\"EVENTAIL\",\"LANTERNE\",\"PAPILLON\",\"TAMBOUR\"]\ncible = \"6879ff2c3f0f44bd0df81db2b72a03019b57d493db10709afc26083af6166be3\"\n", "Pour commencer" ]
    ]
   },
   "solution": {
    "empreinte": "f0c23442026c69b88b255bd9b60ffbb5f6411cae7e5c3e796562be3b20f6895e"
   },
   "retours": {
    "juste": "Flag validé !",
    "faux": "Ce n’est pas le flag attendu."
   },
   "indices": [
    "Combien de possibilités y a-t-il en tout ? C’est très peu.",
    "Deux boucles imbriquées : une sur les mots, une sur range(100).",
    "Pour avoir toujours deux chiffres : f\"{mot}{n:02d}\"",
    "Compare hashlib.sha256(essai.encode()).hexdigest() avec cible."
   ],
   "suite": "Ajouter deux chiffres multiplie le travail par 100 seulement."
  },
  {
   "id": "acharnement",
   "type": "saisie",
   "objectif": "reseau",
   "titre": "Trop d’essais",
   "icone": "📡",
   "difficulte": 3,
   "consigne": "Voici un journal de connexions fictif. Un seul compte a une réussite juste après au moins cinq échecs de suite, sans compter les autres comptes. Le flag est son nom.",
   "donnees": {
    "champ": "Le flag",
    "blocs": [ [ "code", "08:00:16;JASMIN;echec\n08:00:33;TULIPE;ok\n08:00:45;NENUPHAR;echec\n08:01:11;TULIPE;ok\n08:01:36;TULIPE;echec\n08:01:51;ORCHIDEE;echec\n08:02:12;TULIPE;ok\n08:02:20;TULIPE;echec\n08:02:45;TULIPE;echec\n08:03:07;TULIPE;ok\n08:03:31;TULIPE;ok\n08:03:43;ORCHIDEE;echec\n08:03:59;TULIPE;ok\n08:04:12;NENUPHAR;echec\n08:04:23;ORCHIDEE;echec\n08:04:42;JASMIN;echec\n08:05:01;ORCHIDEE;echec\n08:05:15;JASMIN;ok\n08:05:41;ORCHIDEE;echec\n08:05:50;NENUPHAR;echec\n08:06:03;JASMIN;echec\n08:06:20;JASMIN;echec\n08:06:46;JASMIN;ok\n08:06:59;JASMIN;echec\n08:07:14;NENUPHAR;echec\n08:07:31;NENUPHAR;echec\n08:07:45;NENUPHAR;ok\n08:07:58;ORCHIDEE;echec\n08:08:19;NENUPHAR;echec\n08:08:39;NENUPHAR;echec", "journal.csv (heure ; compte ; résultat)" ]
    ]
   },
   "solution": {
    "empreinte": "69ce10dbc859c4b824fd96eaba667d4d89e04d77f446fb91980825ce10b2c275"
   },
   "retours": {
    "juste": "Flag validé !",
    "faux": "Ce n’est pas le flag attendu."
   },
   "indices": [
    "À l’œil nu, c’est long : les comptes sont mélangés. Pense à un programme.",
    "Garde un compteur d’échecs par compte, dans un dictionnaire.",
    "À chaque réussite, regarde le compteur du compte, puis remets-le à zéro.",
    "Découpe chaque ligne avec ligne.split(\";\") et affiche le compte si son compteur vaut au moins 5."
   ],
   "suite": "C’est ainsi qu’on repère un essai répété de mots de passe. La bonne réaction : prévenir, et changer le mot de passe."
  }
 ]
};
