// Accessoires gagnés : un seul porté à la fois, fixé à la tête du personnage (animal ou humain).
import { profils } from '../noyau/stockage.js';
export function installerTenues(monde) {
  const { T } = monde, P = monde.joueur, f = (...a) => monde.forme(...a), m = (c) => monde.matiere(c);
  const FAIRE = {
    'couronne-fleurs': () => Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2; return f('Sphere', [0.055, 8, 6], m(i % 3 ? '#f4c6cb' : '#fff6e0'), [Math.cos(a) * 0.24, 0.02, Math.sin(a) * 0.24]); }),
    'casque-pixel': () => [f('Torus', [0.29, 0.03, 8, 24], m('#40335c'), [0, -0.12, 0]), f('Box', [0.09, 0.17, 0.17], m('#8fd6a0'), [-0.31, -0.2, 0]), f('Box', [0.09, 0.17, 0.17], m('#8fd6a0'), [0.31, -0.2, 0])],
    'bonnet-noel': () => [f('Cone', [0.2, 0.36, 20], m('#c8343b'), [0.02, 0.17, -0.02], [-0.35, 0, -0.18]), f('Torus', [0.19, 0.055, 10, 24], m('#fffaf2'), [0, 0, 0], [Math.PI / 2 - 0.12, 0, 0]), f('Sphere', [0.065, 12, 10], m('#fffaf2'), [0.1, 0.3, -0.1])],
    'noeud-coeur': () => [f('Sphere', [0.06, 10, 8], m('#d9566f'), [0.17, 0.02, 0.17]), f('Sphere', [0.06, 10, 8], m('#d9566f'), [0.25, 0.02, 0.13]), f('Cone', [0.095, 0.14, 12], m('#d9566f'), [0.21, -0.07, 0.15], [Math.PI, 0, 0])],
  };
  let objet = null, id = profils.lire('tenue', null);
  const porter = (n) => { id = n || null; profils.ecrire('tenue', id); objet?.parent?.remove(objet); objet = null; if (FAIRE[id]) { objet = new T.Group(); FAIRE[id]().forEach((x) => x && objet.add(x)); } };
  porter(id);
  monde.animer(() => { const t = P.ch && (P.ch.accAnchor || P.ch.head); if (objet && t && objet.parent !== t) { objet.parent?.remove(objet); t.add(objet); objet.position.set(0, P.ch.isAnimal ? 0.47 : 0.5, -0.01); } });
  monde.quandRanger(() => objet?.parent?.remove(objet)); return { porter, get id() { return id; } };
}
