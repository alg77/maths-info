// Catalogue des activités du campus. Une activité ajoutée ici apparaît dans le tableau du hall, le journal
// et l'interface professeur (missions). nature : 'apprentissage' ou 'loisir'.
// lieu : point de destination de noyau/navigation.js ; page : ouverture directe, sans passer par la 3D.
import config from '../config.js';
export const ACTIVITES = [
  { id: 'mission-noel', titre: 'Sakura Escape, Mission Noël', icone: '🎄', nature: 'apprentissage', domaine: 'Maths et NSI', page: 'escape/', lieu: 'hall', evenement: 'noel', reussite: 'finale réussie' },
  { id: 'hoshi-matsuri', titre: 'Hoshi Matsuri', icone: '🏮', nature: 'apprentissage', domaine: 'Géométrie', page: 'ateliers/matsuri/?module=hoshi', lieu: 'matsuri', competence: 'Construire les médianes et le centre de gravité d’un triangle', reussite: 'centre de gravité construit sans la correction' },
  { id: 'pixel-matsuri', titre: 'Pixel Matsuri', icone: '👾', nature: 'apprentissage', domaine: 'Proportionnalité', page: 'ateliers/matsuri/?module=pixel', lieu: 'matsuri', competence: 'Agrandir une figure et calculer des aires', reussite: 'cinq calculs justes et fiches préparées' },
  { id:'imagine-create', titre:'Imagine Create', icone:'🌸', nature:'loisir', domaine:'Studios créatifs', lieu:'matsuri', page:'ateliers/create/', competence:'Créer et fabriquer en géométrie', reussite:'préparer une création dans le musée privé' },
  { id: 'cartes-coeurs', titre: 'Cartes du Festival des cœurs', icone: '💗', nature: 'apprentissage', domaine: 'Symétrie', page: 'ateliers/cartes-coeurs/', lieu: 'hall', evenement: 'coeurs', competence: 'Compléter une figure par symétrie axiale', reussite: 'les défis de symétrie et d’aire réussis' },
  { id: 'sql', titre: 'Laboratoire SQL', icone: '🗄️', nature: 'apprentissage', domaine: 'NSI', page: 'sql.html', lieu: 'nsi', niveaux: ['Tle'], competence: 'Écrire des requêtes d’interrogation', reussite: '10 exercices réussis', domaines: ['programmation'] },
  { id: 'poo', titre: 'Laboratoire POO', icone: '🧩', nature: 'apprentissage', domaine: 'NSI', page: 'poo.html', lieu: 'nsi', niveaux: ['Tle'], competence: 'Écrire des classes et des méthodes', reussite: '10 exercices réussis', domaines: ['programmation'] },
  ...(config.laboAlgo ? [{ id: 'labo-algo', titre: 'Labo des algorithmes', icone: '🤖', nature: 'apprentissage', domaine: 'Préparer Algoréa', page: 'ateliers/labo-algo/', lieu: 'fablab', competence: 'Programmer un robot avec des boucles, des conditions, des variables et des fonctions', reussite: 'une première ceinture obtenue', maitrise: 'ceinture orange ou verte obtenue', domaines: ['algorithmique', 'programmation', 'logique'] }] : []),
  ...(config.cyberLab ? [
    { id: 'parcours-cyber', titre: 'Cyber Lab, Parcours express', icone: '🗺️', nature: 'apprentissage', domaine: 'Préparer les concours de cybersécurité', page: 'ateliers/parcours-cyber/', lieu: 'reseau', reussite: 'les quatre modules terminés, au niveau de ton choix' },
    { id: 'salle-reseau', titre: 'Cyber Lab, Alerte au Campus', icone: '📧', nature: 'apprentissage', domaine: 'Cybersécurité', page: 'ateliers/salle-reseau/', lieu: 'reseau', competence: 'Repérer des indices dans un message et vérifier auprès d’un contact connu', reussite: 'poste 1 déverrouillé avec le code de l’enquête', domaines: ['investigation'] },
    { id: 'cabinet-crypto', titre: 'Cyber Lab, Cabinet de cryptographie', icone: '🔐', nature: 'apprentissage', domaine: 'Cryptographie', page: 'ateliers/cabinet-crypto/', lieu: 'reseau', competence: 'Chiffrer, déchiffrer et casser un message secret', reussite: 'une mission terminée', maitrise: '« Le carnet codé » réussi en Agent confirmé ou expert', domaines: ['cryptographie', 'logique'] },
    { id: 'labo-encodages', titre: 'Cyber Lab, Labo des encodages', icone: '💡', nature: 'apprentissage', domaine: 'Codage des données', page: 'ateliers/labo-encodages/', lieu: 'reseau', competence: 'Lire des octets, reconnaître un encodage et le décoder', reussite: 'une mission terminée', maitrise: '« Le langage des machines » réussi en Agent confirmé ou expert', domaines: ['encodages'] },
    { id: 'centre-securite', titre: 'Cyber Lab, Centre de sécurité', icone: '🚨', nature: 'apprentissage', domaine: 'Enquête et réponse', page: 'ateliers/centre-securite/', lieu: 'reseau', niveaux: ['2de', '1re', 'Tle'], competence: 'Croiser des sources, prioriser des actions et rendre compte sans accuser', reussite: 'une des deux missions terminée', maitrise: 'site remis en service et incident clos', domaines: ['investigation', 'reseaux'] },
    { id: 'labo-investigation', titre: 'Cyber Lab, Labo d’investigation', icone: '🔍', nature: 'apprentissage', domaine: 'Enquête numérique', page: 'ateliers/labo-investigation/', lieu: 'reseau', competence: 'Vérifier une image et lire ce qu’une page ou un fichier ne montre pas', reussite: 'une mission terminée', maitrise: '« Les coulisses de la page » réussi en Agent confirmé ou expert', domaines: ['investigation', 'web'] },
    { id: 'voyage-paquet', titre: 'Cyber Lab, Le voyage du paquet', icone: '📮', nature: 'apprentissage', domaine: 'Réseaux', page: 'ateliers/voyage-paquet/', lieu: 'reseau', niveaux: ['3e', '2de', '1re', 'Tle'], competence: 'Lire une adresse IP, expliquer le DNS et trouver une route', reussite: 'affiche livrée après les quatre étapes', domaines: ['reseaux'] },
    { id: 'arene-ctf', titre: 'Cyber Lab, Le grand CTF', icone: '🚩', nature: 'apprentissage', domaine: 'Défis en équipe', page: 'ateliers/arene-ctf/', lieu: 'reseau', competence: 'Résoudre en équipe des défis de cybersécurité', reussite: 'quatre flags trouvés', maitrise: 'quatre flags en Agent confirmé ou expert', domaines: ['logique', 'cryptographie', 'encodages', 'projet'] },
  ] : []),
  { id: 'echecs', titre: 'École d’échecs', icone: '♞', nature: 'loisir', domaine: 'Logique', page: 'ateliers/echecs/', lieu: 'jeux', competence: 'Appliquer les règles des échecs et trouver un mat en un coup', reussite: 'les sept leçons terminées', maitrise: 'épreuve finale sans erreur',
    details: [['reperage', 'Repérage'], ['deplacements', 'Déplacements'], ['prises', 'Prises'], ['echec', 'Échec'], ['mat', 'Échec et mat'], ['regles', 'Règles particulières'], ['mat-en-un', 'Mats en un coup'], ['epreuve', 'Épreuve finale']] },
  { id: 'hiragana', titre: 'Atelier des hiragana', icone: 'あ', nature: 'loisir', domaine: 'Japonais', page: 'ateliers/hiragana/', lieu: 'cafe', competence: 'Lire les 46 hiragana de base', reussite: '25 hiragana reconnus', maitrise: 'les 46 hiragana retenus après révisions espacées' },
];
export const activite = (id) => ACTIVITES.find((a) => a.id === id) || null;
export const convient = (a, niveau) => !a.niveaux || !niveau || a.niveaux.includes(niveau);

