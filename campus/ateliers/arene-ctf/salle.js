// Arène du mini-CTF : une seule mission, en trois niveaux.
const ctf = (niveau) => ({ id: `ctf-campus-${niveau}`, statut: 'pret', charger: () => import('./contenus/ctf.js').then((m) => ({ default: m[niveau] })) });
export default { id: 'arene-ctf', titre: 'Arène du CTF', sousTitre: 'CTF Arena · 旗取り', missions: [ctf('junior'), ctf('confirme'), ctf('expert')] };
