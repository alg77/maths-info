// Stations 3D du Cyber Lab. Chaque fonction reçoit { monde, O, M } et retourne { formes, rayon, maj(reussi), animer(dt, t) }.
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
  octet({ monde, O, M }) {
    const eteint = monde.matiere('#2b3a63'), lampes = [], mats = []; for (let i = 0; i < 8; i++) { const m = monde.matiere('#ffe9a0', { lueur: '#ffd45e', force: 0 }); mats.push(m); const s = monde.forme('Sphere', [0.13, 14, 10], m, [-1.12 + i * 0.32, 1.62, 0.02]); s.castShadow = false; lampes.push(s); } void eteint;
    const c = O.toile(420, 130, () => {}), e = O.tableau(c, 1.7, 0.53, [0, 2.24, 0.02]); let avant = -1;
    return { formes: [...pupitre(monde, M), monde.forme('Box', [2.75, 1.5, 0.12], M.encre, [0, 1.85, -0.1]), monde.forme('Box', [2.75, 0.04, 0.04], M.lueur, [0, 1.28, -0.02]), e, ...lampes], maj() {}, animer(dt, t) { const k = Math.floor(t / 2.5) % 26; if (k === avant) return; avant = k; const n = 65 + k, b = n.toString(2).padStart(8, '0'); mats.forEach((m, i) => { const on = b[i] === '1'; m.emissiveIntensity = on ? 1 : 0; m.color.set(on ? '#ffe9a0' : '#33456b'); }); const x = c.getContext('2d'); x.fillStyle = '#101c3d'; x.fillRect(0, 0, 420, 130); O.ecrire(x, `${String.fromCharCode(n)} = ${n}`, 210, 92, 80, 390, CLAIR, "'JetBrains Mono'"); e.material.map.needsUpdate = true; } };
  },
};
