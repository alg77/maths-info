// Compagnons : Flocon (renne), Neige (renard polaire), Frisson (manchot), Givrou (bonhomme de neige).
// Tous ont les mêmes capacités ; seuls l'apparence et les répliques changent.
import * as THREE from 'three';
import { mat } from '../rendering/materials.js';

const S = (r, w = 12, h = 10) => new THREE.SphereGeometry(r, w, h);
function eyes(g, y, z, sep = 0.09, r = 0.045) { [-1, 1].forEach(s => { const e = new THREE.Mesh(S(r, 8, 6), mat('#2b2433')); e.position.set(sep * s, y, z); g.add(e); }); }

export function buildCompanion(kind, accessory = null) {
  const g = new THREE.Group(); const body = new THREE.Group(); g.add(body);
  if (kind === 'flocon') {
    const b = new THREE.Mesh(S(0.38), mat('#A9744F')); b.scale.set(1, 0.85, 1.3); b.position.y = 0.55; body.add(b);
    const h = new THREE.Mesh(S(0.3), mat('#A9744F')); h.position.set(0, 0.95, 0.38); body.add(h);
    const n = new THREE.Mesh(S(0.08), mat('#E05454', { emissive: '#601010' })); n.position.set(0, 0.92, 0.66); body.add(n);
    eyes(body, 1.02, 0.6);
    [-1, 1].forEach(s => { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.35, 5), mat('#F4D6AD')); a.position.set(0.15 * s, 1.28, 0.3); a.rotation.z = -0.5 * s; body.add(a); });
    for (const [x, z] of [[-.2, .3], [.2, .3], [-.2, -.3], [.2, -.3]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.4, 6), mat('#6b4a33')); l.position.set(x, 0.2, z); body.add(l); }
  } else if (kind === 'neige') {
    const b = new THREE.Mesh(S(0.35), mat('#F5F8FC')); b.scale.set(0.9, 0.8, 1.3); b.position.y = 0.45; body.add(b);
    const h = new THREE.Mesh(S(0.28), mat('#F5F8FC')); h.position.set(0, 0.78, 0.35); body.add(h);
    const sn = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 8), mat('#F5F8FC')); sn.rotation.x = Math.PI / 2; sn.position.set(0, 0.72, 0.66); body.add(sn);
    const n = new THREE.Mesh(S(0.045), mat('#2b2433')); n.position.set(0, 0.73, 0.8); body.add(n);
    eyes(body, 0.84, 0.58);
    [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.25, 6), mat('#F5F8FC')); e.position.set(0.15 * s, 1.05, 0.3); body.add(e); });
    const tail = new THREE.Mesh(S(0.2), mat('#F5F8FC')); tail.scale.set(0.8, 0.8, 1.8); tail.position.set(0, 0.55, -0.6); body.add(tail); g.userData.tail = tail;
  } else if (kind === 'frisson') {
    const b = new THREE.Mesh(S(0.38), mat('#243653')); b.scale.set(1, 1.3, 0.95); b.position.y = 0.55; body.add(b);
    const belly = new THREE.Mesh(S(0.3), mat('#F7F4EE')); belly.scale.set(1, 1.3, 0.6); belly.position.set(0, 0.5, 0.18); body.add(belly);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 6), mat('#F0A04B')); beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.85, 0.42); body.add(beak);
    eyes(body, 0.95, 0.33, 0.11);
    [-1, 1].forEach(s => { const w = new THREE.Mesh(S(0.15), mat('#243653')); w.scale.set(0.3, 1.2, 0.8); w.position.set(0.38 * s, 0.5, 0); body.add(w); const f = new THREE.Mesh(S(0.1), mat('#F0A04B')); f.scale.set(1, 0.4, 1.4); f.position.set(0.14 * s, 0.05, 0.1); body.add(f); });
  } else {
    const b1 = new THREE.Mesh(S(0.42), mat('#FFFFFF')); b1.position.y = 0.4; body.add(b1);
    const b2 = new THREE.Mesh(S(0.3), mat('#FFFFFF')); b2.position.y = 0.95; body.add(b2);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.25, 8), mat('#F0A04B')); nose.rotation.x = Math.PI / 2; nose.position.set(0, 0.95, 0.38); body.add(nose);
    eyes(body, 1.03, 0.26);
    const sc = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.06, 6, 14), mat('#A94043')); sc.rotation.x = Math.PI / 2; sc.position.y = 0.72; body.add(sc);
    [-1, 1].forEach(s => { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.45, 5), mat('#6b4a33')); a.position.set(0.5 * s, 0.6, 0); a.rotation.z = 1.1 * s; body.add(a); });
  }
  body.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.userData.body = body; g.userData.kind = kind; g.userData.t = 0;
  if (accessory) setCompanionAccessory(g, accessory);
  return g;
}

