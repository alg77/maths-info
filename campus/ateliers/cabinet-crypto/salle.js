// Missions de cet espace du Cyber Lab, dans l'ordre. Une mission 'brouillon' n'est ni téléchargée, ni montrée, ni comptée.
const c2 = (niveau) => ({ id: `crypto-substitution-${niveau}`, statut: 'pret', charger: () => import('./contenus/c2-substitution.js').then((m) => ({ default: m[niveau] })) });
export default {
  id: 'cabinet-crypto', titre: 'Cabinet de cryptographie', sousTitre: 'Cryptography Room · 暗号室',
  missions: [{ id: 'crypto-cesar', statut: 'pret', charger: () => import('./contenus/c1-cesar.js') }, c2('junior'), c2('confirme'), c2('expert')],
};
