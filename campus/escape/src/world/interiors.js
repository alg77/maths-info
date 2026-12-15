// Intérieurs 3D visitables (vue « maison de poupée » : les murs entre la caméra et le joueur s'effacent).
// Chaque bâtiment a deux ambiances : EN PANNE (pénombre, lutin affolé, machines arrêtées) et RESTAURÉ
// (lumière chaude, lutins au travail, machines en marche). Les objets d'énigme du manifeste sont des
// accessoires 3D interactifs, avec une étiquette lisible au-dessus.
import * as THREE from 'three';
import { mat, roundRect } from '../rendering/materials.js';
import { buildChibi, animateChibi } from '../player/avatar.js';

const HW = 8, HD = 6, WALL_H = 4.2;
const THEMES = {
  N1: { floor: '#C9A27A', wall: '#F4D6AD', trim: '#A94043', name: 'Fabrique de jouets' },
  G1: { floor: '#CFE8F2', wall: '#E8F4FA', trim: '#527DAD', name: 'Palais des glaces' },
  N2: { floor: '#B9A6D6', wall: '#EDE3FA', trim: '#8059AB', name: 'Laboratoire' },
  G2: { floor: '#E9C9A0', wall: '#FBEFE0', trim: '#D78895', name: 'Atelier d’emballage' },
  N3: { floor: '#9C6B50', wall: '#F3DCCB', trim: '#80513C', name: 'Chocolaterie' },
  D1: { floor: '#D9B08A', wall: '#FFF3E2', trim: '#C58D62', name: 'Cuisine' },
  G3: { floor: '#B89067', wall: '#EADBC4', trim: '#355D48', name: 'Étable' },
};
// Répliques des lutins selon l'état du bâtiment
export const ELF_LINES = {
  N1: { broken: ['Au secours ! Plus rien ne tourne et les commandes de jouets sont en retard !', 'Les engrenages sont tout mélangés… on n’y arrivera jamais !'], fixed: ['Ça tourne ! Regarde les jouets sortir de la chaîne !', 'Toc toc toc… encore un cheval à bascule de terminé !'] },
  G1: { broken: ['Brrr… les vitraux sont brisés, le palais a perdu tout son éclat !', 'Je n’ose plus me regarder dans le miroir, il est tout de travers.'], fixed: ['Je polis la dernière sculpture : elle est parfaitement symétrique !', 'Les vitraux brillent de nouveau, c’est magnifique !'] },
  N2: { broken: ['Les fioles ne bouillonnent plus ! Pistache, qu’est-ce que tu as encore fait ?', 'Les circuits sont tout embrouillés…'], fixed: ['Les guirlandes sortent de la machine, une par une !', 'Je mélange : 3 gouttes par section, plus 2 aux bouts !'] },
  G2: { broken: ['Les patrons sont tous mélangés, on ne sait plus quoi plier !', 'Mais comment on emballe un cylindre ?!'], fixed: ['Pli, pli, ruban… et hop, un cadeau de plus !', 'La pile de cadeaux monte jusqu’au plafond !'] },
  N3: { broken: ['La cuve est froide et les commandes s’accumulent !', 'Un demi ou trois sixièmes ? Je ne sais plus !'], fixed: ['Je remue le chocolat : ça sent tellement bon !', 'Les tablettes sortent du moule, bien rangées !'] },
  D1: { broken: ['Le four est éteint et les biscuits sont en retard !', 'Combien de farine pour 30 biscuits ? À l’aide !'], fixed: ['Je pétris la pâte, Biscotte enfourne !', 'Attention, plaque brûlante ! Les biscuits sont dorés à point.'] },
  G3: { broken: ['La charpente penche, les rennes ont peur de rentrer !', 'Où placer la mangeoire pour que ce soit juste ?'], fixed: ['Les rennes ont tout ce qu’il faut : foin, lanterne et charpente solide.', 'Doucement, Comète, il y en aura pour tout le monde !'] },
};

const WORKER_LOOKS = [
  { species: 1, eyes: 0, face: 1, outfit: 0, hat: 0, scarf: 1 },
  { species: 0, skin: 2, hairColor: 2, hair: 2, eyes: 2, face: 0, outfit: 1, hat: 1, hatColor: 0, scarf: 0 },
  { species: 2, eyes: 0, face: 0, outfit: 3, hat: 0, scarf: 3 },
  { species: 3, eyes: 4, face: 3, outfit: 4, hat: 0, scarf: 1 },
  { species: 0, skin: 4, hairColor: 6, hair: 4, eyes: 3, face: 1, outfit: 2, hat: 0, scarf: 2 },
  { species: 6, eyes: 0, face: 1, outfit: 5, hat: 2, scarf: 0 },
  { species: 5, eyes: 2, face: 0, outfit: 6, hat: 0, scarf: 4 },
  { species: 4, eyes: 1, face: 2, outfit: 0, hat: 1, hatColor: 1, scarf: 3 },
];

export function workerLook(missionIndex, role) { return WORKER_LOOKS[((role === 'fixed' ? 2 : 0) + missionIndex * 3) % WORKER_LOOKS.length]; }

