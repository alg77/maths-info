// Lutins chibi modulaires (humains ou animaux) construits à partir de primitives : aucun fichier 3D externe.
// Les cheveux n'entourent jamais le visage (segments de sphère ouverts à l'avant) et le visage est une
// décalcomanie peinte sur une portion de sphère, pour un rendu kawaii propre de face comme de profil.
import * as THREE from 'three';
import { mat } from '../rendering/materials.js';

export const SPECIES = {
  lutin: { label: 'Lutin', fur: null },
  shiba: { label: 'Shiba', fur: '#E39A55', light: '#FBEBD6', ear: 'pointy', tail: 'curl' },
  pandaroux: { label: 'Panda roux', fur: '#C45A2A', light: '#FFF6EA', dark: '#5A2A18', ear: 'round-tri', tail: 'ringed' },
  lapin: { label: 'Lapin', fur: '#F4ECE4', light: '#FFFFFF', inner: '#F2B8C6', ear: 'long', tail: 'pom' },
  chat: { label: 'Chat', fur: '#A7A3B5', light: '#F4F1F8', inner: '#F2B8C6', ear: 'pointy', tail: 'long' },
  ours: { label: 'Ours polaire', fur: '#F7F8FB', light: '#FFFFFF', ear: 'round', tail: 'pom' },
  panda: { label: 'Panda', fur: '#F9F9F7', light: '#FFFFFF', dark: '#2E2B33', ear: 'round-dark', tail: 'pom' },
};
const SPECIES_KEYS = Object.keys(SPECIES);

export const AVATAR_OPTIONS = {
  species: SPECIES_KEYS,
  skin: ['#FBE3D0', '#F2C9A5', '#DDA67C', '#B97E54', '#8C5A3A', '#5E3B27'],
  hairColor: ['#3B2A20', '#7A4A2A', '#D9A441', '#F1E2B8', '#C44D4F', '#8059AB', '#2C2C3A', '#E89AB0'],
  hair: ['court', 'carré', 'couettes', 'chignon', 'bouclé', 'longs'],
  eyes: ['#3B2A20', '#355D48', '#527DAD', '#7A5230', '#8059AB'],
  face: ['sourire', 'joyeux', 'malicieux', 'timide'],
  outfit: ['#A94043', '#355D48', '#527DAD', '#8059AB', '#D78895', '#C58D62', '#243653'],
  hat: ['bonnet de Noël', 'chapeau de lutin', 'couronne de houx', 'cache-oreilles', 'aucun'],
  hatColor: ['#C8343B', '#355D48', '#D78895', '#8059AB', '#D5AC68', '#527DAD'],
  scarf: ['#D5AC68', '#F7EAD4', '#A94043', '#70D8C8', '#C5A3ED', 'aucune'],
  glasses: ['aucune', 'rondes', 'étoiles'],
};
// Options qui n'ont de sens que pour les lutins humains
export const HUMAN_ONLY = ['skin', 'hair', 'hairColor'];
export const PRESETS = [
  { species: 0, skin: 1, hairColor: 2, hair: 2, eyes: 2, face: 0, outfit: 0, hat: 0, hatColor: 0, scarf: 0, glasses: 0 },
  { species: 1, eyes: 0, face: 1, outfit: 1, hat: 0, hatColor: 0, scarf: 1, glasses: 0 },
  { species: 2, eyes: 0, face: 0, outfit: 3, hat: 0, hatColor: 0, scarf: 0, glasses: 0 },
  { species: 0, skin: 4, hairColor: 6, hair: 4, eyes: 3, face: 1, outfit: 2, hat: 1, hatColor: 1, scarf: 2, glasses: 1 },
  { species: 3, eyes: 2, face: 3, outfit: 4, hat: 0, hatColor: 0, scarf: 4, glasses: 0 },
  { species: 4, eyes: 1, face: 2, outfit: 6, hat: 2, hatColor: 0, scarf: 3, glasses: 2 },
  { species: 0, skin: 0, hairColor: 4, hair: 5, eyes: 4, face: 0, outfit: 5, hat: 0, hatColor: 0, scarf: 1, glasses: 0 },
  { species: 6, eyes: 0, face: 1, outfit: 0, hat: 0, hatColor: 0, scarf: 0, glasses: 0 },
  { species: 5, eyes: 0, face: 0, outfit: 2, hat: 2, hatColor: 0, scarf: 3, glasses: 0 },
  { species: 0, skin: 3, hairColor: 0, hair: 1, eyes: 0, face: 3, outfit: 3, hat: 0, hatColor: 2, scarf: 4, glasses: 1 },
];
export function randomAvatar(rnd = Math.random) {
  const o = {}; for (const k in AVATAR_OPTIONS) o[k] = Math.floor(rnd() * AVATAR_OPTIONS[k].length);
  if (o.hat === 3 && o.species !== 0) o.hat = 0;
  return o;
}
const pickOpt = (opts, k) => { const L = AVATAR_OPTIONS[k]; const i = opts[k] ?? 0; return L[((i % L.length) + L.length) % L.length]; };

