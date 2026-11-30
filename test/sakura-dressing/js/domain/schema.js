// Référentiels métier : catégories, statuts, couleurs, saisons…
// Module pur (aucune dépendance au DOM) : testable sous Node.

export const SCHEMA_VERSION = 1; // version du format des enregistrements

export const CATEGORIES = [
  { key: 'pulls', label: 'Pulls', layer: 'maille' },
  { key: 'gilets', label: 'Gilets', layer: 'maille' },
  { key: 'blouses', label: 'Blouses', layer: 'haut' },
  { key: 'chemises', label: 'Chemises', layer: 'haut' },
  { key: 'sous-pulls', label: 'Sous-pulls thermiques', layer: 'base' },
  { key: 'tee-shirts', label: 'Tee-shirts', layer: 'haut' },
  { key: 'jupes', label: 'Jupes', layer: 'bas' },
  { key: 'pantalons', label: 'Pantalons', layer: 'bas' },
  { key: 'jeans', label: 'Jeans', layer: 'bas' },
  { key: 'robes', label: 'Robes', layer: 'robe' },
  { key: 'robes-chasubles', label: 'Robes chasubles', layer: 'robe' },
  { key: 'vestes', label: 'Vestes', layer: 'manteau' },
  { key: 'manteaux', label: 'Manteaux', layer: 'manteau' },
  { key: 'chaussures', label: 'Chaussures', layer: 'chaussures' },
  { key: 'bottes', label: 'Bottes', layer: 'chaussures' },
  { key: 'collants', label: 'Collants', layer: 'collants' },
  { key: 'chaussettes', label: 'Chaussettes', layer: 'chaussettes' },
  { key: 'echarpes', label: 'Écharpes', layer: 'echarpe' },
  { key: 'sacs', label: 'Sacs', layer: 'sac' },
  { key: 'bijoux', label: 'Bijoux', layer: 'accessoire' },
  { key: 'accessoires', label: 'Accessoires', layer: 'accessoire' },
];

export const STATUSES = [
  { key: 'disponible', label: 'Disponible', available: true },
  { key: 'lavage', label: 'Au lavage', available: false },
  { key: 'reparer', label: 'À réparer', available: false },
  { key: 'prete', label: 'Prêté', available: false },
  { key: 'vendu', label: 'Vendu', available: false, gone: true },
  { key: 'retourne', label: 'Retourné', available: false, gone: true },
  { key: 'archive', label: 'Archivé', available: false, gone: true },
];

export const CONDITIONS = [
  { key: 'neuf', label: 'Neuf' },
  { key: 'tres-bon', label: 'Très bon état' },
  { key: 'bon', label: 'Bon état' },
  { key: 'use', label: 'Usé' },
  { key: 'abime', label: 'Abîmé' },
];

export const SEASONS = [
  { key: 'printemps', label: 'Printemps' },
  { key: 'ete', label: 'Été' },
  { key: 'automne', label: 'Automne' },
  { key: 'hiver', label: 'Hiver' },
];

// Niveaux 1–5 ; null = non renseigné (jamais de valeur par défaut inventée).
export const LEVELS = [
  { key: 'warmth', label: 'Chaleur' },
  { key: 'breathability', label: 'Respirabilité' },
  { key: 'comfort', label: 'Confort' },
  { key: 'formality', label: 'Formalité' },
];

export const PHOTO_KINDS = [
  { key: 'seule', label: 'Seule (pour le mannequin)' },
  { key: 'officielle', label: 'Photo officielle' },
  { key: 'perso', label: 'Ma photo' },
  { key: 'portee', label: 'Portée' },
  { key: 'detail', label: 'Détail' },
];

// Photos d'un look (OOTD) : plusieurs vues d'une même tenue = un seul port.
export const LOOK_PHOTO_KINDS = [
  { key: 'ensemble', label: "Vue d'ensemble" },
  { key: 'avec-manteau', label: 'Avec manteau' },
  { key: 'sans-manteau', label: 'Sans manteau' },
  { key: 'echarpe', label: 'Avec écharpe' },
  { key: 'detail-maille', label: 'Détail maille' },
  { key: 'detail-boutons', label: 'Détail boutons / broderies' },
  { key: 'autre', label: 'Autre' },
];

