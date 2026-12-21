// Missions de cet espace du Cyber Lab, dans l'ordre. Une mission 'brouillon' n'est ni téléchargée, ni montrée, ni comptée.
export default {
  id: 'labo-encodages', titre: 'Labo des encodages', sousTitre: 'Encoding Lab · 符号室',
  missions: [{ id: 'encodages-octet', statut: 'pret', charger: () => import('./contenus/e1-octet.js') }],
};
