// Construction du village 3D (diorama), colliders, interactions et animations d'ambiance.
import * as THREE from 'three';
import { mat, basic, textTexture } from './materials.js';
import { buildChibi } from '../player/avatar.js';

const TAU = Math.PI * 2;

export function buildWorld(scene, manifest, quality, rng) {
  const W = { colliders: [], buildings: {}, interactables: [], solids: [], updaters: [], npcs: {}, secrets: {}, attractions: {} };
  const Q = quality; // { shadows, particles, detail }
  const addBox = (x, z, w, d, rot = 0) => {
    // AABB englobant (bâtiments orientés : on prend l'enveloppe)
    const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot));
    const hw = (w * c + d * s) / 2, hd = (w * s + d * c) / 2;
    W.colliders.push({ type: 'box', minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd });
  };
  const addCircle = (x, z, r) => W.colliders.push({ type: 'circle', x, z, r });

  // --- Lumières
  const hemi = new THREE.HemisphereLight('#bcd3ff', '#556070', 1.25); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffe7c2', 1.4); sun.position.set(30, 50, 20);
  if (Q.shadows) { sun.castShadow = true; sun.shadow.mapSize.set(Q.detail > 1 ? 2048 : 1024, Q.detail > 1 ? 2048 : 1024); Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, near: 1, far: 140 }); sun.shadow.bias = -0.0008; }
  scene.add(sun);
  W.lights = { hemi, sun };
  scene.fog = new THREE.Fog('#3a4f7a', 55, 120);

  // --- Sol
  const ground = new THREE.Mesh(new THREE.CircleGeometry(95, 48), mat('#EEF4FA')); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.name = 'ground'; scene.add(ground);
  W.ground = ground;
  // collines extérieures
  for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; const r = 58 + (i % 3) * 6; const h = new THREE.Mesh(new THREE.SphereGeometry(10 + (i % 4) * 3, 12, 8), mat('#E3ECF6')); h.position.set(Math.cos(a) * r, -4, Math.sin(a) * r); h.scale.y = 0.6; scene.add(h); }
  // limites du monde
  W.bounds = 39;

  // --- Chemins vers chaque bâtiment
  const pathMat = mat('#D9CDB8');
  const path = (x1, z1, x2, z2, w = 3) => { const len = Math.hypot(x2 - x1, z2 - z1); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), pathMat); m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.atan2(x2 - x1, z2 - z1); m.position.set((x1 + x2) / 2, 0.02, (z1 + z2) / 2); m.receiveShadow = true; scene.add(m); };
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(10, 40), mat('#E2D6C1')); plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.025; plaza.receiveShadow = true; scene.add(plaza);
  const ring = new THREE.Mesh(new THREE.RingGeometry(9.6, 10.2, 40), mat('#C58D62')); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; scene.add(ring);
  manifest.missions.forEach(m => path(0, 0, m.x * 0.82, m.z * 0.82));
  path(0, 0, 0, -27, 4);

  // --- Place de l'Étoile : grand sapin, horloge, fontaine gelée, panneaux
  const bigTree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 2, 8), mat('#6b4a33')); trunk.position.y = 1; bigTree.add(trunk);
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(3.4 - i * 0.7, 2.6, 10), mat(i % 2 ? '#2f5a43' : '#355D48', { flatShading: true })); c.position.y = 2.6 + i * 1.6; c.castShadow = true; bigTree.add(c); }
  const baubleGeo = new THREE.SphereGeometry(0.2, 8, 6);
  ['#A94043', '#D5AC68', '#527DAD', '#C5A3ED', '#F6D77B'].forEach((col, k) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + k; const lvl = (i + k) % 4; const r = 2.9 - lvl * 0.7; const b = new THREE.Mesh(baubleGeo, mat(col, { emissive: col, emissiveIntensity: 0.15 })); b.position.set(Math.cos(a) * r * 0.85, 2.2 + lvl * 1.6, Math.sin(a) * r * 0.85); bigTree.add(b); } });
  // étoile brisée : fragments
  const starPieces = new THREE.Group(); starPieces.position.y = 9.6;
  const starGeo = new THREE.OctahedronGeometry(0.45);
  for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(starGeo, mat('#9b95a8', { emissive: '#000' })); const a = (i / 6) * TAU; p.position.set(Math.cos(a) * 0.9, Math.sin(i) * 0.3, Math.sin(a) * 0.9); p.scale.set(0.6, 1, 0.6); starPieces.add(p); }
  bigTree.add(starPieces);
  const star = new THREE.Mesh(makeStarGeometry(1.1, 0.45, 0.35), mat('#F6D77B', { emissive: '#F6D77B', emissiveIntensity: 0.9 })); star.position.y = 9.9; star.visible = false; bigTree.add(star);
  scene.add(bigTree); addCircle(0, 0, 3.4);
  W.star = star; W.starPieces = starPieces;
  // fontaine gelée
  const fountain = new THREE.Group(); fountain.position.set(6, 0, 5);
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2, 0.7, 20), mat('#C9D6E3')); basin.position.y = 0.35; fountain.add(basin);
  const ice = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.1, 20), mat('#9DD8E8', { transparent: true, opacity: 0.85 })); ice.position.y = 0.72; fountain.add(ice);
  const spout = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.6, 7), mat('#BFE9F3', { transparent: true, opacity: 0.8 })); spout.position.y = 1.5; fountain.add(spout);
  scene.add(fountain); addCircle(6, 5, 2.1);
  // horloge magique
  const clock = new THREE.Group(); clock.position.set(-6, 0, 5);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 4, 8), mat('#40335C')); post.position.y = 2; clock.add(post);
  const clockCanvas = document.createElement('canvas'); clockCanvas.width = 256; clockCanvas.height = 256;
  const clockTex = new THREE.CanvasTexture(clockCanvas); clockTex.colorSpace = THREE.SRGBColorSpace;
  const rimC = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.2, 28), mat('#D5AC68')); rimC.rotation.x = Math.PI / 2; rimC.position.y = 4.4; clock.add(rimC);
  const faceM = new THREE.MeshBasicMaterial({ map: clockTex });
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.1, 28), faceM); face.position.set(0, 4.4, 0.11); clock.add(face);
  const face2 = new THREE.Mesh(new THREE.CircleGeometry(1.1, 28), faceM); face2.position.set(0, 4.4, -0.11); face2.rotation.y = Math.PI; clock.add(face2);
  clock.rotation.y = 0.5;
  scene.add(clock); addCircle(-6, 5, 0.6);
  W.clock = { canvas: clockCanvas, tex: clockTex, last: '' };
  W.drawClock = (text) => {
    if (text === W.clock.last) return; W.clock.last = text;
    const g = clockCanvas.getContext('2d'); g.fillStyle = '#FFFBF3'; g.beginPath(); g.arc(128, 128, 126, 0, TAU); g.fill();
    g.strokeStyle = '#896347'; g.lineWidth = 10; g.stroke(); g.fillStyle = '#243653'; g.font = '64px "Concert One", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 138);
    g.font = '24px "Concert One"'; g.fillText('Noël', 128, 70); clockTex.needsUpdate = true;
  };
  W.drawClock('--:--');
  // panneaux directionnels
  const signPost = new THREE.Group(); signPost.position.set(3.5, 0, -6);
  { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.2, 6), mat('#896347')); pole.position.y = 1.6; signPost.add(pole); }
  manifest.missions.slice(0, 5).forEach((m, i) => {
    const t = textTexture(m.building, { w: 512, h: 96, size: 44 });
    const s = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.38, 0.06), [mat('#896347'), mat('#896347'), mat('#896347'), mat('#896347'), new THREE.MeshLambertMaterial({ map: t }), new THREE.MeshLambertMaterial({ map: t })]);
    s.position.y = 2.9 - i * 0.45; s.rotation.y = -Math.atan2(m.z + 6, m.x - 3.5); signPost.add(s);
  });
  scene.add(signPost); addCircle(3.5, -6, 0.4);

  // --- Bâtiments des missions
  const kinds = {
    N1: { body: '#A94043', roof: '#6b4a33', w: 8, d: 7, h: 4.2, deco: 'gears' },
    G1: { body: '#BFE3F0', roof: '#527DAD', w: 8, d: 7, h: 5, deco: 'ice' },
    N2: { body: '#8059AB', roof: '#40335C', w: 7, d: 6, h: 4.2, deco: 'lab' },
    G2: { body: '#F0A04B', roof: '#A94043', w: 8, d: 7, h: 4, deco: 'gifts' },
    N3: { body: '#80513C', roof: '#D78895', w: 7.5, d: 6.5, h: 4, deco: 'choc' },
    D1: { body: '#F4D6AD', roof: '#C58D62', w: 7, d: 6, h: 3.8, deco: 'ginger' },
    G3: { body: '#896347', roof: '#355D48', w: 9, d: 7, h: 4, deco: 'barn' },
  };
  for (const m of manifest.missions) {
    const k = kinds[m.id] || kinds.N1;
    const rot = Math.atan2(-m.x, -m.z);
    const b = makeBuilding(m, k, rot, Q);
    scene.add(b.group);
    addBox(m.x, m.z, k.w, k.d, rot);
    const dist = k.d / 2 + 1.4;
    const door = { x: m.x + Math.sin(rot) * dist, z: m.z + Math.cos(rot) * dist };
    W.buildings[m.id] = { ...b, door, rot, def: m };
    W.solids.push(b.body, b.roof);
    W.interactables.push({ id: 'door-' + m.id, kind: 'door', mission: m.id, x: door.x, z: door.z, r: 2.4, label: `Entrer : ${m.building}` });
    // PNJ responsable, près de la porte
    const npcDef = manifest.characters[m.npc];
    const npc = makeNpc(npcDef, m.npc);
    const nx = door.x + Math.cos(rot) * 2.4, nz = door.z - Math.sin(rot) * 2.4;
    npc.position.set(nx, 0, nz); npc.rotation.y = rot; scene.add(npc);
    addCircle(nx, nz, 0.6);
    W.npcs[m.npc] = npc;
    W.interactables.push({ id: 'npc-' + m.npc, kind: 'npc', npc: m.npc, mission: m.id, x: nx, z: nz, r: 2.6, label: `Parler à ${npcDef.name}` });
  }

  // Cannelle au centre
  const cannelle = makeNpc(manifest.characters.cannelle, 'cannelle'); cannelle.position.set(-2.5, 0, 6.5); cannelle.rotation.y = Math.PI; scene.add(cannelle); addCircle(-2.5, 6.5, 0.6);
  W.npcs.cannelle = cannelle;
  W.interactables.push({ id: 'npc-cannelle', kind: 'npc', npc: 'cannelle', x: -2.5, z: 6.5, r: 2.6, label: 'Parler à Cannelle' });
  // Pistache inquiet près du centre aussi ? Non : il reste à son labo.

  // --- Hangar du traîneau
  const hangar = new THREE.Group(); hangar.position.set(0, 0, -34);
  const hb = new THREE.Mesh(new THREE.BoxGeometry(13, 6, 8), mat('#6b4a33')); hb.position.y = 3; hb.castShadow = true; hb.receiveShadow = true; hangar.add(hb);
  const hr = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 13.4, 16, 1, false, 0, Math.PI), mat('#A94043')); hr.rotation.z = Math.PI / 2; hr.position.y = 6; hr.scale.set(1, 1, 0.95); hangar.add(hr);
  const hdoor = new THREE.Mesh(new THREE.BoxGeometry(6, 4.6, 0.3), mat('#896347')); hdoor.position.set(0, 2.3, 4.05); hangar.add(hdoor);
  const hsign = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.1), new THREE.MeshLambertMaterial({ map: textTexture('Hangar du traîneau') })); hsign.position.set(0, 5.4, 4.12); hangar.add(hsign);
  const sleigh = makeSleigh(); sleigh.position.set(0, 0, 7); sleigh.rotation.y = 0; hangar.add(sleigh);
  scene.add(hangar); addBox(0, -34, 13, 8); addBox(0, -27, 4.2, 2.6);
  W.solids.push(hb, hr);
  W.hangar = { group: hangar, door: hdoor, sleigh };
  W.interactables.push({ id: 'hangar', kind: 'hangar', x: 0, z: -25, r: 3, label: 'Hangar du traîneau' });

  // --- Forêt (instanciée) et arbres décoratifs
  const treePos = [];
  for (let i = 0; i < 70; i++) { const a = (i / 70) * TAU + (rng() - 0.5) * 0.05; const r = 41 + rng() * 6; treePos.push([Math.cos(a) * r, Math.sin(a) * r, 0.8 + rng() * 0.6]); }
  const scatter = [[-10, 14], [12, -6], [-12, -6], [14, 20], [-6, 30], [20, 30], [-30, 0], [30, -6], [-20, -30], [18, -32], [-36, -30], [-30, -38], [-38, -36], [36, -30], [30, -38], [38, -36], [-38, -2], [-38, -10], [36, 36], [28, 38], [38, 28], [-8, -14], [10, 14]];
  scatter.forEach(([x, z]) => treePos.push([x, z, 0.9 + rng() * 0.4]));
  const cones = [new THREE.ConeGeometry(1.6, 2.2, 8), new THREE.ConeGeometry(1.2, 1.8, 8), new THREE.ConeGeometry(0.8, 1.4, 8)];
  const coneM = mat('#2f5a43', { flatShading: true }), snowM = mat('#F5F9FF');
  const iTrunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.35, 1, 6), mat('#6b4a33'), treePos.length);
  const iCones = cones.map(g => new THREE.InstancedMesh(g, coneM, treePos.length));
  const iSnow = new THREE.InstancedMesh(new THREE.ConeGeometry(0.5, 0.6, 8), snowM, treePos.length);
  const dummy = new THREE.Object3D();
  treePos.forEach(([x, z, s], i) => {
    dummy.position.set(x, 0.5 * s, z); dummy.scale.setScalar(s); dummy.rotation.y = rng() * TAU; dummy.updateMatrix(); iTrunk.setMatrixAt(i, dummy.matrix);
    [1.7, 2.9, 3.9].forEach((y, k) => { dummy.position.set(x, y * s, z); dummy.updateMatrix(); iCones[k].setMatrixAt(i, dummy.matrix); });
    dummy.position.set(x, 4.5 * s, z); dummy.updateMatrix(); iSnow.setMatrixAt(i, dummy.matrix);
    if (Math.hypot(x, z) < 44) addCircle(x, z, 1.1 * s);
  });
  [iTrunk, ...iCones, iSnow].forEach(im => { im.castShadow = Q.shadows; scene.add(im); });

  // --- Lanternes oscillantes
  const lanterns = [];
  const lampPos = [[8, 8], [-8, 8], [8, -8], [-8, -8], [0, -18], [-14, -8], [14, -8], [14, 6], [-14, 6], [-12, 18], [12, 18], [4, 20]];
  const glowM = mat('#F6D77B', { emissive: '#F6D77B', emissiveIntensity: 0.2 });
  lampPos.forEach(([x, z]) => {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3, 6), mat('#2b2433')); p.position.y = 1.5; g.add(p);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.08), mat('#2b2433')); arm.position.set(0.35, 3, 0); g.add(arm);
    const piv = new THREE.Group(); piv.position.set(0.7, 2.95, 0); g.add(piv);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.45, 6), glowM); l.position.y = -0.3; piv.add(l);
    scene.add(g); addCircle(x, z, 0.3); lanterns.push(piv);
  });
  W.lanternMat = glowM;
  W.updaters.push((dt, t) => lanterns.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.5 + i) * 0.12; }));

  // --- Guirlandes lumineuses (apparaissent après N2)
  const bulbs = []; const bulbColors = ['#E05454', '#F6D77B', '#70D8C8', '#C5A3ED', '#6CC28A'];
  for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; bulbs.push([Math.cos(a) * 10, 2.6 + Math.sin(i * 0.9) * 0.15, Math.sin(a) * 10]); }
  const iBulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 6, 4), basic('#ffffff'), bulbs.length);
  bulbs.forEach((p, i) => { dummy.position.set(...p); dummy.scale.setScalar(1); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); iBulbs.setMatrixAt(i, dummy.matrix); iBulbs.setColorAt(i, new THREE.Color(bulbColors[i % 5])); });
  const garlandPosts = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.8, 5), mat('#896347')); p.position.set(Math.cos(a) * 10, 1.4, Math.sin(a) * 10); scene.add(p); garlandPosts.push(p); }
  iBulbs.visible = false; scene.add(iBulbs); W.garlands = iBulbs;

  // --- Décors de quartier
  // Quartier des inventeurs : engrenages et tuyaux, traces d'explosion
  const gears = [];
  [[-20, -14], [-19, -20], [-30, -18], [-10, -20]].forEach(([x, z], i) => { const g = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.25, 6, 10), mat(i % 2 ? '#D5AC68' : '#896347', { flatShading: true })); g.position.set(x, 1.1, z); g.rotation.y = i; scene.add(g); gears.push(g); addCircle(x, z, 1); });
  const scorch = new THREE.Mesh(new THREE.CircleGeometry(2.4, 18), basic('#3a3240', { transparent: true, opacity: 0.35 })); scorch.rotation.x = -Math.PI / 2; scorch.position.set(-9, 0.04, -16); scene.add(scorch);
  const pipe = new THREE.Mesh(new THREE.TorusGeometry(2, 0.22, 6, 16, Math.PI), mat('#8a8f99')); pipe.position.set(-22, 0, -24); scene.add(pipe);
  W.gears = gears;
  // Jardin des glaces : sculptures géométriques
  [[17, -10, 'oct'], [30, -12, 'ico'], [20, -24, 'tet'], [31, -22, 'dod']].forEach(([x, z, k]) => {
    const geo = { oct: new THREE.OctahedronGeometry(1), ico: new THREE.IcosahedronGeometry(1), tet: new THREE.TetrahedronGeometry(1.1), dod: new THREE.DodecahedronGeometry(1) }[k];
    const s = new THREE.Mesh(geo, mat('#9DD8E8', { transparent: true, opacity: 0.85, flatShading: true })); s.position.set(x, 1.4, z); scene.add(s); addCircle(x, z, 1.1);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.4, 8), mat('#DCEBF5')); ped.position.set(x, 0.2, z); scene.add(ped);
    W.updaters.push((dt, t) => { s.rotation.y = t * 0.3; s.position.y = 1.5 + Math.sin(t + x) * 0.1; });
  });
  // Patinoire
  const rink = new THREE.Mesh(new THREE.CircleGeometry(5.5, 32), mat('#BFE9F3', { transparent: true, opacity: 0.9 })); rink.rotation.x = -Math.PI / 2; rink.position.set(15, 0.04, -29); scene.add(rink);
  const rinkBorder = new THREE.Mesh(new THREE.TorusGeometry(5.5, 0.15, 5, 40), mat('#F7EAD4')); rinkBorder.rotation.x = Math.PI / 2; rinkBorder.position.set(15, 0.15, -29); scene.add(rinkBorder);
  W.attractions.rink = { x: 15, z: -29, r: 5.5 };
  // patineurs
  const skaters = [0, 1].map(i => { const s = makeNpc({ look: i ? { species: 6, eyes: 0, face: 1, outfit: 2, hat: 0, scarf: 3 } : { species: 0, skin: 2, hairColor: 7, hair: 5, eyes: 4, face: 0, outfit: 4, hat: 3, hatColor: 5, scarf: 1 } }, 'skater' + i); scene.add(s); return s; });
  W.updaters.push((dt, t) => skaters.forEach((s, i) => { const a = t * 0.6 + i * Math.PI; s.position.set(15 + Math.cos(a) * 3.2, 0, -29 + Math.sin(a) * 3.2); s.rotation.y = -a; }));
  W.skaters = skaters;
  // Quartier des cadeaux : cadeaux géométriques
  const giftShapes = [new THREE.BoxGeometry(1, 1, 1), new THREE.CylinderGeometry(0.5, 0.5, 1, 16), new THREE.CylinderGeometry(0.6, 0.6, 1, 3), new THREE.CylinderGeometry(0.6, 0.6, 1, 6)];
  const giftCols = ['#A94043', '#355D48', '#527DAD', '#D5AC68', '#8059AB', '#D78895'];
  const gifts = [];
  for (let i = 0; i < 12; i++) { const x = 18 + (i % 4) * 2.2, z = 17 + Math.floor(i / 4) * 2; const g = new THREE.Mesh(giftShapes[i % 4], mat(giftCols[i % 6])); g.position.set(x, 0.5, z); g.rotation.y = i; g.castShadow = true; scene.add(g); gifts.push(g); }
  addBox(21.3, 19, 9.5, 6);
  W.gifts = gifts;
  // Rue des gourmandises : maisons en pain d'épices, sucres d'orge
  [[-34, 20], [-30, 26], [-36, 4]].forEach(([x, z]) => { const h = makeGingerHouse(); h.position.set(x, 0, z); h.rotation.y = Math.atan2(-x, -z); scene.add(h); addBox(x, z, 3.2, 3.2); });
  [[-20, 14], [-22, 6], [-12, 26], [-30, 14]].forEach(([x, z]) => { const c = makeCandyCane(); c.position.set(x, 0, z); scene.add(c); addCircle(x, z, 0.3); });
  // Prairie des rennes : enclos, rennes, pont
  const fenceM = mat('#896347');
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const p = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.2, 0.2), fenceM); p.position.set(-4 + Math.cos(a) * 5, 0.6, 32 + Math.sin(a) * 4); scene.add(p); }
  const deer = []; for (let i = 0; i < 3; i++) { const r = makeReindeer(); r.position.set(-4 + (i - 1) * 2, 0, 32 + (i % 2)); scene.add(r); deer.push(r); }
  addBox(-4, 32, 10, 8);
  W.updaters.push((dt, t) => deer.forEach((d, i) => { d.rotation.y = Math.sin(t * 0.3 + i * 2) * 1.5; d.children[0].position.y = 0.9 + Math.abs(Math.sin(t * 2 + i)) * 0.05; }));
  const stream = new THREE.Mesh(new THREE.PlaneGeometry(60, 2.4), mat('#9DD8E8')); stream.rotation.x = -Math.PI / 2; stream.position.set(10, 0.03, 37.5); scene.add(stream);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(3, 0.3, 4), mat('#896347')); bridge.position.set(16, 0.2, 37.5); scene.add(bridge);

  // --- Grande roue (arrêtée au départ)
  const wheel = new THREE.Group(); wheel.position.set(33, 0, 0);
  const wheelRot = new THREE.Group(); wheelRot.position.y = 7; wheel.add(wheelRot);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(5.5, 0.18, 6, 32), mat('#D5AC68')); wheelRot.add(rim);
  const cabins = [];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; const sp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 5.5, 0.1), mat('#F7EAD4')); sp.position.set(Math.cos(a) * 2.75, Math.sin(a) * 2.75, 0); sp.rotation.z = a + Math.PI / 2; wheelRot.add(sp); const cab = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat(giftCols[i % 6])); cab.position.set(Math.cos(a) * 5.5, Math.sin(a) * 5.5 - 0.6, 0); wheelRot.add(cab); cabins.push(cab); }
  [-1, 1].forEach(s => { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.35, 8, 0.35), mat('#896347')); leg.position.set(s * 2, 3.6, 0); leg.rotation.z = s * 0.28; wheel.add(leg); });
  wheel.rotation.y = Math.PI / 2; scene.add(wheel); addBox(33, 0, 2, 6);
  W.attractions.wheel = { group: wheel, rot: wheelRot, cabins, running: false, x: 33, z: 0 };
  W.interactables.push({ id: 'wheel', kind: 'wheel', x: 30.5, z: 0, r: 2.6, label: 'Grande roue' });
  W.updaters.push((dt) => { const wh = W.attractions.wheel; if (wh.running) { wh.rot.rotation.z += dt * 0.25; wh.cabins.forEach(c => { c.rotation.z = -wh.rot.rotation.z; }); } });

  // --- Petit train (boucle)
  const trackR = 36;
  const track = new THREE.Mesh(new THREE.RingGeometry(trackR - 0.6, trackR + 0.6, 96), mat('#8b7b6b')); track.rotation.x = -Math.PI / 2; track.position.y = 0.035; scene.add(track);
  const train = new THREE.Group(); const cars = [];
  for (let i = 0; i < 4; i++) { const c = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 2.4), mat(i === 0 ? '#A94043' : giftCols[(i + 1) % 6])); b.position.y = 0.8; c.add(b); if (i === 0) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.8, 8), mat('#2b2433')); ch.position.set(0, 1.7, 0.6); c.add(ch); } [-1, 1].forEach(s => [-0.8, 0.8].forEach(z => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.15, 10), mat('#2b2433')); w.rotation.z = Math.PI / 2; w.position.set(s * 0.75, 0.3, z); c.add(w); })); train.add(c); cars.push(c); }
  scene.add(train);
  const stops = [0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((a, i) => ({ a, x: Math.cos(a) * (trackR - 2.4), z: Math.sin(a) * (trackR - 2.4), name: ['Est', 'Sud', 'Ouest', 'Nord'][i] }));
  stops.forEach((s, i) => { const p = new THREE.Mesh(new THREE.BoxGeometry(2, 0.2, 1.2), mat('#C58D62')); p.position.set(s.x, 0.1, s.z); p.rotation.y = -s.a; scene.add(p); const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshLambertMaterial({ map: textTexture('Gare ' + s.name, { size: 50 }), side: THREE.DoubleSide })); sign.position.set(s.x, 2, s.z); sign.lookAt(0, 2, 0); scene.add(sign); W.interactables.push({ id: 'stop-' + i, kind: 'trainstop', stop: i, x: s.x, z: s.z, r: 2.2, label: 'Prendre le petit train (gare ' + s.name + ')' }); });
  W.attractions.train = { group: train, cars, angle: 0, r: trackR, stops, speed: 0.12, running: true };
  W.updaters.push((dt) => { const tr = W.attractions.train; if (!tr.running) return; tr.angle = (tr.angle + dt * tr.speed) % TAU; tr.cars.forEach((c, i) => { const a = tr.angle - i * 0.075; c.position.set(Math.cos(a) * tr.r, 0, Math.sin(a) * tr.r); c.rotation.y = -a; }); });

  // --- Zones secrètes (cachées par des bosquets)
  for (const s of manifest.map.secrets) {
    const g = new THREE.Group(); g.position.set(s.x, 0, s.z);
    if (s.id === 'grotte') { const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2), mat('#7d8aa0', { flatShading: true })); rock.position.y = 1.2; rock.scale.set(1.3, 0.8, 1); g.add(rock); for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.5), mat('#C5A3ED', { emissive: '#8059AB', emissiveIntensity: 0.5 })); c.position.set(Math.cos(i) * 2.6, 0.6, Math.sin(i) * 2.6 + 2); g.add(c); } }
    if (s.id === 'sentier') { for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.5, 6), mat('#70D8C8', { emissive: '#70D8C8', emissiveIntensity: 0.6 })); m.position.set(i * 0.8 - 3, 0.25, Math.sin(i) * 1.4); g.add(m); } }
    if (s.id === 'secret-lab') { const b = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 4), mat('#40335C')); b.position.y = 1.5; g.add(b); const d = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.2), mat('#C5A3ED', { emissive: '#8059AB', emissiveIntensity: 0.4 })); d.position.set(2.01, 1.1, 0); d.rotation.y = Math.PI / 2; g.add(d); addBox(s.x, s.z, 4, 4); }
    if (s.id === 'bonshommes') { for (let i = 0; i < 4; i++) { const sm = makeSnowman(); sm.position.set(Math.cos(i * 1.6) * 3, 0, Math.sin(i * 1.6) * 3); sm.rotation.y = i; g.add(sm); } }
    scene.add(g);
    W.secrets[s.id] = { ...s, group: g };
    W.interactables.push({ id: 'secret-' + s.id, kind: 'secret', secret: s.id, x: s.x + (s.id === 'secret-lab' ? 3.4 : 0), z: s.z + (s.id === 'grotte' ? 4.5 : 0), r: 3, label: s.name });
  }

  // --- Objets « automatismes » cachés : clochettes et cadeaux
  const autoSpots = [[4, 3], [-14, -26], [27, -24], [30, 15], [-31, 12], [-10, 26], [10, 31], [-34, -32], [34, -32], [-34, -8], [33, 33], [2, -22], [-21, 2], [20, 2]];
  autoSpots.forEach(([x, z], i) => {
    const isBell = i % 2 === 0;
    const m = isBell ? makeBell() : new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), mat(giftCols[i % 6]));
    m.position.set(x, isBell ? 0.9 : 0.35, z); scene.add(m);
    const it = { id: 'auto-' + i, kind: 'auto', index: i, x, z, r: 1.8, label: isBell ? 'Faire tinter la clochette' : 'Ouvrir le cadeau', mesh: m };
    W.interactables.push(it);
    W.updaters.push((dt, t) => { if (m.visible) { m.rotation.y = t * (isBell ? 0.8 : 0.4); if (isBell) m.rotation.z = Math.sin(t * 3 + i) * 0.15; } });
  });

  // --- Neige animée
  const flakeCount = Q.particles;
  if (flakeCount > 0) {
    const pos = new Float32Array(flakeCount * 3);
    for (let i = 0; i < flakeCount; i++) { pos[i * 3] = (rng() - 0.5) * 90; pos[i * 3 + 1] = rng() * 30; pos[i * 3 + 2] = (rng() - 0.5) * 90; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dot = document.createElement('canvas'); dot.width = dot.height = 32; const dg = dot.getContext('2d'); const grd = dg.createRadialGradient(16, 16, 0, 16, 16, 16); grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(1, 'rgba(255,255,255,0)'); dg.fillStyle = grd; dg.fillRect(0, 0, 32, 32);
    const snow = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffffff', size: 0.28, map: new THREE.CanvasTexture(dot), transparent: true, opacity: 0.95, depthWrite: false }));
    scene.add(snow); W.snow = snow;
    W.updaters.push((dt, t) => { const p = geo.attributes.position.array; for (let i = 0; i < flakeCount; i++) { p[i * 3 + 1] -= dt * (1.2 + (i % 5) * 0.2); p[i * 3] += Math.sin(t + i) * dt * 0.3; if (p[i * 3 + 1] < 0) p[i * 3 + 1] = 30; } geo.attributes.position.needsUpdate = true; });
  }
  // --- Ciel étoilé et aurores
  const starsGeo = new THREE.BufferGeometry(); const sp = new Float32Array(600 * 3);
  for (let i = 0; i < 600; i++) { const th = rng() * TAU, ph = rng() * 0.45 * Math.PI; sp[i * 3] = Math.cos(th) * Math.sin(ph) * 110; sp[i * 3 + 1] = Math.cos(ph) * 110 + 5; sp[i * 3 + 2] = Math.sin(th) * Math.sin(ph) * 110; }
  starsGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const sky = new THREE.Points(starsGeo, new THREE.PointsMaterial({ color: '#fff', size: 0.6, transparent: true, opacity: 0, fog: false, depthWrite: false })); scene.add(sky); W.skyStars = sky;
  const aurora = makeAurora(); scene.add(aurora); W.aurora = aurora;
  W.updaters.push((dt, t) => { aurora.material.uniforms.uTime.value = t; });

  return W;
}

