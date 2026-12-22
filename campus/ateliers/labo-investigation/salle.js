// Labo d'investigation : vérifier une image et l'histoire qu'on lui fait raconter.
const i2 = (niveau) => ({ id: `web-coulisses-${niveau}`, statut: 'pret', charger: () => import('./contenus/i2-coulisses.js').then((m) => ({ default: m[niveau] })) });
export default {
  id: 'labo-investigation', titre: 'Labo d’investigation', sousTitre: 'Digital Forensics Lab · 鑑識室',
  missions: [{ id: 'photo-lanternes', statut: 'pret', charger: () => import('./contenus/photo-lanternes.js') }, i2('junior'), i2('confirme'), i2('expert')],
};
