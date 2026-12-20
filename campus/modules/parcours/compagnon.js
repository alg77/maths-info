// Petit compagnon qui suit le joueur. Purement décoratif : il n'a pas faim, ne s'ennuie pas et ne réclame pas de visite.
import { profils } from '../noyau/stockage.js';
export const COMPAGNONS = { shiba: ['Shiba', '🐕'], pandaroux: ['Panda roux', '🦊'], panda: ['Panda', '🐼'], chat: ['Chat', '🐱'], lapin: ['Lapin', '🐰'] };
export function installerCompagnon(monde) {
  let ch = null, espece = null, echarpe = null, x = 0, z = 0, pas = 0; const P = monde.joueur;
  function choisir(id, avecEcharpe = profils.lire('compagnon.echarpe', false)) {
    profils.ecrire('compagnon', id || null); profils.ecrire('compagnon.echarpe', !!avecEcharpe);
    if (id !== espece && ch) { ch.root.parent?.remove(ch.root); ch = null; echarpe = null; }
    espece = id; if (!COMPAGNONS[id]) return;
    if (!ch) { ch = monde.personnage({ kind: 'animal', species: id, fur: 0, markings: 'aucune', eyes: 1, expr: 'joyeux', outfit: 'aucun', outfitColor: '#9fb79b', hat: 'aucun', extra: 'aucun', tails: 1 }); if (!ch) return; ch.root.scale.setScalar(0.42); x = P.pos.x + 0.9; z = P.pos.z + 0.9; }
    if (avecEcharpe && !echarpe) { echarpe = monde.forme('Torus', [0.2, 0.06, 8, 20], monde.matiere('#b5483f'), [0, -0.03, 0], [Math.PI / 2, 0, 0]); if (echarpe) (ch.accAnchor || ch.head).add(echarpe); }
    if (echarpe) echarpe.visible = !!avecEcharpe;
  }
  monde.animer((dt) => {
    if (!ch) return; const dx = P.pos.x - x, dz = P.pos.z - z, d = Math.hypot(dx, dz);
    if (d > 12) { x = P.pos.x + 0.8; z = P.pos.z + 0.8; } else if (d > 1.25) { const v = Math.min(d - 1.15, dt * (d > 4 ? 7 : 3.6)); x += dx / d * v; z += dz / d * v; pas += v * 7; }
    ch.root.position.set(x, (P.pos.y || 0) + Math.abs(Math.sin(pas)) * 0.07, z);
    const a = Math.atan2(dx, dz), e = Math.atan2(Math.sin(a - ch.root.rotation.y), Math.cos(a - ch.root.rotation.y)); if (d > 0.5) ch.root.rotation.y += e * Math.min(1, dt * 6); ch.update?.(dt);
  });
  choisir(profils.lire('compagnon', null)); return { choisir, get espece() { return espece; } };
}
