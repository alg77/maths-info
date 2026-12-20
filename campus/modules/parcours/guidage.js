// Guidage au sol : une file de petites lumières jusqu'à la destination. Le joueur marche toujours lui-même.
import { DESTINATIONS, grille, chemin } from '../noyau/navigation.js';
export function installerGuidage(monde) {
  const { T } = monde; let points = [], but = null, horloge = 0; const N = 26, mat = monde.matiere('#f6d77b', { lueur: '#f6c94a', force: 1 });
  for (let i = 0; i < N; i++) { const s = monde.forme('Sphere', [0.07, 8, 6], mat); s.castShadow = false; s.visible = false; monde.ajouter(s); points.push(s); } void T;
  const cacher = () => { but = null; points.forEach((p) => { p.visible = false; }); };
  function tracer() {
    const P = monde.joueur.pos, c = chemin(grille(monde.obstacles()), P, but); if (!c) { cacher(); monde.message('Je ne trouve pas de chemin d’ici. Essaie la carte !', '🗺️'); return; }
    points.forEach((p, i) => { const q = c[Math.min(c.length, 3 + i * 2)]; p.visible = !!q; if (q) p.position.set(q.x, 0.12, q.z); });
  }
  monde.animer((dt, t) => { if (!but) return; if (monde.distance(but.x, but.z) < 2.6) { monde.message(`Te voilà : ${but.nom} !`, '📍'); cacher(); return; } horloge -= dt; if (horloge < 0) { horloge = 1.2; tracer(); } points.forEach((p, i) => { p.position.y = 0.12 + Math.abs(Math.sin(t * 3 - i * 0.4)) * 0.1; }); });
  return { conduire(id) { const d = typeof id === 'string' ? DESTINATIONS[id] : id; if (!d) return; but = d; horloge = 0; monde.message(`Suis les lumières vers : ${d.nom}`, '✨'); }, arreter: cacher, get but() { return but; } };
}