// ---------------------------------------------------------------- visage (texture)
const faceCache = new Map();
function faceTexture(spKey, style, eyeColor, skin) {
  const key = [spKey, style, eyeColor, skin].join('|');
  if (faceCache.has(key)) return faceCache.get(key);
  const sp = SPECIES[spKey];
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  // La texture couvre une bande frontale de la tête : x = gauche→droite, y = haut→bas.
  const cx = 256, ey = 118;
  if (sp.fur) {
    // marques et museau peints
    if (spKey === 'shiba') { g.fillStyle = sp.light; g.beginPath(); g.ellipse(cx, 190, 150, 92, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(cx - 70, 74, 16, 11, 0, 0, Math.PI * 2); g.ellipse(cx + 70, 74, 16, 11, 0, 0, Math.PI * 2); g.fill(); }
    if (spKey === 'pandaroux') { g.fillStyle = sp.light; g.beginPath(); g.ellipse(cx, 196, 120, 74, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(cx - 72, 70, 24, 15, 0, 0, Math.PI * 2); g.ellipse(cx + 72, 70, 24, 15, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = sp.dark; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(cx + s * 62, 150); g.quadraticCurveTo(cx + s * 70, 200, cx + s * 52, 240); g.lineTo(cx + s * 40, 236); g.quadraticCurveTo(cx + s * 56, 196, cx + s * 48, 152); g.fill(); }); }
    if (spKey === 'panda') { g.fillStyle = sp.dark; [-1, 1].forEach(s => { g.save(); g.translate(cx + s * 70, ey + 6); g.rotate(s * -0.5); g.beginPath(); g.ellipse(0, 0, 46, 36, 0, 0, Math.PI * 2); g.fill(); g.restore(); }); }
    if (spKey === 'chat') { g.strokeStyle = 'rgba(80,70,95,.55)'; g.lineWidth = 7; g.lineCap = 'round'; [-1, 0, 1].forEach(k => { g.beginPath(); g.moveTo(cx + k * 22, 22); g.lineTo(cx + k * 18, 52); g.stroke(); }); }
    if (spKey === 'lapin' || spKey === 'ours' || spKey === 'chat') { g.fillStyle = sp.light; g.beginPath(); g.ellipse(cx, 192, 86, 60, 0, 0, Math.PI * 2); g.fill(); }
  }
  // yeux (grands, brillants)
  const eye = (x) => {
    if (style === 'joyeux') { g.strokeStyle = '#2b2433'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.arc(x, ey + 14, 26, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); return; }
    const onPatch = spKey === 'panda';
    g.fillStyle = '#2b2433'; g.beginPath(); g.ellipse(x, ey, 27, 33, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = eyeColor; g.beginPath(); g.ellipse(x, ey + 7, 19, 23, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1d1822'; g.beginPath(); g.ellipse(x, ey + 7, 9, 12, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 9, ey - 11, 9, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(x + 8, ey + 14, 4.5, 0, Math.PI * 2); g.fill();
    if (style === 'malicieux' && x > cx) { g.fillStyle = sp.fur || skin; g.fillRect(x - 32, ey - 40, 64, 30); }
    if (style === 'timide') { g.strokeStyle = '#2b2433'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 22, ey - 40); g.lineTo(x + 18, ey - 34 + (x > cx ? -6 : 6)); g.stroke(); }
    if (onPatch) { /* l'œil reste lisible sur la tache noire grâce au reflet */ }
  };
  eye(cx - 74); eye(cx + 74);
  // joues
  g.fillStyle = 'rgba(232,130,150,.5)'; g.beginPath(); g.ellipse(cx - 118, 168, 30, 16, 0, 0, Math.PI * 2); g.ellipse(cx + 118, 168, 30, 16, 0, 0, Math.PI * 2); g.fill();
  if (sp.fur) {
    // truffe + bouche en « w »
    g.fillStyle = spKey === 'lapin' ? '#E58FA6' : '#2b2433'; g.beginPath(); g.ellipse(cx, 168, spKey === 'lapin' ? 12 : 17, spKey === 'lapin' ? 9 : 12, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#2b2433'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - 24, 190); g.quadraticCurveTo(cx - 12, 204, cx, 186); g.quadraticCurveTo(cx + 12, 204, cx + 24, 190); g.stroke();
    if (spKey === 'chat' || spKey === 'lapin') { g.lineWidth = 3; g.strokeStyle = 'rgba(60,50,70,.6)'; [-1, 1].forEach(s => [0, 12].forEach(o => { g.beginPath(); g.moveTo(cx + s * 40, 176 + o); g.lineTo(cx + s * 96, 168 + o * 1.6); g.stroke(); })); }
  } else {
    g.strokeStyle = '#8a3b46'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath();
    if (style === 'malicieux') { g.moveTo(cx - 22, 186); g.quadraticCurveTo(cx, 204, cx + 24, 180); }
    else if (style === 'timide') { g.moveTo(cx - 12, 190); g.quadraticCurveTo(cx, 196, cx + 12, 190); }
    else { g.arc(cx, 174, 22, 0.15 * Math.PI, 0.85 * Math.PI); }
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  faceCache.set(key, t); return t;
}

// ---------------------------------------------------------------- géométries partagées
const G = {
  head: new THREE.SphereGeometry(0.56, 28, 20),
  face: new THREE.SphereGeometry(0.566, 28, 14, Math.PI / 2 - 1.15, 2.3, Math.PI * 0.3, Math.PI * 0.42),
  body: new THREE.CylinderGeometry(0.28, 0.46, 0.62, 18),
  limb: new THREE.CapsuleGeometry(0.105, 0.28, 4, 10),
  hand: new THREE.SphereGeometry(0.12, 12, 8),
  foot: new THREE.SphereGeometry(0.15, 12, 8),
  // cheveux : calotte (front compris, s'arrête au-dessus des sourcils) et nuque (ouverte à l'avant)
  cap: new THREE.SphereGeometry(0.6, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.4),
  nape: (bottom) => new THREE.SphereGeometry(0.6, 24, 14, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, Math.PI * 0.25, Math.PI * bottom),
};

function addHair(head, style, hm) {
  const cap = new THREE.Mesh(G.cap, hm); cap.position.y = 0.03; cap.scale.set(1, 1, 1.02); head.add(cap);
  // mèches de frange (petites gouttes sur le front)
  [-0.22, 0, 0.22].forEach((x, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), hm); m.position.set(x, 0.24 - (i === 1 ? 0.02 : 0), 0.47); m.scale.set(1.1, 0.8, 0.6); head.add(m); });
  const nape = (b) => { const n = new THREE.Mesh(G.nape(b), hm); head.add(n); return n; };
  if (style === 'court') nape(0.32);
  if (style === 'carré') { nape(0.5); [-1, 1].forEach(s => { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.32, 4, 8), hm); l.position.set(0.5 * s, -0.12, 0.12); head.add(l); }); }
  if (style === 'couettes') { nape(0.34); [-1, 1].forEach(s => { const p = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), hm); p.position.set(0.6 * s, -0.12, -0.12); p.scale.set(0.8, 1.35, 0.8); head.add(p); const tie = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), mat('#E05470')); tie.position.set(0.55 * s, 0.08, -0.1); head.add(tie); }); }
  if (style === 'chignon') { nape(0.34); const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), hm); b.position.set(0, 0.46, -0.32); head.add(b); }
  if (style === 'bouclé') { nape(0.36); for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + 0.9 + (i / 8) * (Math.PI * 2 - 1.8); const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), hm); b.position.set(-Math.cos(a) * 0.55, 0.05 + Math.sin(i * 1.7) * 0.12, Math.sin(a) * 0.55); head.add(b); } }
  if (style === 'longs') { nape(0.55); const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.5, 4, 12), hm); back.position.set(0, -0.48, -0.32); back.scale.set(1.15, 1, 0.55); head.add(back); }
}