function makeBuilding(m, k, rot, Q) {
  const group = new THREE.Group(); group.position.set(m.x, 0, m.z); group.rotation.y = rot;
  const bodyMat = new THREE.MeshLambertMaterial({ color: k.body });
  const body = new THREE.Mesh(new THREE.BoxGeometry(k.w, k.h, k.d), bodyMat); body.position.y = k.h / 2; body.castShadow = true; body.receiveShadow = true; group.add(body);
  const roofGeo = new THREE.CylinderGeometry(0.01, k.w * 0.78, 3, 4, 1); roofGeo.rotateY(Math.PI / 4);
  const roof = new THREE.Mesh(roofGeo, mat(k.roof, { flatShading: true })); roof.scale.set(1, 1, k.d / k.w); roof.position.y = k.h + 1.5; roof.castShadow = true; group.add(roof);
  const snowCap = new THREE.Mesh(new THREE.CylinderGeometry(0.01, k.w * 0.5, 1, 4, 1), mat('#F5F9FF', { flatShading: true })); snowCap.geometry.rotateY(Math.PI / 4); snowCap.scale.set(1, 1, k.d / k.w); snowCap.position.y = k.h + 2.55; group.add(snowCap);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 0.2), mat('#5a3d2b')); door.position.set(0, 1.2, k.d / 2 + 0.05); group.add(door);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), mat('#D5AC68')); knob.position.set(0.5, 1.2, k.d / 2 + 0.18); group.add(knob);
  const winMat = new THREE.MeshLambertMaterial({ color: '#2d3550', emissive: '#000000' });
  [-1, 1].forEach(s => { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.1), winMat); w.position.set(s * (k.w / 2 - 1.5), k.h * 0.6, k.d / 2 + 0.02); group.add(w); const fr = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.12, 0.12), mat('#F7EAD4')); fr.position.set(s * (k.w / 2 - 1.5), k.h * 0.6 - 0.6, k.d / 2 + 0.05); group.add(fr); });
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.6, 0.7), mat('#7a5a48')); chimney.position.set(k.w * 0.25, k.h + 1.8, -k.d * 0.15); group.add(chimney);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), new THREE.MeshLambertMaterial({ map: textTexture(m.building) })); sign.position.set(0, k.h - 0.1 + 0.55, k.d / 2 + 0.03); group.add(sign);
  // emblème de chapitre
  const emb = new THREE.Mesh(new THREE.CircleGeometry(0.55, 20), new THREE.MeshLambertMaterial({ map: textTexture(m.id, { w: 128, h: 128, size: 60 }) })); emb.position.set(0, k.h + 0.9, k.d / 2 + 0.6); emb.rotation.x = -0.35; group.add(emb);
  // lumière ponctuelle (uniquement niveaux standard/élevé)
  let light = null;
  if (Q.detail >= 1) { light = new THREE.PointLight('#ffcf7a', 0, 10, 1.6); light.position.set(0, 2.2, k.d / 2 + 1.4); group.add(light); }
  // fumée
  const smoke = new THREE.Group(); smoke.position.copy(chimney.position).add(new THREE.Vector3(0, 1, 0)); group.add(smoke);
  const puffs = []; for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), mat('#e8ecf2', { transparent: true, opacity: 0.6 })); p.userData.o = i / 4; smoke.add(p); puffs.push(p); }
  smoke.visible = false;
  // marqueur flottant (cristal)
  const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.45), mat(m.crystal ? m.crystal.color : '#fff', { emissive: m.crystal ? m.crystal.color : '#fff', emissiveIntensity: 0.4 })); marker.position.set(0, k.h + 4.6, 0); group.add(marker);
  const base = new THREE.Color(k.body); const dull = base.clone().lerp(new THREE.Color('#6b7180'), 0.55);
  bodyMat.color.copy(dull);
  let state = 'off';
  const setState = (s) => {
    state = s;
    bodyMat.color.copy(s === 'done' ? base : s === 'progress' ? base.clone().lerp(dull, 0.4) : dull);
    winMat.emissive.set(s === 'done' ? '#ffcf7a' : s === 'progress' ? '#7a5a2a' : '#000000');
    if (light) light.intensity = s === 'done' ? 6 : s === 'progress' ? 1.5 : 0;
    smoke.visible = s === 'done';
    marker.visible = s !== 'done';
    marker.material = mat(m.crystal ? m.crystal.color : '#fff', { emissive: m.crystal ? m.crystal.color : '#fff', emissiveIntensity: s === 'progress' ? 0.9 : 0.4 });
  };
  const update = (dt, t) => {
    if (marker.visible) { marker.rotation.y = t * 1.2; marker.position.y = k.h + 4.6 + Math.sin(t * 2) * 0.25; }
    if (smoke.visible) puffs.forEach(p => { const f = (t * 0.25 + p.userData.o) % 1; p.position.set(Math.sin(f * 6) * 0.3, f * 3, 0); p.scale.setScalar(0.5 + f * 1.2); p.material.opacity = 0.6 * (1 - f); });
  };
  return { group, body, roof, setState, update, getState: () => state };
}

