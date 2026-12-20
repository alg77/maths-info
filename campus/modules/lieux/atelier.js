// « Mon atelier » : pièce personnelle du joueur courant. Elle n'existe que dans son navigateur et dans son espace
// sur le serveur : personne d'autre ne peut la visiter. Mobilier prédéfini seulement ; les images accrochées au mur
// sont celles que l'enseignante a validées.
import { el, dialogue } from '../noyau/ui.js';
import * as session from '../identite/session.js';
import { ouvrirAtelier } from '../atelier-sdk.js';
import { outillage, imageSure } from './formes.js';
import * as journal from '../parcours/journal.js';
import { RECOMPENSES, estGagnee } from '../parcours/recompenses.js';
import { journalCourant } from '../parcours/panneaux.js';
import { COMPAGNONS } from '../parcours/compagnon.js';

const X = 70, Z = -70, L = 6, P = 5, H = 3.2; // demi-largeur, demi-profondeur, hauteur
export const STYLES = { sakura: ['Sakura', '#f7e1df', '#e8cfae', '#d98a97'], mori: ['Mori', '#dfe8d9', '#b58a5e', '#6f8f6a'], komorebi: ['Komorebi', '#fbf0d9', '#d3ad79', '#c89a4b'], hoshi: ['Hoshi', '#3f4468', '#7a6a8c', '#f2cf72'], gaming: ['Gaming', '#40335c', '#4d4668', '#8fd6a0'], zen: ['Zen', '#efe9dc', '#c9c0a8', '#7c7466'] };
// Mobilier : nom, rayon occupé, formes (dessinées à l'origine, face vers +z). a = couleur d'accent du style.
const b = '#8a5a3c', c = '#fbf6ec';
export const MEUBLES = {
  bureau: ['Bureau', 0.9, (a) => [['Box', [1.6, 0.08, 0.75], b, [0, 0.78, 0]], ['Box', [0.08, 0.76, 0.65], b, [-0.72, 0.38, 0]], ['Box', [0.08, 0.76, 0.65], b, [0.72, 0.38, 0]], ['Box', [0.6, 0.02, 0.42], c, [-0.2, 0.83, 0.05]], ['Cylinder', [0.07, 0.07, 0.2, 10], a, [0.55, 0.92, -0.15]]]],
  chaise: ['Chaise', 0.4, (a) => [['Box', [0.5, 0.07, 0.5], a, [0, 0.46, 0]], ['Box', [0.5, 0.55, 0.06], b, [0, 0.78, -0.23]], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => ['Box', [0.06, 0.45, 0.06], b, [x * 0.2, 0.22, z * 0.2]])]],
  etagere: ['Étagère', 0.75, (a) => [...[0.1, 0.65, 1.2, 1.75].map((y) => ['Box', [1.4, 0.06, 0.4], b, [0, y, 0]]), ['Box', [0.06, 1.75, 0.4], b, [-0.7, 0.9, 0]], ['Box', [0.06, 1.75, 0.4], b, [0.7, 0.9, 0]], ...[0, 1, 2, 3, 4, 5, 6].map((i) => ['Box', [0.1, 0.34 + (i % 3) * 0.04, 0.26], [a, '#7e2f3c', '#9fb79b', '#e9b8b9'][i % 4], [-0.55 + i * 0.13, i % 2 ? 0.88 : 0.86, 0]])]],
  vitrine: ['Vitrine', 0.7, (a) => [['Box', [1.2, 0.5, 0.45], b, [0, 0.25, 0]], ['Box', [1.2, 0.05, 0.45], a, [0, 1.65, 0]], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => ['Box', [0.05, 1.15, 0.05], b, [x * 0.57, 1.08, z * 0.2]]), ['Box', [1.1, 0.03, 0.4], c, [0, 1.08, 0]]]],
  kotatsu: ['Table basse (kotatsu)', 0.9, (a) => [['Box', [1.5, 0.22, 1.5], a, [0, 0.16, 0]], ['Box', [1.2, 0.07, 1.2], b, [0, 0.36, 0]], ['Cylinder', [0.08, 0.06, 0.1, 12], c, [0.2, 0.45, 0.15]]]],
  coussin: ['Coussin', 0.35, (a) => [['Cylinder', [0.36, 0.38, 0.14, 20], a, [0, 0.08, 0]]]], canape: ['Canapé', 0.95, (a) => [['Box', [1.8, 0.35, 0.8], a, [0, 0.27, 0]], ['Box', [1.8, 0.55, 0.2], a, [0, 0.65, -0.32]], ['Box', [0.2, 0.5, 0.8], a, [-0.9, 0.42, 0]], ['Box', [0.2, 0.5, 0.8], a, [0.9, 0.42, 0]]]],
  tapis: ['Tapis', 0, (a) => [['Cylinder', [1.3, 1.3, 0.025, 32], a, [0, 0.075, 0]], ['Cylinder', [1.05, 1.05, 0.03, 32], c, [0, 0.08, 0]]]], plante: ['Plante verte', 0.35, (a) => [['Cylinder', [0.22, 0.16, 0.36, 14], a, [0, 0.2, 0]], ['Sphere', [0.34, 12, 10], '#6f8f6a', [0, 0.7, 0]], ['Sphere', [0.22, 10, 8], '#86a57f', [0.18, 0.95, 0.05]]]],
  lampe: ['Lampe en papier', 0.3, () => [['Cylinder', [0.2, 0.24, 1, 12], '*#fff0cf', [0, 0.62, 0]], ['Box', [0.5, 0.06, 0.5], b, [0, 0.08, 0]]]], paravent: ['Paravent', 0.85, (a) => [-0.6, 0, 0.6].flatMap((x, i) => [['Box', [0.58, 1.5, 0.05], c, [x, 0.8, i % 2 ? 0.1 : -0.02], [0, (i - 1) * 0.3, 0]], ['Box', [0.58, 0.07, 0.07], a, [x, 1.56, i % 2 ? 0.1 : -0.02], [0, (i - 1) * 0.3, 0]]])],
  ordinateur: ['Coin jeu vidéo', 0.8, (a) => [['Box', [1.4, 0.45, 0.45], b, [0, 0.23, 0]], ['Box', [1.2, 0.7, 0.06], '#2c2a33', [0, 0.92, 0]], ['Box', [1.1, 0.6, 0.02], '*' + a, [0, 0.92, 0.04]]]],
  // récompenses à placer (mêmes identifiants que le catalogue)
  lanterne: ['Lanterne de papier', 0.25, () => [['Sphere', [0.24, 14, 12], '*#ffd9a0', [0, 1.1, 0]], ['Cylinder', [0.04, 0.04, 0.85, 8], b, [0, 0.45, 0]], ['Cylinder', [0.2, 0.24, 0.06, 14], b, [0, 0.06, 0]]]], bonsai: ['Petit bonsaï', 0.3, () => [['Box', [0.5, 0.16, 0.34], '#7c7466', [0, 0.11, 0]], ['Cylinder', [0.04, 0.07, 0.4, 8], b, [0, 0.38, 0], [0, 0, 0.25]], ['Sphere', [0.22, 10, 8], '#6f8f6a', [-0.12, 0.65, 0]], ['Sphere', [0.15, 10, 8], '#86a57f', [0.16, 0.52, 0]]]],
  sapin: ['Mini sapin', 0.35, () => [0, 1, 2].map((i) => ['Cone', [0.36 - i * 0.09, 0.42, 14], '#4f7a5b', [0, 0.45 + i * 0.26, 0]]).concat([['Cylinder', [0.06, 0.06, 0.25, 8], b, [0, 0.14, 0]], ['Sphere', [0.06, 8, 8], '*#f6c94a', [0, 1.22, 0]]])], etoile: ['Trophée de l’étoile', 0.3, () => [['Cylinder', [0.2, 0.25, 0.3, 14], '#7e2f3c', [0, 0.16, 0]], ['Octa', 0.26, '*#f6c94a', [0, 0.62, 0]]]],
  cavalier: ['Cavalier géant', 0.35, () => [['Cylinder', [0.26, 0.32, 0.18, 18], '#3d3934', [0, 0.1, 0]], ['Cylinder', [0.14, 0.22, 0.5, 14], '#3d3934', [0, 0.42, 0]], ['Box', [0.2, 0.34, 0.42], '#3d3934', [0, 0.8, 0.06], [0.35, 0, 0]], ['Cone', [0.06, 0.16, 8], '#3d3934', [0, 1.03, -0.08]]]], 'coupe-echecs': ['Coupe d’échecs', 0.3, () => [['Cylinder', [0.2, 0.24, 0.2, 14], b, [0, 0.11, 0]], ['Cylinder', [0.04, 0.06, 0.25, 10], '#d9a93a', [0, 0.33, 0]], ['Cylinder', [0.24, 0.1, 0.32, 18], '#d9a93a', [0, 0.6, 0]]]],
  kana: ['Panneau あ', 0.35, () => [['Box', [0.8, 0.8, 0.06], b, [0, 0.95, 0]], ['Texte', 'あ', 0.7, [0, 0.95, 0.04]], ['Box', [0.5, 0.06, 0.4], b, [0, 0.08, 0]], ['Box', [0.06, 0.5, 0.06], b, [0, 0.33, 0]]]], ecran: ['Écran de code', 0.5, () => [['Box', [0.9, 0.55, 0.06], '#2c2a33', [0, 1.05, 0]], ['Texte', 'def imagine():', 0.8, [0, 1.05, 0.04], '#2c2a33', '#8fd6a0'], ['Box', [0.08, 0.7, 0.08], '#6b6258', [0, 0.42, 0]], ['Box', [0.5, 0.05, 0.35], '#6b6258', [0, 0.07, 0]]]],
  'peluche-roux': ['Peluche panda roux', 0.3, () => [['Sphere', [0.22, 14, 12], '#b5643c', [0, 0.26, 0]], ['Sphere', [0.18, 14, 12], '#b5643c', [0, 0.58, 0.02]], ['Sphere', [0.08, 10, 8], c, [0, 0.54, 0.17]], ['Cone', [0.07, 0.12, 8], '#5a332a', [-0.12, 0.75, 0]], ['Cone', [0.07, 0.12, 8], '#5a332a', [0.12, 0.75, 0]], ['Sphere', [0.025, 6, 6], '#231d1b', [-0.07, 0.62, 0.17]], ['Sphere', [0.025, 6, 6], '#231d1b', [0.07, 0.62, 0.17]]]], coeur: ['Cœur suspendu', 0.25, () => [['Sphere', [0.13, 12, 10], '*#d9566f', [-0.1, 1.5, 0]], ['Sphere', [0.13, 12, 10], '*#d9566f', [0.1, 1.5, 0]], ['Cone', [0.215, 0.32, 14], '*#d9566f', [0, 1.32, 0], [Math.PI, 0, 0]], ['Cylinder', [0.01, 0.01, 1.6, 5], c, [0, 2.4, 0]]]],
};
const DEPART = { style: 'sakura', meubles: [['bureau', -3.6, -3.9, 0], ['chaise', -3.6, -2.9, 4], ['etagere', -1.2, -4.5, 0], ['vitrine', 5.4, -1.2, 6], ['tapis', 1.6, 0.6, 0], ['kotatsu', 1.6, 0.6, 0], ['coussin', 1.6, 2.1, 0], ['plante', -5.3, 3.6, 0], ['lampe', 5.3, -4.3, 0]] };
/** Remet dans la pièce et dans le catalogue tout ce qui en sort : la sauvegarde ne peut contenir que du mobilier prévu. */
export function verifierPiece(d) {
  const n = (v, m) => Math.max(-m, Math.min(m, Math.round((Number(v) || 0) * 4) / 4));
  return { style: STYLES[d?.style] ? d.style : DEPART.style, meubles: (Array.isArray(d?.meubles) ? d.meubles : DEPART.meubles).filter((m) => Array.isArray(m) && Object.hasOwn(MEUBLES, m[0])).slice(0, 30).map(([id, x, z, r]) => [id, n(x, L - 0.4), n(z, P - 0.4), ((Math.round(r) || 0) % 8 + 8) % 8]) };
}
/** Le meuble k peut-il aller en (x, z) ? Tapis exceptés, deux meubles ne se chevauchent pas, et l'entrée reste libre. */
export function placeLibre(meubles, k, x, z) {
  const r = MEUBLES[meubles[k][0]][1]; if (Math.abs(x) > L - 0.4 || Math.abs(z) > P - 0.4) return false; if (!r) return true;
  if (Math.hypot(x, z - (P - 0.6)) < r + 0.9) return false;
  return meubles.every(([id, a, c2], i) => i === k || !MEUBLES[id][1] || Math.hypot(a - x, c2 - z) >= (r + MEUBLES[id][1]) * 0.72);
}