function addAnimalHead(head, spKey, sp) {
  const fur = mat(sp.fur), light = mat(sp.light || sp.fur), inner = mat(sp.inner || sp.light || sp.fur), dark = mat(sp.dark || '#2E2B33');
  const ear = (s) => {
    const g = new THREE.Group(); g.position.set(0.4 * s, 0.38, -0.02); head.add(g);
    if (sp.ear === 'pointy' || sp.ear === 'round-tri') { const e = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, sp.ear === 'pointy' ? 4 : 16), fur); e.rotation.z = -0.35 * s; g.add(e); const i = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 12), spKey === 'pandaroux' ? light : inner); i.position.set(0.01 * s, -0.02, 0.06); i.rotation.z = -0.35 * s; g.add(i); }
    if (sp.ear === 'long') { g.position.y = 0.55; const e = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.5, 4, 10), fur); e.rotation.z = -0.18 * s; e.position.y = 0.18; g.add(e); const i = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.38, 4, 8), inner); i.rotation.z = -0.18 * s; i.position.set(0, 0.18, 0.07); g.add(i); }
    if (sp.ear === 'round' || sp.ear === 'round-dark') { g.position.set(0.36 * s, 0.4, -0.05); const e = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), sp.ear === 'round-dark' ? dark : fur); e.scale.set(1, 1, 0.55); g.add(e); }
  };
  ear(-1); ear(1);
}

