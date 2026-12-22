// Labo d'investigation : vérifier une image et l'histoire qu'on lui fait raconter.
export default {
  id: 'labo-investigation', titre: 'Labo d’investigation', sousTitre: 'Digital Forensics Lab · 鑑識室',
  missions: [{ id: 'photo-lanternes', statut: 'pret', charger: () => import('./contenus/photo-lanternes.js') }],
};
