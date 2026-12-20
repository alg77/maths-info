// Lanterne de Hoshi Matsuri en volume : vrai prisme triangulaire, incliné par la rotation d'équilibre du modèle de l'atelier.
import { physics } from '../../ateliers/matsuri/src/modele.js';
const ECHELLE = 0.0078, ECHELLE_CALQUE = 0.0125; // 1 mm de papier en mètres du campus ; les petites lanternes sont agrandies
export function maillage(T, triangles, uv, matiere) { const Geo = Object.getPrototypeOf(T.BoxGeometry), attribut = new T.BoxGeometry(1, 1, 1).attributes.position.constructor, g = new Geo(); g.setAttribute('position', new attribut(new Float32Array(triangles.flat()), 3)); if (uv) g.setAttribute('uv', new attribut(new Float32Array(uv.flat()), 2)); g.computeVertexNormals(); const m = new T.Mesh(g, matiere); m.castShadow = true; m.userData.aLiberer = true; return m; }
/** Retourne (h, dessin des parois, dessin du dessous, longueur du fil) => groupe à placer au point d'attache. */
export function fabriqueLanterne(monde, matiereImage) {
  const { T } = monde, bois = monde.matiere('#8a5a3c');
  return (h, art, dessous, longueurFil) => {
    const k0 = h.calque ? ECHELLE_CALQUE : ECHELLE, f = physics(h), p = (q) => { const [x, y, z] = f.rotate(q); return [x * k0, -z * k0, y * k0]; }, g = new T.Group();
    const haut = h.v.map((v) => p([...v, 0])), bas = h.v.map((v) => p([...v, h.height])), uvPlan = h.v.map(([x, y]) => [x / 160, 1 - y / 140]), clair = new T.MeshBasicMaterial({ color: h.calque ? '#fff3d8' : '#b97351', side: 2, transparent: h.calque, opacity: h.calque ? 0.3 : 1 });
    g.add(maillage(T, haut, null, clair), maillage(T, bas, uvPlan, dessous ? matiereImage(dessous) : new T.MeshBasicMaterial({ color: '#b97351', side: 2 })));
    if (h.faces && art) { const m = matiereImage(art); for (let k = 0; k < 3; k++) { const a = k, b = (k + 1) % 3; g.add(maillage(T, [haut[a], bas[a], bas[b], haut[a], bas[b], haut[b]], [[0, 1], [0, 0], [1, 0], [0, 1], [1, 0], [1, 1]], m)); } }
    for (let k = 0; k < 3; k++) { // tiges
      const a = haut[k], b = bas[k], d = [0, 1, 2].map((q) => b[q] - a[q]), l = Math.hypot(...d), t = monde.forme('Cylinder', [0.014, 0.014, l, 6], bois, [0, 1, 2].map((q) => (a[q] + b[q]) / 2));
      if (t) { t.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...d).normalize()); g.add(t); }
    }
    const fil = monde.forme('Cylinder', [0.008, 0.008, longueurFil, 5], monde.matiere('#fffaf0'), [0, longueurFil / 2, 0]); if (fil) g.add(fil); return g;
  };
}
