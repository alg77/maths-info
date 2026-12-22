// Stations 3D du Cyber Lab. Chaque fonction reçoit { monde, O, M } et retourne { formes, rayon, maj(reussi), animer(dt, t) }.
// Facultatif : emprise [demi-largeur, demi-profondeur] au sol, devant (distance de l'élève), panneau [x, y, z, taille].
// Repère local : la station regarde vers +z.
import { ALPHABET, decaler } from './moteur/cesar.js';
export const NUIT = '#2b4384', TURQUOISE = '#35d0c3', CLAIR = '#c9fff8';
const pupitre = (monde, M, l = 2.5) => [monde.forme('Box', [l, 0.1, 1], M.bord, [0, 0.84, 0]), monde.forme('Box', [l - 0.2, 0.8, 0.8], M.nuit, [0, 0.4, 0]), monde.forme('Box', [l, 0.03, 0.03], M.lueur, [0, 0.8, 0.5])];

export const STATIONS = {
  messages({ monde, O, M }) {
    const c = O.toile(360, 220, () => {}), e = O.tableau(c, 1.5, 0.92, [0, 1.6, -0.06]);
    return { formes: [...pupitre(monde, M), monde.forme('Box', [1.62, 1.04, 0.07], M.encre, [0, 1.6, -0.12]), monde.forme('Box', [0.14, 0.3, 0.1], M.encre, [0, 1, -0.16]), monde.forme('Box', [0.8, 0.03, 0.26], M.bord, [0, 0.9, 0.28]), e], maj(ok) { const x = c.getContext('2d'); x.fillStyle = ok ? '#0b6b6b' : '#101c3d'; x.fillRect(0, 0, 360, 220); O.ecrire(x, 'Poste 1', 180, 92, 54, 330, '#fff'); O.ecrire(x, ok ? 'déverrouillé' : '3 messages', 180, 154, 38, 330, ok ? CLAIR : '#ffd27a'); e.material.map.needsUpdate = true; } };
  },
  cesar({ monde, O, M }) {
    const anneau = (r, taille, fond, encre, lettres) => O.toile(512, 512, (x) => { x.clearRect(0, 0, 512, 512); x.fillStyle = fond; x.beginPath(); x.arc(256, 256, 254, 0, 7); x.fill(); x.strokeStyle = TURQUOISE; x.lineWidth = 6; x.stroke(); x.fillStyle = encre; x.font = `900 ${taille}px 'JetBrains Mono', monospace`; x.textAlign = 'center'; x.textBaseline = 'middle'; [...lettres].forEach((l, i) => { x.save(); x.translate(256, 256); x.rotate(i / 26 * 2 * Math.PI); x.fillText(l, 0, -r); x.restore(); }); });
    const disque = (c, r, z) => { const m = O.tableau(c, 2 * r, 2 * r, [0, 2, z]); m.material.transparent = true; return m; }, grand = disque(anneau(222, 34, '#17335c', '#ffffff', ALPHABET), 1.12, -0.02), petit = disque(anneau(214, 44, '#d5f1ee', '#0b5f63', ALPHABET), 0.82, 0.03); let but = 0;
    return { formes: [...pupitre(monde, M), monde.forme('Cylinder', [0.06, 0.06, 1.2, 10], M.bord, [0, 1.3, -0.1]), monde.forme('Cylinder', [0.13, 0.13, 0.12, 18], M.rose, [0, 2, 0.06], [Math.PI / 2, 0, 0]), grand, petit], maj() {}, animer(dt, t) { but = Math.floor(t / 2.2) % 26 / 26 * 2 * Math.PI; const e = Math.atan2(Math.sin(but - petit.rotation.z), Math.cos(but - petit.rotation.z)); petit.rotation.z += e * Math.min(1, dt * 5); }, mot: decaler('SAKURA', 3) };
  },
  /** Table ronde : la carte du réseau en hologramme. */
  commandement({ monde, O, M }) {
    const P = [[-0.85, -0.45, '#f7a9c0'], [-0.15, -0.55, '#8ff5ea'], [0.65, -0.4, '#8ff5ea'], [-0.5, 0.45, '#8fd6ff'], [0.2, 0.5, '#8fd6ff'], [0.9, 0.4, '#ffd27a']], L = [[0, 1], [1, 2], [3, 1], [4, 1], [5, 2]], doux = (m) => { if (m) m.castShadow = false; return m; };
    const bulles = P.map(([x, z, c]) => doux(monde.forme('Sphere', [0.1, 14, 10], monde.matiere(c, { lueur: c, force: 0.7 }), [x, 1.2, z]))), pieds = P.map(([x, z]) => doux(monde.forme('Cylinder', [0.012, 0.012, 0.3, 6], M.lueur, [x, 1.05, z])));
    const fils = L.map(([a, b]) => { const [x, z] = P[a], [u, w] = P[b]; return doux(monde.forme('Box', [Math.hypot(u - x, w - z), 0.018, 0.018], M.lueur, [(x + u) / 2, 1.2, (z + w) / 2], [0, -Math.atan2(w - z, u - x), 0])); }), paquet = doux(monde.forme('Sphere', [0.05, 10, 8], monde.matiere('#ffffff', { lueur: '#ffffff', force: 1 }), [0, 1.2, 0])), anneau = doux(monde.forme('Torus', [1.42, 0.03, 8, 48], M.lueur, [0, 0.9, 0], [Math.PI / 2, 0, 0]));
    return { emprise: [1.45, 1.45], devant: 2.05, panneau: [0, 0.46, 1.52, 0.72], formes: [monde.forme('Cylinder', [1.5, 1.2, 0.12, 40], M.bord, [0, 0.82, 0]), monde.forme('Cylinder', [1.05, 1.25, 0.76, 32], M.nuit, [0, 0.38, 0]), anneau, ...bulles, ...pieds, ...fils, paquet], maj() {}, animer(dt, t) { const k = Math.floor(t / 1.4) % L.length, f = (t / 1.4) % 1, [a, b] = L[k]; paquet.position.set(P[a][0] + (P[b][0] - P[a][0]) * f, 1.2, P[a][1] + (P[b][1] - P[a][1]) * f); bulles.forEach((m, i) => { m.position.y = 1.2 + Math.sin(t * 1.5 + i) * 0.015; }); } };
  },
  /** Table lumineuse : une photo, et une grande loupe qui passe dessus. */
  loupe({ monde, O, M }) {
    const photo = O.toile(420, 260, (x) => { x.fillStyle = '#cfe3f0'; x.fillRect(0, 0, 420, 260); x.fillStyle = '#d9cdb8'; x.fillRect(0, 160, 420, 100); for (const [a, b, r, c] of [[70, 76, 44, '#f6b6c9'], [116, 58, 40, '#f9c9d7'], [102, 104, 36, '#f6b6c9'], [250, 88, 30, '#46587a'], [250, 88, 23, '#fff'], [170, 208, 18, '#d9483b'], [214, 214, 18, '#e8743b'], [258, 206, 18, '#d9483b']]) { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } x.fillStyle = '#e2557b'; x.fillRect(306, 44, 100, 38); x.fillStyle = '#c79a62'; x.fillRect(316, 146, 62, 46); x.strokeStyle = '#fff'; x.lineWidth = 12; x.strokeRect(0, 0, 420, 260); }), plan = O.tableau(photo, 1.5, 0.93, [0, 0.93, 0.02]); plan.rotation.x = -Math.PI / 2;
    const cercle = monde.forme('Torus', [0.27, 0.035, 10, 32], M.rose, [0, 1.16, 0], [Math.PI / 2, 0, 0]), manche = monde.forme('Cylinder', [0.035, 0.045, 0.46, 10], M.bord, [0, 1.16, 0.5], [Math.PI / 2, 0, 0]), verre = monde.forme('Cylinder', [0.25, 0.25, 0.012, 28], monde.matiere('#c9fff8', { lueur: TURQUOISE, force: 0.25, opacite: 0.35 }), [0, 1.16, 0]); verre.material.transparent = true; verre.material.opacity = 0.3; verre.castShadow = false;
    return { panneau: [0, 0.47, 0.52, 0.7], formes: [...pupitre(monde, M, 2.1), monde.forme('Box', [1.7, 0.02, 0.98], M.lueur, [0, 0.9, 0]), plan, cercle, manche, verre], maj() {}, animer(dt, t) { const x = Math.sin(t * 0.5) * 0.5, z = Math.sin(t * 0.83) * 0.17; cercle.position.set(x, 1.16, z); verre.position.set(x, 1.16, z); manche.position.set(x, 1.16, z + 0.5); } };
  },
  octet({ monde, O, M }) {
    const eteint = monde.matiere('#2b3a63'), lampes = [], mats = []; for (let i = 0; i < 8; i++) { const m = monde.matiere('#ffe9a0', { lueur: '#ffd45e', force: 0 }); mats.push(m); const s = monde.forme('Sphere', [0.13, 14, 10], m, [-1.12 + i * 0.32, 1.62, 0.02]); s.castShadow = false; lampes.push(s); } void eteint;
    const c = O.toile(420, 130, () => {}), e = O.tableau(c, 1.7, 0.53, [0, 2.24, 0.02]); let avant = -1;
    return { formes: [...pupitre(monde, M), monde.forme('Box', [2.75, 1.5, 0.12], M.encre, [0, 1.85, -0.1]), monde.forme('Box', [2.75, 0.04, 0.04], M.lueur, [0, 1.28, -0.02]), e, ...lampes], maj() {}, animer(dt, t) { const k = Math.floor(t / 2.5) % 26; if (k === avant) return; avant = k; const n = 65 + k, b = n.toString(2).padStart(8, '0'); mats.forEach((m, i) => { const on = b[i] === '1'; m.emissiveIntensity = on ? 1 : 0; m.color.set(on ? '#ffe9a0' : '#33456b'); }); const x = c.getContext('2d'); x.fillStyle = '#101c3d'; x.fillRect(0, 0, 420, 130); O.ecrire(x, `${String.fromCharCode(n)} = ${n}`, 210, 92, 80, 390, CLAIR, "'JetBrains Mono'"); e.material.map.needsUpdate = true; } };
  },
};
