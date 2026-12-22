// Sakura Cyber Lab — un bâtiment, plusieurs espaces. Un espace = une page d'atelier, une station 3D, une ligne au passeport.
// Ajouter un espace : créer campus/ateliers/<id>/, l'ajouter ici, puis dessiner sa station dans stations.js. Le moteur du campus ne change pas.
// statut 'brouillon' : l'espace n'apparaît nulle part côté élève.
export const BATIMENT = {
  titre: 'Sakura Cyber Lab', jp: '桜サイバー研究所', icone: '🛡️', centre: { x: 70, z: -108 },
  // Deux portes dos à dos dans le mur commun au labo NSI (lycée) et au fablab (ouvert à tous).
  portes: [
    { id: 'fablab', salle: 'fablab', x: 12.24, z: -16.2, angle: Math.PI / 2, devant: 1.15 },
    { id: 'nsi', salle: 'nsi', x: 11.76, z: -16.2, angle: -Math.PI / 2, devant: -1.15 },
  ],
};
export const ESPACES = [
  { id: 'salle-reseau', statut: 'pret', titre: 'Bureau des communications', jp: '通信室', icone: '📧', page: 'ateliers/salle-reseau/', station: 'messages', place: [-6.6, -4.6, 0], agir: 'Poste 1 : les trois messages' },
  { id: 'cabinet-crypto', statut: 'pret', titre: 'Cabinet de cryptographie', jp: '暗号室', icone: '🔐', page: 'ateliers/cabinet-crypto/', station: 'cesar', place: [6.6, -4.6, 0], agir: 'La roue de César' },
  { id: 'labo-encodages', statut: 'pret', titre: 'Labo des encodages', jp: '符号室', icone: '💡', page: 'ateliers/labo-encodages/', station: 'octet', place: [-9.1, 2.2, Math.PI / 2], agir: 'Les huit lampes' },
  { id: 'centre-securite', statut: 'pret', titre: 'Centre de sécurité', jp: '対策室', icone: '🚨', page: 'ateliers/centre-securite/', station: 'commandement', place: [0, 0.7, 0], agir: 'La table de commandement' },
  { id: 'labo-investigation', statut: 'pret', titre: 'Labo d’investigation', jp: '鑑識室', icone: '🔍', page: 'ateliers/labo-investigation/', station: 'loupe', place: [5.3, 3.5, 0], agir: 'La photo des lanternes' },
  { id: 'voyage-paquet', statut: 'pret', titre: 'Salle réseau', jp: 'ネットワーク室', icone: '📮', page: 'ateliers/voyage-paquet/', station: 'routeur', place: [-5.3, 3.5, 0], agir: 'Le voyage du paquet' },
  { id: 'parcours-cyber', statut: 'pret', titre: 'Parcours express', jp: '入門', icone: '🗺️', page: 'ateliers/parcours-cyber/', station: 'carnet', place: [-9.7, -2.2, Math.PI / 2], agir: 'Le parcours en quatre modules' },
  { id: 'arene-ctf', statut: 'pret', titre: 'Arène du CTF', jp: '旗取り', icone: '🚩', page: 'ateliers/arene-ctf/', station: 'drapeaux', place: [9.7, -1.7, -Math.PI / 2], agir: 'Le grand CTF du campus' },
];
export const espacesOuverts = () => ESPACES.filter((s) => s.statut === 'pret');