function labelTexture(text, state) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 112; const g = c.getContext('2d');
  g.fillStyle = state === 'done' ? '#E3F4E6' : state === 'locked' ? '#EDE7EE' : '#FFFAF8';
  roundRect(g, 4, 4, 504, 104, 44); g.fill(); g.lineWidth = 6; g.strokeStyle = state === 'done' ? '#6CC28A' : '#D78895'; g.stroke();
  g.fillStyle = '#47384c'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let s = 44; g.font = `${s}px "Concert One", sans-serif`; while (g.measureText(text).width > 470 && s > 20) { s -= 2; g.font = `${s}px "Concert One", sans-serif`; }
  g.fillText(text, 256, 60);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const B = (w, h, d, color, x, y, z, o = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof color === 'string' ? mat(color, o) : color); m.position.set(x, y, z); return m; };
const C = (rt, rb, h, color, x, y, z, seg = 16, o = {}) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof color === 'string' ? mat(color, o) : color); m.position.set(x, y, z); return m; };
const S = (r, color, x, y, z, o = {}) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), typeof color === 'string' ? mat(color, o) : color); m.position.set(x, y, z); return m; };

// Emplacements des objets du manifeste (le long des murs, accessibles)
const SLOTS = [[-5.2, -3.6], [-1.8, -4.2], [1.8, -4.2], [5.2, -3.6], [-6.2, 0.2], [6.2, 0.2], [-5.5, 3.0], [5.5, 3.0], [-6.3, -1.7], [6.3, -1.7], [-3, 3.8], [3, 3.8], [0, 3.4]];