function addHat(head, hat, hatColor, isAnimal) {
  const red = mat(hatColor), white = mat('#FBF7F2');
  if (hat === 'bonnet de Noël') {
    const g = new THREE.Group(); g.position.set(0, isAnimal ? 0.4 : 0.3, -0.04); g.rotation.x = -0.12; if (isAnimal) g.scale.setScalar(0.68); head.add(g);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.1, 10, 24), white); rim.rotation.x = Math.PI / 2; g.add(rim);
    const segs = [[0.46, 0.3, 0.34], [0.3, 0.16, 0.3], [0.16, 0.05, 0.26]];
    let y = 0.02, x = 0, rot = 0; const parts = new THREE.Group(); g.add(parts);
    segs.forEach(([r1, r2, h], i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, h, 18), red); m.position.set(x, y + h / 2, 0); m.rotation.z = rot; parts.add(m); y += h * 0.92; x -= 0.04 + i * 0.07; rot += 0.32; });
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), white); pom.position.set(x - 0.12, y - 0.05, 0); g.add(pom);
  } else if (hat === 'chapeau de lutin') {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.95, 18), red); c.position.set(0, 0.68, -0.08); c.rotation.x = -0.25; head.add(c);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat('#F6D77B', { emissive: '#6a5010' })); bell.position.set(0, 1.1, -0.3); head.add(bell);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.07, 8, 22), mat('#F6D77B')); rim.rotation.x = Math.PI / 2; rim.position.y = 0.28; head.add(rim);
  } else if (hat === 'couronne de houx') {
    const ring = new THREE.Group(); ring.position.y = 0.36; head.add(ring);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; const l = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), mat('#2F7A4F')); l.scale.set(1.5, 0.5, 0.8); l.position.set(Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42); l.rotation.y = -a; ring.add(l); if (i % 3 === 0) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat('#D3343B')); b.position.set(Math.cos(a) * 0.45, 0.06, Math.sin(a) * 0.45); ring.add(b); } }
  } else if (hat === 'cache-oreilles' && !isAnimal) {
    [-1, 1].forEach(s => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), red); m.position.set(0.56 * s, -0.02, 0); head.add(m); });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.04, 6, 24, Math.PI), red); band.rotation.y = Math.PI / 2; head.add(band);
  }
}