export const COMFORT = [
  { key: -2, label: 'Trop froid' },
  { key: -1, label: 'Légèrement froid' },
  { key: 0, label: 'Idéal' },
  { key: 1, label: 'Légèrement chaud' },
  { key: 2, label: 'Trop chaud' },
];

// Couches d'une tenue, de la plus proche du corps à la plus extérieure.
export const LAYERS = [
  { key: 'base', label: 'Sous-vêtement thermique' },
  { key: 'haut', label: 'Blouse ou chemise' },
  { key: 'maille', label: 'Pull ou gilet' },
  { key: 'bas', label: 'Jupe ou pantalon' },
  { key: 'robe', label: 'Robe' },
  { key: 'collants', label: 'Collants' },
  { key: 'chaussettes', label: 'Chaussettes' },
  { key: 'chaussures', label: 'Chaussures' },
  { key: 'manteau', label: 'Manteau' },
  { key: 'echarpe', label: 'Écharpe' },
  { key: 'sac', label: 'Sac' },
  { key: 'accessoire', label: 'Accessoires' },
];

// Mot utilisé dans les noms de fichiers (marque_type_modèle_couleur).
export const CATEGORY_WORD = {
  pulls: 'pull', gilets: 'gilet', blouses: 'blouse', chemises: 'chemise', 'sous-pulls': 'sous-pull',
  'tee-shirts': 'tee-shirt', jupes: 'jupe', pantalons: 'pantalon', jeans: 'jean', robes: 'robe',
  'robes-chasubles': 'robe-chasuble', vestes: 'veste', manteaux: 'manteau', chaussures: 'chaussures',
  bottes: 'bottes', collants: 'collants', chaussettes: 'chaussettes', echarpes: 'écharpe', sacs: 'sac',
  bijoux: 'bijou', accessoires: 'accessoire',
};

// Synonymes reconnus à la lecture d'un nom de fichier (comparaison sans accents).
export const CATEGORY_SYNONYMS = {
  pulls: ['pull', 'pulls', 'sweater', 'sweat', 'jumper', 'col-roule'],
  gilets: ['gilet', 'gilets', 'cardigan', 'cardi'],
  blouses: ['blouse', 'blouses', 'top'],
  chemises: ['chemise', 'chemises', 'chemisier', 'shirt'],
  'sous-pulls': ['sous-pull', 'souspull', 'sous-pulls', 'heattech', 'thermique', 'sous-vetement'],
  'tee-shirts': ['tee-shirt', 'teeshirt', 'tshirt', 't-shirt', 'tee', 'debardeur'],
  jupes: ['jupe', 'jupes', 'skirt'],
  pantalons: ['pantalon', 'pantalons', 'pants', 'trousers'],
  jeans: ['jean', 'jeans'],
  robes: ['robe', 'robes', 'dress'],
  'robes-chasubles': ['robe-chasuble', 'chasuble', 'chasubles', 'pinafore'],
  vestes: ['veste', 'vestes', 'blazer', 'jacket'],
  manteaux: ['manteau', 'manteaux', 'coat', 'trench', 'caban', 'doudoune'],
  chaussures: ['chaussure', 'chaussures', 'ballerines', 'mocassins', 'derbies', 'babies', 'baskets', 'escarpins', 'shoes'],
  bottes: ['botte', 'bottes', 'bottines', 'boots'],
  collants: ['collant', 'collants', 'tights'],
  chaussettes: ['chaussette', 'chaussettes', 'socks', 'mi-bas'],
  echarpes: ['echarpe', 'echarpes', 'foulard', 'scarf', 'etole', 'snood'],
  sacs: ['sac', 'sacs', 'bag', 'pochette', 'cabas'],
  bijoux: ['bijou', 'bijoux', 'collier', 'boucles', 'bague', 'bracelet', 'broche'],
  accessoires: ['accessoire', 'accessoires', 'ceinture', 'bonnet', 'gants', 'beret', 'serre-tete', 'barrette'],
};

export const KNOWN_BRANDS = ['Sézane', 'Uniqlo', 'Monoprix', 'Maison 123', 'Balzac Paris', 'Mango', 'Sœur', 'Calzedonia', 'Rouje', 'Petit Bateau', 'Zara', 'COS', 'Des Petits Hauts', 'Comptoir des Cotonniers', 'Ba&sh', 'Sessùn'];