export function buildInterior(scene, def, index) {
  const th = THEMES[def.id] || THEMES.N1;
  const origin = { x: 320 + index * 50, z: 320 };
  const root = new THREE.Group(); root.position.set(origin.x, 0, origin.z); scene.add(root);
  const anim = []; // fonctions (dt, t, restored)
  const colliders = []; // en coordonnées monde
  const addBox = (x, z, w, d) => colliders.push({ type: 'box', minX: origin.x + x - w / 2, maxX: origin.x + x + w / 2, minZ: origin.z + z - d / 2, maxZ: origin.z + z + d / 2 });
  const addCircle = (x, z, r) => colliders.push({ type: 'circle', x: origin.x + x, z: origin.z + z, r });

  // socle de diorama, sol, murs
  const base = B(HW * 2 + 6, 0.6, HD * 2 + 6, '#E8EEF6', 0, -0.32, 0); root.add(base);
  const floor = B(HW * 2, 0.1, HD * 2, th.floor, 0, -0.04, 0); floor.receiveShadow = true; root.add(floor);
  // motif de parquet / carrelage
  for (let i = -HW + 1; i < HW; i += 2) root.add(B(0.04, 0.02, HD * 2, new THREE.MeshLambertMaterial({ color: new THREE.Color(th.floor).multiplyScalar(0.88) }), i, 0.02, 0));
  const walls = [];
  const wallMat = () => new THREE.MeshLambertMaterial({ color: th.wall, transparent: true, opacity: 1 });
  const mkWall = (w, x, z, ry, nx, nz, door) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; root.add(g);
    const m = wallMat();
    if (door) { [-1, 1].forEach(s => { const p = new THREE.Mesh(new THREE.BoxGeometry(w / 2 - 1.1, WALL_H, 0.3), m); p.position.set(s * (w / 4 + 0.55), WALL_H / 2, 0); g.add(p); }); const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, WALL_H - 2.8, 0.3), m); top.position.set(0, 2.8 + (WALL_H - 2.8) / 2, 0); g.add(top); }
    else { const p = new THREE.Mesh(new THREE.BoxGeometry(w, WALL_H, 0.3), m); p.position.y = WALL_H / 2; g.add(p); }
    const trimM = new THREE.MeshLambertMaterial({ color: th.trim, transparent: true, opacity: 1 });
    const tr = new THREE.Mesh(new THREE.BoxGeometry(w, 0.25, 0.34), trimM); tr.position.y = WALL_H; g.add(tr);
    const tr2 = new THREE.Mesh(new THREE.BoxGeometry(w, 0.5, 0.34), trimM); tr2.position.y = 0.25; g.add(tr2);
    walls.push({ group: g, mats: [m, trimM], normal: new THREE.Vector3(nx, 0, nz), pos: new THREE.Vector3(origin.x + x, 0, origin.z + z) });
  };
  mkWall(HW * 2, 0, -HD, 0, 0, 0, -1, false);
  mkWall(HW * 2, 0, HD, 0, 0, 0, 1, true);
  mkWall(HD * 2, -HW, 0, Math.PI / 2, -1, 0, false);
  mkWall(HD * 2, HW, 0, Math.PI / 2, 1, 0, false);
  walls[0].normal.set(0, 0, -1); walls[1].normal.set(0, 0, 1); walls[2].normal.set(-1, 0, 0); walls[3].normal.set(1, 0, 0);
  // paillasson et porte de sortie
  root.add(B(2.2, 0.04, 1.2, th.trim, 0, 0.03, HD - 0.9));
  const exitSign = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTexture('🚪 Sortie', 'normal'), depthTest: false }));
  exitSign.scale.set(2.2, 0.5, 1); exitSign.position.set(0, 3.9, HD); exitSign.renderOrder = 5; root.add(exitSign);
  // guirlandes au plafond (allumées une fois restauré)
  const bulbs = [];
  for (let i = 0; i < 18; i++) { const x = -HW + 0.6 + i * (HW * 2 - 1.2) / 17; const b = S(0.09, new THREE.MeshBasicMaterial({ color: '#7a7480' }), x, WALL_H - 0.25 - Math.sin((i / 17) * Math.PI) * 0.5, -HD + 0.3); root.add(b); bulbs.push(b); }
  const bulbCols = ['#E05454', '#F6D77B', '#70D8C8', '#C5A3ED', '#6CC28A'];
  // éclairage propre à la pièce
  const lamp = new THREE.PointLight('#ffcf8a', 0, 26, 1.2); lamp.position.set(0, 4.5, 0); root.add(lamp);
  const lamp2 = new THREE.PointLight('#bcd3ff', 0, 18, 1.4); lamp2.position.set(-4, 3, 2); root.add(lamp2);
  colliders.push({ type: 'rect', minX: origin.x - HW + 0.6, maxX: origin.x + HW - 0.6, minZ: origin.z - HD + 0.6, maxZ: origin.z + HD - 0.4 });

  // ---------------------------------------------------- décors propres au bâtiment
  const ctx = { root, anim, addBox, addCircle };
  const decor = DECOR[def.id] || DECOR.N1;
  const scene_ = decor(ctx);

  // ---------------------------------------------------- objets d'énigme (manifeste)
  const objects = [];
  const overlaps = (x, z) => colliders.some(c => c.type === 'box' && origin.x + x + 0.9 > c.minX && origin.x + x - 0.9 < c.maxX && origin.z + z + 0.65 > c.minZ && origin.z + z - 0.65 < c.maxZ);
  const freeSlots = SLOTS.filter(([x, z]) => !overlaps(x, z));
  let slotI = 0;
  def.interior.objects.forEach((o, i) => {
    const anchor = scene_.anchors?.[o.id];
    const [x, z] = anchor ? anchor.at : (freeSlots[slotI++] || SLOTS[i % SLOTS.length]);
    const g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
    const kind = o.puzzle ? 'puzzle' : o.doc ? 'doc' : 'flavor';
    // accessoire : un meuble + un objet symbolique
    if (!anchor) { const furn = o.puzzle ? B(1.6, 0.9, 1.0, '#896347', 0, 0.45, 0) : o.doc ? B(1.1, 1.4, 0.6, '#A9744F', 0, 0.7, 0) : B(1.0, 0.7, 1.0, '#C58D62', 0, 0.35, 0); g.add(furn); }
    const icon = o.puzzle ? new THREE.Mesh(new THREE.OctahedronGeometry(0.28), mat('#C5A3ED', { emissive: '#8059AB', emissiveIntensity: 0.5 })) : o.doc ? B(0.5, 0.06, 0.36, '#FBF3E3', 0, 0, 0) : S(0.2, '#F6D77B', 0, 0, 0, { emissive: '#8a6a10', emissiveIntensity: 0.4 });
    icon.position.y = anchor ? (anchor.h || 2.2) : o.puzzle ? 1.35 : o.doc ? 1.45 : 0.95; g.add(icon);
    if (o.doc) { icon.rotation.x = -0.3; }
    const lbl = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTexture((kind === 'puzzle' ? '🧩 ' : kind === 'doc' ? '📜 ' : '✨ ') + o.label, 'normal'), depthTest: false }));
    lbl.scale.set(2.6, 0.57, 1); lbl.position.y = anchor ? (anchor.h || 2.2) + 0.85 : 2.25; lbl.renderOrder = 5; g.add(lbl);
    if (!anchor) addBox(x, z, 1.6, 1.1);
    const ap = anchor?.approach; const dl = Math.hypot(x, z) || 1;
    const wx = origin.x + (ap ? ap[0] : x - (x / dl) * 1.5), wz = origin.z + (ap ? ap[1] : z - (z / dl) * 1.5);
    objects.push({ o, g, icon, lbl, kind, x: wx, z: wz, state: 'normal' });
    anim.push((dt, t) => { icon.rotation.y = t * 1.5; icon.position.y += Math.sin(t * 2 + i) * 0.002; });
  });

  // ---------------------------------------------------- lutins
  const workers = [];
  const addWorker = (look, cfg) => { const ch = buildChibi(look); ch.scale.setScalar(0.85); ch.position.set(cfg.x, 0, cfg.z); ch.rotation.y = cfg.ry || 0; root.add(ch); const w = { ch, ...cfg }; workers.push(w); return w; };
  const L = (i) => WORKER_LOOKS[(i + index * 3) % WORKER_LOOKS.length];
  // lutin affolé (en panne) : court en rond en agitant les bras
  const panic = addWorker(L(0), { x: 0, z: 0.8, role: 'broken', mode: 'panic', circle: { x: 0, z: 0.8, r: 1.6, sp: 2.4 } });
  const shiver = addWorker(L(1), { x: scene_.idle.x, z: scene_.idle.z, ry: scene_.idle.ry || 0, role: 'broken', mode: def.id === 'G1' ? 'shiver' : 'idle', sit: true });
  // lutins au travail (restauré)
  scene_.workers.forEach((w, i) => addWorker(L(i + 2), { ...w, role: 'fixed' }));

  const elfAt = () => { const w = workers.find(x => x.ch.visible && (x.role === 'fixed' || x.mode === 'panic')); return w ? { x: origin.x + w.ch.position.x, z: origin.z + w.ch.position.z } : { x: origin.x, z: origin.z }; };
  let restored = false;
  const setRestored = (v) => {
    restored = v;
    lamp.intensity = v ? 20 : 7; lamp.color.set(v ? '#ffcf8a' : '#8fa3d6');
    lamp2.intensity = v ? 10 : 3;
    bulbs.forEach((b, i) => b.material.color.set(v ? bulbCols[i % 5] : '#6d6874'));
    workers.forEach(w => { w.ch.visible = (w.role === 'fixed') === v; });
    scene_.setRestored?.(v);
  };
  const refreshObjects = (stateOf) => objects.forEach(ob => {
    const st = stateOf(ob.o); if (st === ob.state) return; ob.state = st;
    ob.lbl.material.map.dispose();
    ob.lbl.material.map = labelTexture((st === 'done' ? '✅ ' : st === 'locked' ? '🔒 ' : ob.kind === 'puzzle' ? '🧩 ' : ob.kind === 'doc' ? '📜 ' : '✨ ') + ob.o.label, st); ob.lbl.material.needsUpdate = true;
    ob.icon.visible = st !== 'done' || ob.kind !== 'puzzle';
  });
  let elfIt = null;
  const update = (dt, t, playerPos) => {
    anim.forEach(f => f(dt, t, restored));
    if (elfIt) { const e = elfAt(); elfIt.x = e.x; elfIt.z = e.z; }
    for (const w of workers) {
      if (!w.ch.visible) continue;
      if (w.circle) { const a = t * (w.circle.sp / w.circle.r); w.ch.position.set(w.circle.x + Math.cos(a) * w.circle.r, 0, w.circle.z + Math.sin(a) * w.circle.r); w.ch.rotation.y = -a; animateChibi(w.ch, dt, 1, w.mode); }
      else if (w.path) { // aller-retour entre des points
        w.k ??= 0; w.p ??= 0; const A = w.path[w.p], Bp = w.path[(w.p + 1) % w.path.length];
        const d = Math.hypot(Bp.x - A.x, Bp.z - A.z); w.k += dt * 1.6 / d;
        if (w.k >= 1) { w.k = 0; w.p = (w.p + 1) % w.path.length; w.pause = Bp.pause || 0; }
        if (w.pause > 0) { w.pause -= dt; animateChibi(w.ch, dt, 0, Bp.mode || 'work'); w.k = 0; }
        else { w.ch.position.set(A.x + (Bp.x - A.x) * w.k, 0, A.z + (Bp.z - A.z) * w.k); w.ch.rotation.y = Math.atan2(Bp.x - A.x, Bp.z - A.z); animateChibi(w.ch, dt, 1, w.carryMode || 'carry'); }
      } else {
        // se tourne vers le joueur s'il est tout proche, sinon vers son poste
        const wx = origin.x + w.ch.position.x, wz = origin.z + w.ch.position.z;
        const near = playerPos && Math.hypot(playerPos.x - wx, playerPos.z - wz) < 2.2;
        const target = near ? Math.atan2(playerPos.x - wx, playerPos.z - wz) : (w.ry || 0);
        let dd = target - w.ch.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); w.ch.rotation.y += dd * Math.min(1, 5 * dt);
        animateChibi(w.ch, dt, 0, near && w.role === 'fixed' ? 'wave' : w.mode);
      }
    }
  };
  // interactions : objets, sortie, lutins
  const interactables = objects.map(ob => ({ id: 'iobj-' + ob.o.id, kind: 'iobj', mission: def.id, obj: ob.o, x: ob.x, z: ob.z, r: 2.0, label: ob.o.label }));
  interactables.push({ id: 'exit-' + def.id, kind: 'exit', mission: def.id, x: origin.x, z: origin.z + HD - 1.0, r: 1.8, label: 'Sortir' });
  elfIt = { id: 'elf-' + def.id, kind: 'elf', mission: def.id, x: origin.x, z: origin.z + 0.8, r: 2.4, label: 'Parler au lutin' }; interactables.push(elfIt);
  setRestored(false);
  return {
    id: def.id, root, origin, colliders, walls, interactables, objects, update, setRestored, refreshObjects,
    spawn: { x: origin.x, z: origin.z + HD - 1.6 }, isRestored: () => restored,
    elfAt,
  };
}

