// Sakura Cyber Lab — registre des salles. Une salle = une porte dans le campus, une page d'atelier, une ligne au passeport.
// Ajouter une salle : créer campus/ateliers/<id>/, puis une entrée ici. Le moteur du campus ne change pas.
// statut 'brouillon' : la salle n'apparaît nulle part côté élève.
export const SALLES = [
  {
    id: 'salle-reseau', statut: 'pret', titre: 'Salle réseau', jp: '通信室', icone: '📡',
    page: 'ateliers/salle-reseau/',
    porte: { x: 16.7, z: -11.32, angle: Math.PI, retour: [16.7, -13.6, Math.PI] }, // mur sud du fablab, ouvert au collège et au lycée
    centre: { x: 70, z: -104 },                                                    // pièce hors du plan, comme « Mon atelier »
  },
];
export const sallesOuvertes = () => SALLES.filter((s) => s.statut === 'pret');