export function buildChibi(opts, { scale = 1 } = {}) {
  const spKey = pickOpt(opts, 'species'); const sp = SPECIES[spKey]; const isAnimal = !!sp.fur;
  const skinCol = isAnimal ? sp.fur : pickOpt(opts, 'skin');
  const root = new THREE.Group(); const rig = new THREE.Group(); root.add(rig);
  const skin = mat(skinCol), outfitCol = pickOpt(opts, 'outfit'), outfit = mat(outfitCol);
  // corps : tunique de lutin, ceinture, col festonné, boutons
  const body = new THREE.Mesh(G.body, outfit); body.position.y = 0.72; body.castShadow = true; rig.add(body);
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.05, 6, 20), mat('#FBF7F2')); hem.rotation.x = Math.PI / 2; hem.position.y = 0.43; rig.add(hem);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.42, 0.09, 18), mat('#3B2A33')); belt.position.y = 0.6; rig.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.04), mat('#F6D77B')); buckle.position.set(0, 0.6, 0.41); rig.add(buckle);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const p = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 6), mat('#FBF7F2')); p.position.set(Math.cos(a) * 0.27, 0.99, Math.sin(a) * 0.27); p.rotation.x = Math.PI; rig.add(p); }
  [0.82, 0.92].forEach(y => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), mat('#F6D77B')); b.position.set(0, y, 0.33 - (y - 0.82) * 0.5); rig.add(b); });
  const mkLimb = (x, y, m, endM, isLeg) => {
    const pivot = new THREE.Group(); pivot.position.set(x, y, 0);
    const l = new THREE.Mesh(G.limb, m); l.position.y = -0.2; pivot.add(l);
    const end = new THREE.Mesh(isLeg ? G.foot : G.hand, endM); end.position.set(0, -0.4, isLeg ? 0.06 : 0); if (isLeg) end.scale.set(1, 0.75, 1.3); pivot.add(end);
    rig.add(pivot); return pivot;
  };
  const legM = mat('#3B3248');
  const shoe = isAnimal ? skin : mat('#6E3B2E');
  const legL = mkLimb(-0.15, 0.42, isAnimal ? skin : legM, shoe, true), legR = mkLimb(0.15, 0.42, isAnimal ? skin : legM, shoe, true);
  const armL = mkLimb(-0.4, 0.98, outfit, skin, false), armR = mkLimb(0.4, 0.98, outfit, skin, false);
  armL.rotation.z = -0.3; armR.rotation.z = 0.3;
  // tête
  const head = new THREE.Group(); head.position.y = 1.56; rig.add(head);
  const skull = new THREE.Mesh(G.head, skin); skull.scale.set(1.03, 0.95, 0.97); skull.castShadow = true; head.add(skull);
  const face = new THREE.Mesh(G.face, new THREE.MeshBasicMaterial({ map: faceTexture(spKey, pickOpt(opts, 'face'), pickOpt(opts, 'eyes'), skinCol), transparent: true, alphaTest: 0.05, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  face.scale.copy(skull.scale); face.renderOrder = 2; head.add(face);
  if (isAnimal) addAnimalHead(head, spKey, sp);
  else {
    // oreilles pointues de lutin
    [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.32, 10), skin); e.position.set(0.58 * s, 0.02, -0.02); e.rotation.z = -1.25 * s; e.rotation.x = 0.15; head.add(e); });
    addHair(head, pickOpt(opts, 'hair'), mat(pickOpt(opts, 'hairColor')));
  }
  addHat(head, pickOpt(opts, 'hat'), pickOpt(opts, 'hatColor'), isAnimal);
  // écharpe
  if (pickOpt(opts, 'scarf') !== 'aucune') { const sm = mat(pickOpt(opts, 'scarf')); const sc = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 10, 20), sm); sc.rotation.x = Math.PI / 2; sc.position.y = 1.08; rig.add(sc); const tail = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.36, 0.07), sm); tail.position.set(0.17, 0.9, 0.31); tail.rotation.z = 0.18; rig.add(tail); }
  // lunettes
  const gl = pickOpt(opts, 'glasses');
  if (gl !== 'aucune') {
    const gm = mat(gl === 'étoiles' ? '#D5AC68' : '#2b2433');
    [-1, 1].forEach(s => { const r = gl === 'étoiles' ? new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 4, 5), gm) : new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 6, 18), gm); r.position.set(0.2 * s, -0.04, 0.55); head.add(r); });
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.02), gm); br.position.set(0, -0.02, 0.57); head.add(br);
  }
  // queue (animaux)
  if (isAnimal) {
    const tg = new THREE.Group(); tg.position.set(0, 0.55, -0.42); rig.add(tg);
    if (sp.tail === 'curl') { const t = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.07, 8, 14, Math.PI * 1.6), mat(sp.fur)); t.rotation.y = Math.PI / 2; t.position.y = 0.12; tg.add(t); }
    if (sp.tail === 'ringed') for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.SphereGeometry(0.13 - i * 0.008, 10, 8), mat(i % 2 ? sp.dark : sp.fur)); r.position.set(0, 0.05 + i * 0.09, -0.08 - i * 0.07); tg.add(r); }
    if (sp.tail === 'pom') { const t = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mat(sp.light || sp.fur)); tg.add(t); }
    if (sp.tail === 'long') { const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.5, 4, 8), mat(sp.fur)); t.rotation.x = -0.9; t.position.set(0, 0.15, -0.2); tg.add(t); }
    root.userData.tail = tg;
  }
  rig.traverse(o => { if (o.isMesh && o !== face) o.castShadow = true; });
  root.scale.setScalar(scale);
  Object.assign(root.userData, { rig, head, legL, legR, armL, armR, body, t: Math.random() * 10, species: spKey });
  return root;
}