/** Référentiel transversal. Identifiants stables : à ne pas renommer. Rien n'est enregistré : tout se déduit des activités, donc les anciens passeports conviennent. */
export const REFERENTIEL = 1;
export const DOMAINES = [
  { id: 'logique', titre: 'Logique', icone: '🧩', detail: 'raisonner et résoudre un problème' }, { id: 'algorithmique', titre: 'Algorithmique', icone: '🤖', detail: 'instructions, boucles, conditions, optimisation' }, { id: 'programmation', titre: 'Programmation', icone: '🐍', detail: 'variables, fonctions, structures de données' },
  { id: 'cryptographie', titre: 'Cryptographie', icone: '🔐', detail: 'César, substitutions, Vigenère' }, { id: 'encodages', titre: 'Encodages', icone: '💡', detail: 'binaire, hexadécimal, ASCII, Base64' }, { id: 'investigation', titre: 'Investigation', icone: '🔍', detail: 'métadonnées, images cachées, fichiers' },
  { id: 'web', titre: 'Web', icone: '🌐', detail: 'HTML, CSS, JavaScript, code source' }, { id: 'reseaux', titre: 'Réseaux', icone: '📡', detail: 'communications, protocoles, sécurité' }, { id: 'creation', titre: 'Création numérique', icone: '🎮', detail: 'jeux et productions interactives' }, { id: 'projet', titre: 'Travail en équipe', icone: '🤝', detail: 'collaborer, s’organiser, tester' },
];
/** Palier d'un domaine : le meilleur obtenu dans une activité qui le travaille. */
export const palierDomaine = (id, journal) => Math.max(0, ...ACTIVITES.filter((a) => a.domaines?.includes(id)).map((a) => journal[a.id]?.palier || 0));

export const PALIERS = ['', 'Participation', 'Réussite', 'Maîtrise'];
export const FESTIVALS = [
  { id: 'noel', titre: 'Noël', icone: '🎄', quand: 'décembre', origine: 'fête célébrée dans de nombreux pays' },
  { id: 'nouvel-an', titre: 'Nouvel An japonais (shōgatsu)', icone: '🎍', quand: '1er au 7 janvier', origine: 'tradition japonaise' },
  { id: 'coeurs', titre: 'Festival des cœurs', icone: '💗', quand: 'février', origine: 'festival inventé pour le campus' },
  { id: 'hanami', titre: 'Hanami', icone: '🌸', quand: 'fin mars et avril', origine: 'tradition japonaise : admirer les cerisiers en fleurs' },
  { id: 'matsuri', titre: 'Hoshi et Pixel Matsuri', icone: '🏮', quand: 'sur annonce', origine: 'festivals inventés pour le campus' },
  { id: 'fin-annee', titre: 'Festival de fin d’année', icone: '🎆', quand: 'juin', origine: 'festival inventé pour le campus' },
];