// Palette de couleurs « familles » utilisée pour les filtres et les futures
// harmonies. La couleur commerciale exacte reste un champ texte libre.
export const COLORS = [
  { key: 'ecru', label: 'Écru', hex: '#F3EBDD' },
  { key: 'blanc', label: 'Blanc', hex: '#FFFFFF' },
  { key: 'beige', label: 'Beige', hex: '#D8C3A5' },
  { key: 'camel', label: 'Camel', hex: '#B99470' },
  { key: 'rouille', label: 'Rouille', hex: '#A4532F' },
  { key: 'chocolat', label: 'Chocolat', hex: '#594237' },
  { key: 'taupe', label: 'Taupe', hex: '#8B7B6E' },
  { key: 'rose-blush', label: 'Rose blush', hex: '#E8B9B5' },
  { key: 'bois-de-rose', label: 'Bois de rose', hex: '#B76E79' },
  { key: 'rose-grenat', label: 'Rose grenat', hex: '#9E3B54' },
  { key: 'bordeaux', label: 'Bordeaux', hex: '#783B4C' },
  { key: 'raisin', label: 'Raisin', hex: '#5E3A57' },
  { key: 'rouge', label: 'Rouge', hex: '#B3262E' },
  { key: 'orange', label: 'Orange', hex: '#D9783B' },
  { key: 'jaune', label: 'Jaune', hex: '#E1BE4F' },
  { key: 'vert-foret', label: 'Vert forêt', hex: '#2F4A35' },
  { key: 'vert-parfait', label: 'Vert parfait', hex: '#4E7A51' },
  { key: 'kaki', label: 'Kaki', hex: '#76704A' },
  { key: 'sauge', label: 'Vert sauge', hex: '#A4B49A' },
  { key: 'bleu-marine', label: 'Bleu marine', hex: '#24324F' },
  { key: 'bleu', label: 'Bleu', hex: '#5677A6' },
  { key: 'gris', label: 'Gris', hex: '#9A9A9A' },
  { key: 'noir', label: 'Noir', hex: '#1E1E1E' },
  { key: 'dore', label: 'Doré', hex: '#C9A54A' },
  { key: 'argente', label: 'Argenté', hex: '#C4C7CC' },
];

export const WISH_PRIORITIES = [
  { key: 'prioritaire', label: 'Achat prioritaire' },
  { key: 'coup-de-coeur', label: 'Coup de cœur' },
  { key: 'utile', label: 'Achat utile' },
  { key: 'a-essayer', label: 'À essayer' },
  { key: 'a-attendre', label: 'À attendre' },
  { key: 'doublon', label: 'Doublon potentiel' },
  { key: 'reporte', label: 'Achat reporté' },
];

export const WISH_STATUSES = [
  { key: 'envie', label: 'Envie' },
  { key: 'achete', label: 'Acheté' },
  { key: 'abandonne', label: 'Abandonné' },
];

const index = (list) => Object.fromEntries(list.map((x) => [x.key, x]));
export const CATEGORY_BY_KEY = index(CATEGORIES);
export const STATUS_BY_KEY = index(STATUSES);
export const COLOR_BY_KEY = index(COLORS);
export const SEASON_BY_KEY = index(SEASONS);
export const CONDITION_BY_KEY = index(CONDITIONS);
export const PRIORITY_BY_KEY = index(WISH_PRIORITIES);
export const WISH_STATUS_BY_KEY = index(WISH_STATUSES);

export const labelOf = (dict, key, fallback = '') => (key && dict[key] ? dict[key].label : fallback);

// Suggestions (modifiables) pour les champs libres à valeurs multiples.
export const STYLE_SUGGESTIONS = [
  'Romantic academia', 'Light academia', 'British preppy', 'Cottagecore', 'Chic parisien',
  'Vintage romantique', 'Touche japonaise', 'Kawaii discret',
];
export const OCCASION_SUGGESTIONS = [
  'Cours', 'Réunion', 'Conseil de classe', 'Inspection', 'Sortie scolaire', 'Sortie en famille',
  'Fête', 'Week-end', 'Voyage', 'Beaucoup de marche', 'Très froid',
];
export const MATERIAL_SUGGESTIONS = [
  'laine', 'mérinos', 'cachemire', 'mohair', 'alpaga', 'soie', 'coton', 'lin', 'viscose', 'lyocell',
  'polyamide', 'polyester', 'acrylique', 'élasthanne', 'cuir', 'daim', 'tweed',
];