// Animation procédurale : speed (0..1) et mode.
// Modes : idle, wave, dance, angel, cheer, hug, throw, work (marteler), stir (remuer), panic, carry, shiver, knead (pétrir)
export function animateChibi(ch, dt, speed, mode = 'idle') {
  const u = ch.userData; u.t += dt;
  const t = u.t;
  const sw = Math.sin(t * 10) * 0.6 * speed;
  u.legL.rotation.set(sw, 0, 0); u.legR.rotation.set(-sw, 0, 0);
  u.armL.rotation.set(-sw * 0.8, 0, -0.3); u.armR.rotation.set(sw * 0.8, 0, 0.3);
  u.rig.position.set(0, Math.abs(Math.sin(t * 10)) * 0.08 * speed + Math.sin(t * 2) * 0.015, 0);
  u.rig.rotation.set(0, 0, 0);
  u.head.rotation.set(0, 0, Math.sin(t * 1.3) * 0.05);
  if (u.tail) u.tail.rotation.y = Math.sin(t * 4) * 0.35;
  switch (mode) {
    case 'wave': u.armR.rotation.z = 2.6 + Math.sin(t * 12) * 0.4; u.armR.rotation.x = 0; break;
    case 'dance': u.rig.rotation.y = t * 6; u.rig.position.y = Math.abs(Math.sin(t * 8)) * 0.25; u.armL.rotation.z = -2.4 + Math.sin(t * 8) * 0.5; u.armR.rotation.z = 2.4 - Math.sin(t * 8) * 0.5; break;
    case 'angel': { u.rig.rotation.x = -Math.PI / 2; u.rig.position.y = 0.3; const f = Math.sin(t * 6); u.armL.rotation.z = -1 - f * 0.8; u.armR.rotation.z = 1 + f * 0.8; u.legL.rotation.z = -0.2 - f * 0.3; u.legR.rotation.z = 0.2 + f * 0.3; break; }
    case 'cheer': u.armL.rotation.z = -2.8; u.armR.rotation.z = 2.8; u.rig.position.y = Math.abs(Math.sin(t * 9)) * 0.3; break;
    case 'hug': u.armL.rotation.set(-1.3, 0, 0.3); u.armR.rotation.set(-1.3, 0, -0.3); break;
    case 'throw': u.armR.rotation.x = -2.5 + Math.min(1, (t % 1) * 4) * 3; break;
    case 'work': { const k = Math.abs(Math.sin(t * 7)); u.armR.rotation.set(-1.2 - k * 1.2, 0, 0.1); u.armL.rotation.set(-0.9, 0, -0.1); u.head.rotation.x = 0.25; break; }
    case 'stir': u.armR.rotation.set(-1.1 + Math.sin(t * 4) * 0.25, Math.cos(t * 4) * 0.3, 0.2); u.armL.rotation.set(-0.8 + Math.cos(t * 4) * 0.2, 0, -0.2); u.head.rotation.x = 0.3; break;
    case 'knead': u.armR.rotation.set(-1.0 - Math.abs(Math.sin(t * 6)) * 0.4, 0, 0.1); u.armL.rotation.set(-1.0 - Math.abs(Math.cos(t * 6)) * 0.4, 0, -0.1); u.head.rotation.x = 0.35; u.rig.position.y += Math.abs(Math.sin(t * 6)) * 0.03; break;
    case 'carry': u.armL.rotation.set(-1.4, 0, 0.15); u.armR.rotation.set(-1.4, 0, -0.15); break;
    case 'panic': u.armL.rotation.set(0, 0, -2.6 + Math.sin(t * 20) * 0.5); u.armR.rotation.set(0, 0, 2.6 + Math.cos(t * 20) * 0.5); u.head.rotation.z = Math.sin(t * 14) * 0.25; u.rig.position.y = Math.abs(Math.sin(t * 14)) * 0.12; break;
    case 'shiver': u.rig.position.x = Math.sin(t * 60) * 0.025; u.armL.rotation.set(-1.2, 0, 0.6); u.armR.rotation.set(-1.2, 0, -0.6); break;
  }
}