export function makeNpc(def, id, fallbackLook) {
  const look = def.look || fallbackLook || { species: 0, skin: 1, hairColor: 0, hair: 0, eyes: 0, face: 0, outfit: 0, hat: 0, hatColor: 0, scarf: 0, glasses: 0 };
  const ch = buildChibi(look);
  ch.scale.setScalar(0.9);
  ch.userData.npcId = id;
  return ch;
}

function makeStarGeometry(R, r, depth) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + Math.PI / 2; const rr = i % 2 ? r : R; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? s.lineTo(x, y) : s.moveTo(x, y); }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 1 }); g.center(); return g;
}
function makeSleigh() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 3.6), mat('#A94043')); b.position.y = 1.1; g.add(b);
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 0.4), mat('#A94043')); back.position.set(0, 1.9, -1.6); g.add(back);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.15, 3.7), mat('#D5AC68')); trim.position.y = 1.65; g.add(trim);
  [-1, 1].forEach(s => { const r = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.08, 5, 20, Math.PI * 0.6), mat('#D5AC68')); r.rotation.y = Math.PI / 2; r.position.set(s * 1.1, 2.2, 0.2); r.rotation.z = Math.PI * 1.2; g.add(r); });
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.8, 10, 8), mat('#896347')); sack.position.set(0, 2.1, -0.7); g.add(sack);
  const deco = new THREE.Mesh(new THREE.OctahedronGeometry(0.3), mat('#F6D77B', { emissive: '#F6D77B', emissiveIntensity: 0.6 })); deco.position.set(0, 1.4, 1.85); deco.visible = false; g.add(deco); g.userData.deco = deco;
  return g;
}
function makeGingerHouse() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.BoxGeometry(3, 2.2, 3), mat('#C58D62')); b.position.y = 1.1; g.add(b);
  const r = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.6, 4), mat('#F7EAD4')); r.position.y = 3; r.rotation.y = Math.PI / 4; g.add(r);
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 4), mat(['#D78895', '#A6C7A8', '#F6D77B'][i % 3])); c.position.set(-1.2 + i * 0.48, 2.25, 1.55); g.add(c); }
  return g;
}
function makeCandyCane() {
  const g = new THREE.Group();
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.4, 8), mat(i % 2 ? '#A94043' : '#FFFFFF')); s.position.y = 0.2 + i * 0.4; g.add(s); }
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.15, 6, 10, Math.PI), mat('#A94043')); hook.position.set(0.35, 2.4, 0); g.add(hook);
  return g;
}
function makeReindeer() {
  const g = new THREE.Group(); const body = new THREE.Group(); g.add(body);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.6, 10, 8), mat('#A9744F')); b.scale.set(0.8, 0.8, 1.4); body.add(b); body.position.y = 0.9;
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), mat('#A9744F')); h.position.set(0, 0.6, 0.8); body.add(h);
  [-1, 1].forEach(s => { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.6, 5), mat('#F4D6AD')); a.position.set(0.18 * s, 1.05, 0.75); a.rotation.z = -0.4 * s; body.add(a); });
  for (const [x, z] of [[-.25, .45], [.25, .45], [-.25, -.45], [.25, -.45]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.8, 6), mat('#6b4a33')); l.position.set(x, -0.5, z); body.add(l); }
  return g;
}
function makeSnowman() {
  const g = new THREE.Group();
  [[0.7, 0.6], [0.5, 1.6], [0.35, 2.3]].forEach(([r, y]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat('#ffffff')); s.position.y = y; g.add(s); });
  const n = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.35, 6), mat('#F0A04B')); n.rotation.x = Math.PI / 2; n.position.set(0, 2.3, 0.45); g.add(n);
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.4, 10), mat('#2b2433')); hat.position.y = 2.75; g.add(hat);
  return g;
}
function makeBell() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.4, 0.6, 12, 1, true), mat('#D5AC68', { side: THREE.DoubleSide, emissive: '#5a4510', emissiveIntensity: 0.4 })); g.add(b);
  const k = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 4), mat('#896347')); k.position.y = -0.3; g.add(k);
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.05, 5, 10), mat('#A94043')); bow.position.y = 0.38; g.add(bow);
  return g;
}
function makeAurora() {
  const geo = new THREE.CylinderGeometry(90, 90, 26, 48, 1, true, -0.9, 2.6);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    uniforms: { uTime: { value: 0 }, uAlpha: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform float uTime; uniform float uAlpha; varying vec2 vUv; void main(){ float w = sin(vUv.x*18.0+uTime*0.4)*0.5+0.5; float band = smoothstep(0.0,0.5,vUv.y)*smoothstep(1.0,0.55,vUv.y); vec3 c = mix(vec3(0.44,0.85,0.78), vec3(0.5,0.35,0.67), vUv.y + 0.2*sin(vUv.x*6.0+uTime*0.2)); gl_FragColor = vec4(c, band*(0.35+0.45*w)*uAlpha); }',
  });
  const a = new THREE.Mesh(geo, m); a.position.set(0, 34, 0); return a;
}