// ======================================================================== décors
// Chaque décor renvoie { workers:[...], idle:{x,z,ry}, setRestored(v) } — positions locales à la pièce.
function conveyor(ctx, x, z, len, items, color = '#5f5a66') {
  const { root, anim, addBox } = ctx;
  const belt = B(len, 0.15, 1.0, color, x, 0.75, z); root.add(belt);
  [-1, 1].forEach(s => root.add(B(0.2, 0.75, 1.0, '#8a8f99', x + s * (len / 2 - 0.2), 0.37, z)));
  const goods = items.map((mk, i) => { const m = mk(); m.position.set(x - len / 2 + (i + 0.5) * (len / items.length), 1.0, z); root.add(m); return m; });
  let running = false;
  anim.push((dt) => { if (!running) return; goods.forEach(g => { g.position.x += dt * 1.2; if (g.position.x > x + len / 2 - 0.3) g.position.x = x - len / 2 + 0.3; }); });
  addBox(x, z, len, 1.1);
  return { set: (v) => { running = v; } };
}
const giftMk = (c) => () => { const g = new THREE.Group(); g.add(B(0.45, 0.45, 0.45, c, 0, 0, 0)); g.add(B(0.47, 0.08, 0.1, '#F6D77B', 0, 0, 0)); g.add(B(0.1, 0.08, 0.47, '#F6D77B', 0, 0.0, 0)); return g; };