export function setCompanionAccessory(g, acc) {
  if (g.userData.acc) { g.userData.body.remove(g.userData.acc); g.userData.acc = null; }
  if (!acc) return;
  let m;
  const top = { flocon: [0, 1.2, 0.38], neige: [0, 1.04, 0.35], frisson: [0, 1.05, 0.05], givrou: [0, 1.25, 0] }[g.userData.kind];
  if (acc === 'bonnet') { m = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.4, 10), mat('#A94043')); }
  else if (acc === 'couronne') { m = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.14, 6, 1, true), mat('#F6D77B', { side: THREE.DoubleSide, emissive: '#5a4510' })); }
  else if (acc === 'noeud') { m = new THREE.Mesh(new THREE.TorusKnotGeometry(0.1, 0.03, 30, 5), mat('#D78895')); }
  else if (acc === 'etoile') { m = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), mat('#F6D77B', { emissive: '#8a6a10' })); }
  if (!m) return;
  m.position.set(...top); g.userData.body.add(m); g.userData.acc = m;
}

// Comportement : suit le joueur, s'assoit à l'arrêt, s'endort, célèbre ; se téléporte s'il est bloqué.
export function updateCompanion(c, dt, target, playerSpeed, idleTime, celebrating, collide) {
  const u = c.userData; u.t += dt;
  const dx = target.x - c.position.x, dz = target.z - c.position.z;
  const d = Math.hypot(dx, dz);
  const follow = 1.8;
  let moving = 0;
  if (d > 14) { c.position.set(target.x - 1.2, 0, target.z - 1.2); u.stuck = 0; }
  else if (d > follow) {
    const sp = Math.min(9, 2 + (d - follow) * 2.2 + playerSpeed * 0.8);
    const nx = c.position.x + (dx / d) * sp * dt, nz = c.position.z + (dz / d) * sp * dt;
    const res = collide ? collide(nx, nz, 0.4) : { x: nx, z: nz };
    const moved = Math.hypot(res.x - c.position.x, res.z - c.position.z);
    c.position.x = res.x; c.position.z = res.z;
    u.stuck = moved < sp * dt * 0.2 ? (u.stuck || 0) + dt : 0;
    if (u.stuck > 1.2) { c.position.set(target.x - 1, 0, target.z - 1); u.stuck = 0; }
    c.rotation.y = Math.atan2(dx, dz); moving = 1;
  }
  const b = u.body;
  b.rotation.set(0, 0, 0); b.position.y = 0;
  if (celebrating) { b.position.y = Math.abs(Math.sin(u.t * 9)) * 0.5; b.rotation.y = u.t * 5; }
  else if (moving) { b.position.y = Math.abs(Math.sin(u.t * 12)) * 0.12; b.rotation.z = Math.sin(u.t * 12) * 0.08; }
  else if (idleTime > 12) { b.rotation.x = -0.25; b.position.y = -0.15 + Math.sin(u.t * 1.2) * 0.02; } // dort
  else if (idleTime > 3) { b.position.y = -0.08; b.rotation.x = 0.12; } // assis
  else b.position.y = Math.sin(u.t * 3) * 0.03;
  if (u.tail) u.tail.rotation.y = Math.sin(u.t * 6) * 0.4;
  return { sleeping: !moving && idleTime > 12 };
}
