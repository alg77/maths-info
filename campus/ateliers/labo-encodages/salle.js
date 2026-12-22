// Missions de cet espace du Cyber Lab, dans l'ordre. Une mission 'brouillon' n'est ni téléchargée, ni montrée, ni comptée.
const e2 = (niveau) => ({ id: `encodages-machines-${niveau}`, statut: 'pret', charger: () => import('./contenus/e2-machines.js').then((m) => ({ default: m[niveau] })) });
export default {
  id: 'labo-encodages', titre: 'Labo des encodages', sousTitre: 'Encoding Lab · 符号室',
  missions: [{ id: 'encodages-octet', statut: 'pret', charger: () => import('./contenus/e1-octet.js') }, e2('junior'), e2('confirme'), e2('expert')],
};