const DECOR = {
  N1(ctx) {
    const { root, anim, addBox, addCircle } = ctx;
    const conv = conveyor(ctx, 0, -2.0, 7, ['#A94043', '#527DAD', '#355D48', '#D5AC68', '#8059AB'].map(giftMk));
    // établis
    [[-4.5, 1.8], [4.5, 1.8]].forEach(([x, z]) => { root.add(B(2, 0.12, 1, '#A9744F', x, 0.9, z)); [-0.8, 0.8].forEach(dx => root.add(B(0.12, 0.9, 0.9, '#896347', x + dx, 0.45, z))); root.add(S(0.22, '#D78895', x - 0.3, 1.15, z)); root.add(B(0.4, 0.3, 0.3, '#70D8C8', x + 0.4, 1.1, z)); addBox(x, z, 2, 1); });
    // machine à engrenages murale
    const gears = [[-1.2, 2.6, 0.8], [0.3, 3.0, 0.55], [1.5, 2.4, 0.7]].map(([x, y, r], i) => { const g = new THREE.Mesh(new THREE.TorusGeometry(r, 0.15, 6, 10), mat(i % 2 ? '#D5AC68' : '#896347', { flatShading: true })); g.position.set(x, y, -5.7); root.add(g); return g; });
    // petit train sur rails circulaires
    const track = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.05, 4, 30), mat('#5a4a3a')); track.rotation.x = Math.PI / 2; track.position.set(0, 0.06, 2.2); root.add(track);
    const train = new THREE.Group(); [0, 1, 2].forEach(i => { const c = B(0.35, 0.28, 0.5, ['#A94043', '#527DAD', '#D5AC68'][i], 0, 0.2, 0); c.userData.i = i; train.add(c); }); root.add(train);
    let on = false;
    anim.push((dt, t) => { if (on) gears.forEach((g, i) => g.rotation.z += dt * (i % 2 ? -1.5 : 1.2)); train.children.forEach(c => { const a = (on ? t * 1.2 : 0.4) - c.userData.i * 0.45; c.position.set(Math.cos(a) * 1.2, 0.2, 2.2 + Math.sin(a) * 1.2); c.rotation.y = -a; }); });
    // étagère de jouets
    root.add(B(3, 2.4, 0.6, '#A9744F', -5.8, 1.2, -5.4)); for (let i = 0; i < 6; i++) root.add(S(0.18, ['#A94043', '#527DAD', '#F6D77B', '#6CC28A', '#D78895', '#8059AB'][i], -6.9 + i * 0.45, 0.8 + (i % 2) * 0.8, -5.2));
    addCircle(0, 2.2, 1.4);
    return { anchors: { train: { at: [0, 2.2], h: 1.2, approach: [0, 4.0] }, machine: { at: [0.3, -5.6], h: 3.9, approach: [0.3, -3.6] } }, idle: { x: 3, z: -0.2, ry: 0.4 }, workers: [{ x: -4.5, z: 2.7, ry: Math.PI, mode: 'work' }, { x: 4.5, z: 2.7, ry: Math.PI, mode: 'work' }, { path: [{ x: -2.8, z: -1.1 }, { x: 2.8, z: -1.1, pause: 1.2, mode: 'idle' }], carryMode: 'carry' }], setRestored: (v) => { on = v; conv.set(v); } };
  },
  G1(ctx) {
    const { root, anim, addCircle } = ctx;
    const glass = [];
    ['#A94043', '#527DAD', '#D5AC68', '#355D48', '#8059AB'].forEach((c, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.9), new THREE.MeshLambertMaterial({ color: '#6d7480', emissive: c, emissiveIntensity: 0 })); p.position.set(-5 + i * 2.5, 2.6, -5.83); root.add(p); glass.push({ p, c }); });
    [[-6.5, -2], [6.5, -2], [-6.5, 2.5], [6.5, 2.5]].forEach(([x, z]) => { root.add(C(0.4, 0.5, 4, '#BFE9F3', x, 2, z, 10, { transparent: true, opacity: 0.85 })); addCircle(x, z, 0.5); });
    const sculpt = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8), mat('#9DD8E8', { transparent: true, opacity: 0.85, flatShading: true })); sculpt.position.set(-2.5, 1.4, 1.5); root.add(sculpt); root.add(C(0.6, 0.7, 0.6, '#DCEBF5', -2.5, 0.3, 1.5)); addCircle(-2.5, 1.5, 0.8);
    const mirror = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.12, 8, 30), mat('#D5AC68')); mirror.position.set(3, 1.6, 1.8); root.add(mirror);
    const mirrorFace = new THREE.Mesh(new THREE.CircleGeometry(1.05, 30), mat('#cfd8e6', { emissive: '#9DD8E8', emissiveIntensity: 0 })); mirrorFace.position.set(3, 1.6, 1.79); root.add(mirrorFace);
    const sparks = []; for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.07), new THREE.MeshBasicMaterial({ color: '#DCEBF5' })); s.visible = false; root.add(s); sparks.push(s); }
    let on = false;
    anim.push((dt, t) => { sculpt.rotation.y = t * (on ? 0.6 : 0.05); sparks.forEach((s, i) => { s.visible = on; const a = t * 0.8 + i; s.position.set(Math.cos(a) * 4, 1 + ((t * 0.3 + i * 0.13) % 1) * 3, Math.sin(a * 1.3) * 3); }); });
    return { idle: { x: 1, z: -1.5, ry: 0 }, workers: [{ x: -2.5, z: 2.6, ry: Math.PI, mode: 'work' }, { x: 4.2, z: 1.0, ry: -1.2, mode: 'wave' }], setRestored: (v) => { on = v; glass.forEach(g => { g.p.material.emissiveIntensity = v ? 0.9 : 0; g.p.material.color.set(v ? '#ffffff' : '#6d7480'); }); mirrorFace.material.emissiveIntensity = v ? 0.6 : 0; } };
  },
  N2(ctx) {
    const { root, anim, addBox } = ctx;
    const flasks = [];
    [[-4, 1.5], [0, 1.6], [4, 1.5]].forEach(([x, z], k) => { root.add(B(2.2, 0.12, 1.1, '#F4F1F8', x, 0.95, z)); [-0.9, 0.9].forEach(dx => root.add(B(0.1, 0.95, 1, '#8059AB', x + dx, 0.47, z))); addBox(x, z, 2.2, 1.1); [-0.6, 0, 0.6].forEach((dx, j) => { const col = ['#70D8C8', '#F6D77B', '#D78895'][(j + k) % 3]; root.add(C(0.13, 0.18, 0.45, '#ffffff', x + dx, 1.25, z, 10, { transparent: true, opacity: 0.4 })); const liq = C(0.12, 0.17, 0.25, col, x + dx, 1.15, z, 10, { emissive: col, emissiveIntensity: 0 }); root.add(liq); flasks.push(liq); }); });
    const bubbles = []; for (let i = 0; i < 12; i++) { const b = S(0.06, '#ffffff', 0, 0, 0, { transparent: true, opacity: 0.7 }); b.visible = false; root.add(b); bubbles.push(b); }
    // tableau noir 3x + 2
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#2f4a3c'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#F7EAD4'; g.font = '72px Cambria Math, serif'; g.fillText('3x + 2', 120, 120); g.font = '40px Cambria Math, serif'; g.fillText('x = 4 → 14 ★', 120, 200);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), new THREE.MeshBasicMaterial({ map: tex })); board.position.set(0, 2.6, -5.83); root.add(board);
    // bobine magique
    const coil = C(0.25, 0.35, 1.8, '#8a8f99', 6.2, 0.9, -1.5); root.add(coil); const orb = S(0.35, '#C5A3ED', 6.2, 2, -1.5, { emissive: '#8059AB', emissiveIntensity: 0.1 }); root.add(orb);
    let on = false;
    anim.push((dt, t) => { flasks.forEach(f => f.material.emissiveIntensity = on ? 0.6 : 0); orb.material.emissiveIntensity = on ? 0.6 + Math.sin(t * 9) * 0.3 : 0.05; bubbles.forEach((b, i) => { b.visible = on; const k = (t * 0.6 + i / 12) % 1; const fx = [-4.6, -4, -3.4, -0.6, 0, 0.6, 3.4, 4, 4.6][i % 9]; b.position.set(fx, 1.4 + k * 1.6, [1.5, 1.6, 1.5][Math.floor((i % 9) / 3)]); b.scale.setScalar(1 - k * 0.6); }); });
    return { idle: { x: 2.5, z: -2.5, ry: 0.3 }, workers: [{ x: -4, z: 2.5, ry: Math.PI, mode: 'stir' }, { x: 4, z: 2.5, ry: Math.PI, mode: 'stir' }, { x: 0, z: -3.2, ry: Math.PI, mode: 'work' }], setRestored: (v) => { on = v; } };
  },
  G2(ctx) {
    const { root, anim, addBox } = ctx;
    const shapes = [new THREE.BoxGeometry(0.6, 0.6, 0.6), new THREE.CylinderGeometry(0.3, 0.3, 0.7, 20), new THREE.CylinderGeometry(0.38, 0.38, 0.6, 3), new THREE.CylinderGeometry(0.35, 0.35, 0.55, 6)];
    const conv = conveyor(ctx, 0, -2.2, 7, [0, 1, 2, 3, 0].map(i => () => new THREE.Mesh(shapes[i], mat(['#A94043', '#527DAD', '#D5AC68', '#8059AB'][i]))));
    [[-4.5, 1.8], [4.5, 1.8]].forEach(([x, z]) => { root.add(B(2.2, 0.12, 1.1, '#F7EAD4', x, 0.9, z)); [-0.9, 0.9].forEach(dx => root.add(B(0.1, 0.9, 1, '#C58D62', x + dx, 0.45, z))); addBox(x, z, 2.2, 1.1); root.add(C(0.15, 0.15, 1, '#D78895', x - 0.5, 1.1, z).rotateZ(Math.PI / 2)); });
    // pile de cadeaux (grandit quand restauré)
    const pile = []; for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(shapes[i % 4], mat(['#A94043', '#355D48', '#527DAD', '#D5AC68', '#D78895'][i % 5])); m.position.set(5.8 + (i % 3) * 0.7 - 0.7, 0.3 + Math.floor(i / 3) * 0.68, 2.8); root.add(m); pile.push(m); }
    addBox(5.8, 2.8, 2.2, 0.9);
    // cartons en vrac (en panne)
    const mess = []; for (let i = 0; i < 6; i++) { const m = B(0.6, 0.06, 0.8, '#E3C29B', -1.5 + i * 0.6, 0.04, 2.6 + (i % 2) * 0.4); m.rotation.y = i; root.add(m); mess.push(m); }
    let on = false;
    anim.push(() => { pile.forEach((m, i) => { m.visible = on || i < 3; }); mess.forEach(m => m.visible = !on); });
    return { idle: { x: -1, z: 1.5, ry: 0.6 }, workers: [{ x: -4.5, z: 2.7, ry: Math.PI, mode: 'work' }, { x: 4.5, z: 2.7, ry: Math.PI, mode: 'knead' }, { path: [{ x: -2.5, z: -1.2 }, { x: 4.6, z: 1.9, pause: 1, mode: 'idle' }], carryMode: 'carry' }], setRestored: (v) => { on = v; conv.set(v); } };
  },
  N3(ctx) {
    const { root, anim, addCircle } = ctx;
    const vat = C(1.2, 1.0, 1.2, '#8a8f99', -3, 0.6, 1); root.add(vat); addCircle(-3, 1, 1.3);
    const choco = C(1.12, 1.12, 0.05, '#6b3b26', -3, 1.18, 1, 24); root.add(choco);
    const swirl = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 6, 20), mat('#8a5236')); swirl.rotation.x = Math.PI / 2; swirl.position.set(-3, 1.22, 1); root.add(swirl);
    // fontaine à chocolat
    const fountain = new THREE.Group(); fountain.position.set(3, 0, 1); root.add(fountain);
    [[0.9, 0.2], [0.65, 0.9], [0.42, 1.5], [0.22, 2.0]].forEach(([r, y]) => fountain.add(C(r, r, 0.12, '#D5AC68', 0, y, 0)));
    const flow = C(0.5, 0.9, 1.8, '#7a4128', 0, 1.1, 0, 20, { transparent: true, opacity: 0.0 }); fountain.add(flow);
    addCircle(3, 1, 1);
    const conv = conveyor(ctx, 0, -2.2, 7, [0, 1, 2, 3, 4, 5].map(() => () => B(0.6, 0.1, 0.4, '#5a2f1c', 0, 0, 0)), '#C58D62');
    let on = false;
    anim.push((dt, t) => { swirl.rotation.z += on ? dt * 2 : 0; choco.material.color.set(on ? '#6b3b26' : '#5a4a44'); flow.material.opacity = on ? 0.75 : 0; flow.rotation.y = t; });
    return { idle: { x: 0.5, z: 2.5, ry: 0 }, workers: [{ x: -3, z: 2.4, ry: Math.PI, mode: 'stir' }, { x: 1.6, z: 1.2, ry: Math.PI / 2, mode: 'work' }, { path: [{ x: -2.5, z: -1.1 }, { x: 2.8, z: -1.1, pause: 1, mode: 'idle' }], carryMode: 'carry' }], setRestored: (v) => { on = v; conv.set(v); } };
  },
  D1(ctx) {
    const { root, anim, addBox } = ctx;
    // four
    root.add(B(2.4, 2.4, 1.4, '#C58D62', 4.6, 1.2, -4.6)); root.add(B(2.6, 0.3, 1.6, '#896347', 4.6, 2.55, -4.6));
    const mouth = B(1.4, 0.9, 0.05, '#2b2433', 4.6, 1.2, -3.88, { emissive: '#ff8a2a', emissiveIntensity: 0 }); root.add(mouth);
    const fire = new THREE.PointLight('#ff9a40', 0, 6, 1.5); fire.position.set(4.6, 1.2, -3.2); root.add(fire);
    root.add(C(0.25, 0.25, 1.4, '#8a7a6a', 5.4, 3.3, -4.6)); addBox(4.6, -4.6, 2.6, 1.6);
    // table de pâtisserie avec pâte et biscuits
    root.add(B(3, 0.14, 1.4, '#F4D6AD', -2, 0.95, 0.6)); [-1.3, 1.3].forEach(dx => root.add(B(0.12, 0.95, 1.2, '#A9744F', -2 + dx, 0.47, 0.6))); addBox(-2, 0.6, 3, 1.4);
    const dough = S(0.4, '#F6E1C0', -2.6, 1.1, 0.6); dough.scale.set(1.4, 0.45, 1); root.add(dough);
    const roller = C(0.08, 0.08, 1, '#C58D62', -1.6, 1.1, 0.6); roller.rotation.z = Math.PI / 2; root.add(roller);
    // plaques de biscuits qui se remplissent
    const tray = B(1.6, 0.06, 1, '#9aa3ad', 1.8, 0.95, 0.6); root.add(tray); root.add(B(1.7, 0.95, 1.1, '#A9744F', 1.8, 0.46, 0.6)); addBox(1.8, 0.6, 1.7, 1.1);
    const cookies = []; for (let i = 0; i < 12; i++) { const c = C(0.12, 0.12, 0.05, '#D9A45F', 1.25 + (i % 4) * 0.37, 1.01, 0.3 + Math.floor(i / 4) * 0.3, 12); c.visible = false; root.add(c); cookies.push(c); }
    // sacs de farine
    [[-6.5, -4.5], [-6, -3.6]].forEach(([x, z]) => { const s = S(0.5, '#F7F4EE', x, 0.45, z); s.scale.set(1, 1.2, 0.8); root.add(s); });
    let on = false, n = 0, acc = 0;
    anim.push((dt, t) => { mouth.material.emissiveIntensity = on ? 0.8 + Math.sin(t * 6) * 0.15 : 0; fire.intensity = on ? 8 + Math.sin(t * 7) * 2 : 0; roller.position.x = -1.6 + (on ? Math.sin(t * 3) * 0.35 : 0); if (on) { acc += dt; if (acc > 1.4) { acc = 0; n = (n + 1) % 13; cookies.forEach((c, i) => c.visible = i < n); } } else cookies.forEach(c => c.visible = false); });
    return { anchors: { oven: { at: [4.6, -4.6], h: 3.1, approach: [4.6, -3.0] }, scale: { at: [1.8, 0.6], h: 1.6, approach: [1.8, 1.9] } }, idle: { x: 2.8, z: -2.5, ry: -0.4 }, workers: [{ x: -2.3, z: 1.6, ry: Math.PI, mode: 'knead' }, { path: [{ x: 1.8, z: 1.6, pause: 0.8, mode: 'work' }, { x: 4.6, z: -3.1, pause: 1.2, mode: 'carry' }], carryMode: 'carry' }], setRestored: (v) => { on = v; } };
  },
  G3(ctx) {
    const { root, anim, addBox } = ctx;
    [[-5, 2.5], [-3.6, 2.7], [5.4, 2.6]].forEach(([x, z]) => { root.add(B(1.2, 0.8, 0.8, '#E8C76A', x, 0.4, z)); addBox(x, z, 1.2, 0.8); });
    // charpente triangulaire
    const beamM = mat('#896347');
    const tri = new THREE.Group(); tri.position.set(0, 0, -4.8); root.add(tri);
    [[-2, 0, 0, 3.2], [2, 0, 0, 3.2], [-2, 0, 2, 0]].forEach(([x1, y1, x2, y2]) => { const len = Math.hypot(x2 - x1, y2 - y1); const b = new THREE.Mesh(new THREE.BoxGeometry(len, 0.2, 0.2), beamM); b.position.set((x1 + x2) / 2, (y1 + y2) / 2 + 0.2, 0); b.rotation.z = Math.atan2(y2 - y1, x2 - x1); tri.add(b); });
    const deer = new THREE.Group(); deer.position.set(3, 0, 0); root.add(deer);
    const body = S(0.6, '#A9744F', 0, 0.9, 0); body.scale.set(0.8, 0.8, 1.4); deer.add(body); const hd = S(0.35, '#A9744F', 0, 1.5, 0.8); deer.add(hd); deer.add(S(0.08, '#E05454', 0, 1.45, 1.13, { emissive: '#601010' }));
    [-1, 1].forEach(s => { const a = C(0.04, 0.05, 0.6, '#F4D6AD', 0.18 * s, 1.95, 0.75); a.rotation.z = -0.4 * s; deer.add(a); });
    for (const [x, z] of [[-.25, .45], [.25, .45], [-.25, -.45], [.25, -.45]]) deer.add(C(0.07, 0.06, 0.8, '#6b4a33', x, 0.4, z));
    addBox(3, 0, 1.4, 2.2);
    let on = false;
    anim.push((dt, t) => { tri.rotation.z = on ? 0 : 0.12; hd.position.y = 1.5 + (on ? Math.sin(t * 3) * 0.05 : -0.2); });
    return { anchors: { beams: { at: [0, -4.8], h: 3.6, approach: [0, -3.4] } }, idle: { x: -1.5, z: 0.5, ry: 0.5 }, workers: [{ x: 3, z: 1.9, ry: Math.PI, mode: 'work' }, { x: -4.3, z: 1.6, ry: Math.PI, mode: 'carry' }], setRestored: (v) => { on = v; } };
  },
};