export function installerAtelier(monde, { compagnon, tenues, ouvrirTableau }) {
  const { T } = monde, lieu = monde.ajouter(new T.Group()), O = outillage(monde, lieu); let piece = null, campus = null, dedans = false, objets = [], obst = [], decor = [], murs = null, sols = null, choisi = -1, barre = null, pret = null;
  lieu.position.set(0, 0, 0); const mat = (c2) => (c2[0] === '*' ? monde.matiere(c2.slice(1), { lueur: c2.slice(1), force: 0.7 }) : monde.matiere(c2));
  murs = monde.matiere('#f7e1df'); sols = monde.matiere('#e8cfae'); const bois = monde.matiere('#8a5a3c');
  O.sol(X - L, X + L, Z - P, Z + P, sols, 0.02); O.mur(X - L - 0.2, X + L + 0.2, Z - P - 0.2, Z - P, 0, H, murs); O.mur(X - L - 0.2, X - L, Z - P, Z + P, 0, H, murs); O.mur(X + L, X + L + 0.2, Z - P, Z + P, 0, H, murs); O.mur(X - L - 0.2, X - 0.9, Z + P, Z + P + 0.2, 0, 0.7, murs); O.mur(X + 0.9, X + L + 0.2, Z + P, Z + P + 0.2, 0, 0.7, murs); // façade basse : la pièce se regarde comme une maison de poupée
  O.sol(X - L - 3, X + L + 3, Z + P + 0.2, Z + P + 9, monde.matiere('#e8dcc2'), 0.015); monde.bloc(X - 0.9, X + 0.9, Z + P + 0.3, Z + P + 0.5);
  O.ajouter(monde.forme('Box', [1.8, 0.06, 0.5], bois, [X, 0.06, Z + P + 0.1])); for (const x of [-L, L]) O.ajouter(monde.forme('Box', [0.16, H, 0.16], bois, [X + x * 0.985, H / 2, Z - P * 0.985]));
  // présentoir à trophées (mur de droite) et coussin du compagnon
  for (const y of [1.35, 1.95]) O.ajouter(monde.forme('Box', [0.35, 0.05, 2.4], bois, [X + L - 0.2, y, Z + 2.6])); O.ajouter(monde.forme('Cylinder', [0.5, 0.54, 0.12, 22], monde.matiere('#9fb79b'), [X - 4.9, 0.1, Z + 0.6]));
  const titreT = O.tableau(O.enseigne('Mes trophées', ''), 1.1, 0.34, [X + L - 0.02, 2.55, Z + 2.6], -Math.PI / 2); O.ajouter(titreT);

  function batir(id, accent) {
    const g = new T.Group(); for (const f of MEUBLES[id][2](accent)) {
      if (f[0] === 'Texte') { const t = O.tableau(O.toile(256, f[1].length > 1 ? 128 : 256, (x, w, h) => { x.fillStyle = f[4] || '#fffdf8'; x.fillRect(0, 0, w, h); O.ecrire(x, f[1], w / 2, h / 2 + (f[1].length > 1 ? 10 : 70), f[1].length > 1 ? 30 : 190, w - 20, f[5] || '#7e2f3c', f[1].length > 1 ? "'JetBrains Mono'" : undefined); }), f[2], f[1].length > 1 ? f[2] / 2 : f[2], f[3]); g.add(t); continue; }
      const m = f[0] === 'Octa' ? monde.forme('Sphere', [f[1], 4, 2], mat(f[2]), f[3]) : monde.forme(f[0], f[1], mat(f[2]), f[3], f[4]); if (m) g.add(m);
    } return g;
  }
  const liberer = (g) => { lieu.remove(g); g.traverse((m) => { if (m.userData.aLiberer) { m.geometry?.dispose?.(); m.material?.map?.dispose?.(); m.material?.dispose?.(); } }); };
  function dessiner() {
    const [, mu, so, accent] = STYLES[piece.style]; murs.color.set(mu); sols.color.set(so); objets.forEach(liberer); obst.forEach(monde.retirerObstacle); obst = [];
    objets = piece.meubles.map(([id, x, z, r], i) => { const g = batir(id, accent); g.position.set(X + x, i === choisi ? 0.08 : 0, Z + z); g.rotation.y = r * Math.PI / 4; lieu.add(g); const ray = MEUBLES[id][1]; if (ray) obst.push(monde.obstacle({ t: 'c', x: X + x, z: Z + z, r: ray * 0.72 })); return g; });
  }
  const garder = () => { campus?.sauver(piece); };
  const foret = monde.clairiere(X - 9, X + 9, Z - 8, Z + 14, lieu);
  // ---- mur d'exposition, trophées, emplacement de saison
  async function decorer() {
    decor.splice(0).forEach(liberer); const ajouter = (g) => { lieu.add(g); decor.push(g); return g; }, j = journalCourant(), a = journal.dernierAccueil();
    RECOMPENSES.filter((r) => ['trophee', 'figurine'].includes(r.type) && estGagnee(r, j, a?.oeuvres)).forEach((r, i) => { const g = batir(r.id, '#d9a93a'); g.scale.setScalar(0.48); g.position.set(X + L - 0.22, i < 3 ? 1.95 : 1.35, Z + 1.8 + (i % 3) * 0.8); ajouter(g); });
    const m = new Date().getMonth() + 1, saison = m === 12 || m === 1 ? 'sapin' : m === 2 ? 'coeur' : m >= 3 && m <= 5 ? 'bonsai' : 'lanterne'; const s = batir(saison, '#d98a97'); s.position.set(X + 4.9, 0, Z + 4.2); ajouter(s); // prêt du campus, change avec la saison
    if (!session.eleve() || !session.estActif()) return vides(0);
    try { const r = await session.requete('oeuvres.miennes', { page: 0 }), l = r.oeuvres.filter((o) => ['validee', 'exposee', 'archivee'].includes(o.statut) && imageSure(o.contenu)).slice(0, 5); for (let i = 0; i < l.length; i++) { const img = await O.image(l[i].contenu); const g = O.cadre(img, 1.35, { pixel: l[i].atelier === 'pixel-matsuri' }); g.position.set(...lieuCadre(i)); g.rotation.y = i < 3 ? 0 : Math.PI / 2; ajouter(g); } vides(l.length); } catch { vides(0); }
    function lieuCadre(i) { return i < 3 ? [X + 1 + i * 1.75, 2, Z - P + 0.07] : [X - L + 0.07, 2, Z - 3 + (i - 3) * 1.9]; }
    function vides(n) { for (let i = n; i < 3; i++) { const t = O.tableau(O.toile(256, 192, (x) => { x.fillStyle = '#fffdf8'; x.fillRect(0, 0, 256, 192); x.setLineDash([10, 8]); x.strokeStyle = '#b9a888'; x.lineWidth = 4; x.strokeRect(12, 12, 232, 168); O.ecrire(x, 'Ma prochaine', 128, 92, 26, 200, '#6b6258'); O.ecrire(x, 'création', 128, 124, 26, 200, '#6b6258'); }), 1.3, 0.98); t.position.set(...lieuCadre(i)); ajouter(t); } }
  }
  // ---- aménagement
  function fermerOutils() { barre?.remove(); barre = null; if (choisi >= 0) { choisi = -1; dessiner(); } }
  function amenager() {
    if (barre) return fermerOutils(); choisi = piece.meubles.length ? 0 : -1; barre = el('div', { class: 'imc-outils', role: 'toolbar', 'aria-label': 'Aménager mon atelier' }); document.body.append(barre); monde.quandRanger(() => barre?.remove());
    const b2 = (t, nom, f) => el('button', { class: 'imc-b', type: 'button', title: nom, 'aria-label': nom, onclick: f }, t), bouger = (dx, dz) => () => { const m = piece.meubles[choisi]; if (!m) return; if (placeLibre(piece.meubles, choisi, m[1] + dx, m[2] + dz)) { m[1] += dx; m[2] += dz; maj(); } else monde.message('Pas la place ici.', '🪑', 1500); };
    const maj = () => {
      dessiner(); garder(); const m = piece.meubles[choisi], j = journalCourant(), a = journal.dernierAccueil(), gagne = RECOMPENSES.filter((r) => MEUBLES[r.id] && estGagnee(r, j, a?.oeuvres)).map((r) => r.id), catalogue = Object.keys(MEUBLES).filter((id) => !RECOMPENSES.some((r) => r.id === id) || (gagne.includes(id) && !piece.meubles.some((q) => q[0] === id)));
      barre.replaceChildren(b2('◀', 'Meuble précédent', () => { choisi = (choisi + piece.meubles.length - 1) % piece.meubles.length; maj(); }), el('b', { style: { alignSelf: 'center', minWidth: '130px', textAlign: 'center' }, 'aria-live': 'polite' }, m ? MEUBLES[m[0]][0] : 'Aucun meuble'), b2('▶', 'Meuble suivant', () => { choisi = (choisi + 1) % piece.meubles.length; maj(); }),
        b2('↑', 'Vers le fond', bouger(0, -0.25)), b2('↓', 'Vers l’entrée', bouger(0, 0.25)), b2('←', 'À gauche', bouger(-0.25, 0)), b2('→', 'À droite', bouger(0.25, 0)), b2('↻', 'Tourner', () => { if (m) { m[3] = (m[3] + 1) % 8; maj(); } }), b2('Ranger', 'Ranger ce meuble', () => { piece.meubles.splice(choisi, 1); choisi = Math.min(choisi, piece.meubles.length - 1); maj(); }),
        el('select', { 'aria-label': 'Ajouter un meuble', onchange: (e) => { const id = e.target.value; piece.meubles.push([id, 0, 0, 0]); const k = piece.meubles.length - 1; let ok = false; for (let z = -4; z <= 3.5 && !ok; z += 0.5) for (let x = -5; x <= 5 && !ok; x += 0.5) if (placeLibre(piece.meubles, k, x, z)) { piece.meubles[k] = [id, x, z, 0]; ok = true; } if (!ok || piece.meubles.length > 30) { piece.meubles.pop(); monde.message('L’atelier est plein : range d’abord un meuble.', '🪑'); } else choisi = k; maj(); } }, el('option', { value: '', selected: true, disabled: true }, 'Ajouter…'), catalogue.map((id) => el('option', { value: id }, MEUBLES[id][0]))),
        el('button',{class:'imc-b',type:'button',onclick:()=>{fermerOutils();import('../ateliers/create.js').then(m=>m.ouvrir())}},'Mes ateliers'),
        el('select', { 'aria-label': 'Style', onchange: (e) => { piece.style = e.target.value; maj(); } }, Object.entries(STYLES).map(([id, s]) => el('option', { value: id, selected: id === piece.style }, s[0]))), el('button', { class: 'imc-b fort', type: 'button', onclick: fermerOutils }, 'Terminer'));
    }; maj();
  }
  function garderobe() {
    const j = journalCourant(), a = journal.dernierAccueil(), ok = (id) => estGagnee(RECOMPENSES.find((r) => r.id === id), j, a?.oeuvres); const d = dialogue({ titre: 'Compagnon et accessoires', sousTitre: '仲間 · Choisis, change quand tu veux', largeur: 560 }); const choix = (t, actif, f, gele) => el('button', { class: 'imc-b' + (actif ? ' fort' : ''), disabled: gele, 'aria-pressed': String(!!actif), onclick: () => { f(); dessin(); } }, t);
    const dessin = () => d.corps.replaceChildren(el('h3', {}, 'Mon compagnon'), el('div', { class: 'imc-grille' }, choix('Aucun', !compagnon.espece, () => compagnon.choisir(null)), Object.entries(COMPAGNONS).map(([id, [n, i]]) => choix(`${i} ${n}`, compagnon.espece === id, () => compagnon.choisir(id)))), el('div', { class: 'imc-rang' }, choix('🧣 Écharpe', compagnon.echarpe, () => compagnon.choisir(compagnon.espece, !compagnon.echarpe), !ok('echarpe-compagnon') || !compagnon.espece), el('small', {}, ok('echarpe-compagnon') ? '' : 'Réussir deux activités')),
      el('h3', {}, 'Mon accessoire'), el('div', { class: 'imc-grille' }, choix('Aucun', !tenues.id, () => tenues.porter(null)), RECOMPENSES.filter((r) => r.type === 'tenue').map((r) => choix([`${r.icone} ${r.nom}`, ok(r.id) ? null : el('small', {}, r.condition)], tenues.id === r.id, () => tenues.porter(r.id), !ok(r.id))))); dessin();
  }
  const sortir = () => { fermerOutils(); monde.joueur.teleport(3.4, -7.9, 0); };
  const I = (o) => monde.interaction({ salle: 'jardin', ...o });
  I({ id: 'sortie', x: X, z: Z + P - 0.1, rayon: 1.3, texte: 'Revenir au hall', icone: '🚪', action: sortir }); I({ id: 'amenager', x: X, z: Z + 2.6, rayon: 1.3, texte: 'Aménager mon atelier', icone: '🪑', action: amenager }); I({ id: 'compagnon', x: X - 4.9, z: Z + 0.6, rayon: 1.6, texte: 'Compagnon et accessoires', icone: '🐾', action: garderobe }); I({ id: 'travail', x: X - 4.9, z: Z - 2.4, rayon: 1.5, texte: 'Mes activités', icone: '📋', action: () => ouvrirTableau() });
  lieu.visible = false; monde.animer(() => { const Q = monde.joueur.pos, d = Math.abs(Q.x - X) < 14 && Math.abs(Q.z - Z) < 14; if (d !== dedans) { dedans = d; lieu.visible = d; d ? foret.masquer() : foret.montrer(); if (!d) fermerOutils(); } if (d) monde.nommerLieu('私の部屋', 'Mon atelier', `Style ${STYLES[piece?.style]?.[0] || ''}`); });
  const preparer = () => (pret ||= (async () => { campus = await ouvrirAtelier({ id: 'mon-atelier', schema: 1 }); piece = verifierPiece(await campus.charger()); dessiner(); })());
  return { async entrer() { await preparer(); lieu.visible = true; monde.joueur.teleport(X, Z + P - 2.2, Math.PI); journal.accueil().catch(() => null).then(decorer); }, sortir, garderobe, amenager, get estDedans() { return dedans; }, get piece() { return piece; } };
}
