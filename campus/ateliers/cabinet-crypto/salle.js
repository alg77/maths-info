// Missions de cet espace du Cyber Lab, dans l'ordre. Une mission 'brouillon' n'est ni téléchargée, ni montrée, ni comptée.
export default {
  id: 'cabinet-crypto', titre: 'Cabinet de cryptographie', sousTitre: 'Cryptography Room · 暗号室',
  missions: [{ id: 'crypto-cesar', statut: 'pret', charger: () => import('./contenus/c1-cesar.js') }],
};
