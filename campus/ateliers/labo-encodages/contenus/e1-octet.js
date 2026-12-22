// Labo des encodages — les huit lampes : binaire, octet, code ASCII, accents.
export default {
  id: 'encodages-octet', version: '1.0.0', statut: 'pret', niveau: 1, titre: 'Les huit lampes', sousTitre: 'Mission', guide: 'kori',
  niveaux: ['4e', '3e', '2de', '1re', 'Tle'], prerequis: [], duree: [15, 20], difficulte: 2,
  objectifs: [
    { id: 'ecrire-binaire', libelle: 'Écrire un nombre en binaire sur huit bits' }, { id: 'lire-binaire', libelle: 'Lire un nombre écrit en binaire' },
    { id: 'coder-lettres', libelle: 'Passer d’un octet à une lettre avec un tableau' }, { id: 'comprendre-accents', libelle: 'Expliquer un problème d’affichage des accents' },
  ],
  competences: ['Utiliser les puissances de 2', 'Relier un nombre et un caractère', 'Distinguer une donnée et son affichage'],
  modes: ['entrainement', 'mission'], tentatives: { aideApres: 2 }, validation: 'auto',
  recompense: { palier: 2, tampon: { titre: 'Encodages', jp: '符号', icone: '💡' } },
  intro: { dit: 'Un ordinateur ne connaît que deux états : allumé ou éteint, 1 ou 0. Avec huit lampes, on obtient un octet. Tu vas voir, ça suffit pour écrire des nombres et des lettres !' },
  roles: [{ id: 'lampes', icone: '💡', nom: 'Lampes' }, { id: 'calcul', icone: '🧮', nom: 'Calcul' }, { id: 'decision', icone: '⚖️', nom: 'Vérification' }],
  aide: { type: 'ascii', titre: '💡 Mémo et tableau des lettres', lignes: [['Valeur des lampes', '128, 64, 32, 16, 8, 4, 2, 1 : chaque lampe vaut le double de sa voisine de droite.'], ['Lire un octet', 'On additionne les valeurs des lampes allumées.']] },
  etapes: [
    {
      id: 'allumer', type: 'octet', objectif: 'ecrire-binaire', fragment: '1', titre: 'Allumer les lampes', consigne: 'Allume les bonnes lampes pour former chaque nombre.',
      roles: { lampes: 'allume et éteint', calcul: 'choisit les valeurs à additionner', decision: 'contrôle le total' },
      donnees: { cibles: [{ id: 'n13', nombre: 13, total: true }, { id: 'n42', nombre: 42, total: false }] }, solution: { n13: '00001101', n42: '00101010' }, retours: { n13: '13 = 8 + 4 + 1, donc 00001101.', n42: '42 = 32 + 8 + 2, donc 00101010.' },
      indices: ['Commence par la plus grande lampe qui ne dépasse pas le nombre.', 'Pour 13 : la lampe 16 est trop grande. Allume 8, et cherche ce qui reste.', 'Pour 42 : 32 d’abord. Il reste 10, c’est-à-dire 8 + 2.', '13 = 8 + 4 + 1 et 42 = 32 + 8 + 2.'],
      suite: 'Il n’y a qu’une façon d’écrire chaque nombre de 0 à 255 avec huit lampes.',
    },
    {
      id: 'lire', type: 'texte', objectif: 'lire-binaire', fragment: '0', titre: 'Lire un octet', consigne: 'Quel nombre ces lampes affichent-elles ?',
      roles: { lampes: 'nomme les lampes allumées', calcul: 'additionne leurs valeurs', decision: 'écrit le résultat' },
      donnees: { octets: ['01001011'], nombre: true, champ: 'Le nombre' }, solution: { texte: '75' }, retours: { juste: '64 + 8 + 2 + 1 = 75.', faux: 'Additionne seulement les lampes allumées.' },
      indices: ['Un 1 est une lampe allumée, un 0 une lampe éteinte.', 'Écris 128, 64, 32, 16, 8, 4, 2, 1 au-dessus des chiffres.', 'Les lampes 64 et 8 sont allumées. Il en reste deux, à droite.', '64 + 8 + 2 + 1 = 75.'],
      suite: 'Et 75, dans le tableau des lettres, c’est le K… comme Koala !',
    },
    {
      id: 'mot', type: 'texte', objectif: 'coder-lettres', fragment: '1', titre: 'Décoder un mot', consigne: 'Quatre octets, quatre lettres. Trouve chaque nombre, puis cherche la lettre dans le tableau.',
      roles: { lampes: 'lit les 0 et les 1', calcul: 'trouve les quatre nombres', decision: 'cherche les lettres dans le tableau' },
      donnees: { octets: ['01000011', '01001000', '01000001', '01010100'], champ: 'Le mot' }, solution: { texte: 'chat' }, retours: { juste: '67, 72, 65, 84 : C, H, A, T.', faux: 'Vérifie chaque octet dans le tableau des lettres.' },
      indices: ['Ouvre le mémo : le tableau donne un nombre pour chaque lettre.', 'Toutes les majuscules commencent par 010. Les cinq derniers chiffres donnent le rang de la lettre.', 'Premier octet : 64 + 2 + 1 = 67, la lettre C.', '67, 72, 65, 84 : le mot est CHAT.'],
      suite: 'Ce tableau s’appelle ASCII. Il a été conçu aux États-Unis dans les années 1960, sans lettres accentuées.',
    },
    {
      id: 'accents', type: 'choisir', objectif: 'comprendre-accents', fragment: '0', titre: 'Le mystère de l’accent', consigne: 'Sur une affiche du campus, le mot « fête » apparaît comme « fÃªte ». Aide Frissou à comprendre.',
      roles: { lampes: 'relit l’affiche', calcul: 'compte les octets', decision: 'choisit une explication' },
      donnees: { questions: [
        { id: 'cause', texte: 'Que s’est-il passé ?', choix: [['faute', 'Quelqu’un a fait une faute de frappe'], ['tableau', 'Le texte a été lu avec un autre tableau de caractères'], ['virus', 'Un virus a abîmé le fichier'], ['police', 'L’ordinateur n’a pas la bonne police d’écriture']] },
        { id: 'octets', texte: 'Deux signes apparaissent à la place du « ê ». Qu’en déduis-tu ?', choix: [['un', 'Le « ê » a été enregistré sur un octet'], ['deux', 'Le « ê » a été enregistré sur deux octets'], ['zero', 'Le « ê » n’a pas été enregistré']] },
      ] },
      solution: { cause: 'tableau', octets: 'deux' },
      retours: {
        cause: { faute: 'Personne ne tape « Ãª » par hasard, et cela arrive à tous les accents du texte.', tableau: 'Le fichier est intact : il a été enregistré avec un tableau et lu avec un autre.', virus: 'Le fichier n’est pas abîmé : avec le bon réglage, le « ê » revient.', police: 'Une police absente change la forme des lettres ou affiche un carré, pas deux autres lettres.' },
        octets: { un: 'Un seul octet aurait donné un seul signe.', deux: 'En UTF-8, « ê » occupe deux octets. Lus séparément, ils donnent deux signes.', zero: 'S’il n’était pas enregistré, rien n’apparaîtrait à sa place.' },
      },
      indices: ['Les autres lettres du mot sont justes. Seul l’accent pose problème.', 'Le tableau ASCII n’a pas d’accents. D’autres tableaux ont été inventés ensuite.', 'Compte les signes qui remplacent le « ê », puis pense à un octet pour chacun.', 'Le texte a été lu avec un autre tableau, et le « ê » avait été enregistré sur deux octets.'],
      suite: 'Aujourd’hui, presque tous les sites utilisent UTF-8, qui sait écrire les accents, les kanjis et même les émojis.',
    },
  ],
  poste: { ouvrir: 'Allumer le labo', titre: 'Labo allumé', texte: 'Les huit lampes brillent ! Tu sais lire et écrire un octet, et tu comprends comment une lettre devient un nombre.' },
  bilan: {
    sait: ['Un octet, c’est huit bits, donc des nombres de 0 à 255.', 'Une lettre est enregistrée comme un nombre.', 'Un même octet change de sens selon le tableau utilisé.'],
    ignore: ['Combien d’octets faut-il pour un émoji ?', 'Comment enregistre-t-on une image avec des nombres ?'], ensuite: ['Écris ton initiale avec huit lampes.', 'Cherche ce que donnent huit lampes allumées.'],
    titres: ['Ce que tu sais', 'Les questions ouvertes', 'À toi de jouer'], question: 'Pour finir, à l’oral : écrire « A » en binaire, est-ce le rendre secret ?',
  },
};
