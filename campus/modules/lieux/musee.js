// Imagine Museum : une allée, six salles et les archives. Seules les œuvres exposées par l'enseignante sont
// demandées au serveur, salle par salle, quand le visiteur s'en approche. Aucune œuvre d'élève n'est inventée :
// une place sans œuvre porte la mention « Emplacement libre ».
import { el, dialogue } from '../noyau/ui.js';
import * as session from '../identite/session.js';
import { decoder } from '../../ateliers/matsuri/src/modele.js';
import { outillage, imageSure } from './formes.js';
import { fabriqueLanterne, maillage } from './lanterne.js';

export const ENTREE = { x: 0, z: -60.5 }; const H = 3.5;
// presentation : 'cadre' (mur), 'socle' (photo sur chevalet, avec socle), 'suspendu' (lanterne en volume). cote : -1 gauche, 1 droite, 0 fond.
export const SALLES_MUSEE = [
  { id: 'solides', nom: 'Solides et paper toys', jp: '立体', cote: -1, z: -66, mur: '#dfe8d9', presentation: 'socle' }, { id: 'geometrie', nom: 'Créations géométriques', jp: '幾何', cote: 1, z: -66, mur: '#f7e1df', presentation: 'cadre' },
  { id: 'pixel', nom: 'Galerie Pixel Art', jp: 'ドット絵', cote: -1, z: -76, mur: '#e4ddeb', presentation: 'cadre', pixel: true }, { id: 'lanternes', nom: 'Galerie des lanternes', jp: '灯籠', cote: 1, z: -76, mur: '#f6e6c8', presentation: 'suspendu' },
  { id: 'nsi', nom: 'Projets NSI', jp: '情報', cote: -1, z: -86, mur: '#d8e4e6', presentation: 'cadre' }, { id: 'temporaire', nom: 'Exposition temporaire', jp: '特別展', cote: 1, z: -86, mur: '#f4d9d2', presentation: 'cadre' },
  { id: 'archives', nom: 'Archives des années passées', jp: '資料室', cote: 0, z: -96, mur: '#e9dfcb', presentation: 'cadre' },
];
const PROF = 9.4, X1 = 5, X2 = 15; // allée : |x| < 5 ; salles : 5 à 15

/** Faces triangulées d'un solide convexe à partir de ses sommets. */
export function facesConvexes(S) {
  const t = []; for (let a = 0; a < S.length; a++) for (let b = a + 1; b < S.length; b++) for (let c = b + 1; c < S.length; c++) {
    const u = S[b].map((v, i) => v - S[a][i]), w = S[c].map((v, i) => v - S[a][i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], d = S.map((p) => n.reduce((s, v, i) => s + v * (p[i] - S[a][i]), 0));
    if (Math.hypot(...n) < 1e-6) continue; if (d.every((x) => x < 1e-6)) t.push([S[a], S[b], S[c]]); else if (d.every((x) => x > -1e-6)) t.push([S[a], S[c], S[b]]);
  } return t;
}
const PHI = (1 + Math.sqrt(5)) / 2, signes = (f) => [1, -1].flatMap((a) => [1, -1].flatMap((b) => f(a, b))), cycles = ([x, y, z]) => [[x, y, z], [y, z, x], [z, x, y]];
export const SOLIDES = {
  'Tétraèdre': { s: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], t: '4 faces, 4 sommets, 6 arêtes', c: '#d98d5f' }, 'Cube': { s: signes((a, b) => [[a, b, 1], [a, b, -1]]), t: '6 faces, 8 sommets, 12 arêtes', c: '#9fb79b' },
  'Octaèdre': { s: [1, -1].flatMap((a) => cycles([a, 0, 0])), t: '8 faces, 6 sommets, 12 arêtes', c: '#e9b8b9' }, 'Dodécaèdre': { s: [...signes((a, b) => [[a, b, 1], [a, b, -1]]), ...signes((a, b) => cycles([0, a / PHI, b * PHI]))], t: '12 faces, 20 sommets, 30 arêtes', c: '#b9a3cf' }, 'Icosaèdre': { s: signes((a, b) => cycles([0, a, b * PHI])), t: '20 faces, 12 sommets, 30 arêtes', c: '#8fb5bd' },
};

const ICI = [-72, 42]; // grande pelouse vide, à l'ouest du campus : coordonnées locales ci-dessous
export function installerMusee(campus, { eleve }) {
  const monde = campus.decale(...ICI), { T } = monde, lieu = monde.ajouter(new T.Group()); lieu.position.set(ICI[0], 0, ICI[1]); const O = outillage(monde, lieu), fabrique = fabriqueLanterne(monde, O.matiereImage); let dedans = false, fini = false; monde.quandRanger(() => { fini = true; });
  const foret = campus.clairiere(ICI[0] - 20, ICI[0] + 20, ICI[1] - 102, ICI[1] - 48, lieu), bois = monde.matiere('#8a5a3c'), creme = monde.matiere('#fbf6ec'), bordeaux = monde.matiere('#7e2f3c'), bloc = (...a) => O.ajouter(monde.forme(...a)), affiche = (t, s, l, h, p, ry) => O.ajouter(O.tableau(O.enseigne(t, s), l, h, p, ry));
  // ---- murs et sols
  O.sol(-X1, X1, -92.3, -55, monde.matiere('#efe6d3'), 0.02); O.sol(-1.1, 1.1, -91, -55.5, monde.matiere('#a9505f'), 0.05); O.mur(-X1 - 0.2, -1.9, -55.2, -55, 0, H, creme); O.mur(1.9, X1 + 0.2, -55.2, -55, 0, H, creme);
  affiche('Imagine Museum', '美術館 · les créations du campus', 3.6, 1.1, [0, 3.2, -54.97]); affiche('Retour au hall', '出口', 1.7, 0.53, [0, 2.6, -55.24], Math.PI);
  bloc('Box', [3.9, 0.22, 0.4], bois, [0, 2.4, -55.1]); for (const x of [-1.9, 1.9]) bloc('Cylinder', [0.14, 0.14, 2.5, 12], bois, [x, 1.25, -55.1]);
  for (const s of [-1, 1]) { const ab = (a, b) => (s < 0 ? [-b, -a] : [a, b]); let z = -55.2;
    for (const r of SALLES_MUSEE.filter((q) => q.cote === s)) { O.mur(...ab(X1, X1 + 0.2), r.z + 1.6, z, 0, H, creme); z = r.z - 1.6; bloc('Box', [0.3, 0.2, 3.4], bois, [s * X1 + s * 0.1, 2.5, r.z]); } O.mur(...ab(X1, X1 + 0.2), -92, z, 0, H, creme); }
  O.mur(-X1 - 0.2, -1.7, -92.2, -92, 0, H, creme); O.mur(1.7, X1 + 0.2, -92.2, -92, 0, H, creme); bloc('Box', [3.6, 0.2, 0.3], bois, [0, 2.5, -92.1]);
  monde.ecran(-1.9, 1.9, -55.2, -55); monde.bloc(-1.9, 1.9, -54.6, -54.4);
  const bancs = [-71, -81]; for (const z of bancs) for (const x of [-3.6, 3.6]) { bloc('Box', [0.7, 0.12, 1.9], bois, [x, 0.45, z]); for (const d of [-0.7, 0.7]) bloc('Box', [0.6, 0.4, 0.1], bois, [x, 0.2, z + d]); monde.bloc(x - 0.35, x + 0.35, z - 0.95, z + 0.95); bloc('Sphere', [0.42, 12, 10], monde.matiere('#7f9d78'), [x, 0.95, z - 1.6]); bloc('Cylinder', [0.28, 0.2, 0.55, 14], bordeaux, [x, 0.28, z - 1.6]); monde.mur(x, z - 1.6, 0.35); }

  // ---- salles
  const salles = SALLES_MUSEE.map((r) => {
    const c = r.cote, [x0, x1] = c ? (c < 0 ? [-X2, -X1] : [X1, X2]) : [-7, 7], [z0, z1] = c ? [r.z - PROF / 2, r.z + PROF / 2] : [-100, -92.2], m = monde.matiere(r.mur);
    O.sol(x0, x1, z0, z1, monde.matiere('#dcc7a1'), 0.01);
    if (c) { O.mur(c < 0 ? x0 - 0.2 : x1, c < 0 ? x0 : x1 + 0.2, z0 - 0.2, z1 + 0.2, 0, H, m); O.mur(x0, x1, z0 - 0.15, z0, 0, H, m); O.mur(x0, x1, z1, z1 + 0.15, 0, H, m); } else { O.mur(x0 - 0.2, x0, z0, z1, 0, H, m); O.mur(x1, x1 + 0.2, z0, z1, 0, H, m); O.mur(x0 - 0.2, x1 + 0.2, z0 - 0.2, z0, 0, H, m); O.mur(x0, -X1 - 0.2, z1, z1 + 0.2, 0, H, m); O.mur(X1 + 0.2, x1, z1, z1 + 0.2, 0, H, m); }
    affiche(r.nom, r.jp, 2.7, 0.85, c ? [c * (X1 - 0.03), 3.05, r.z] : [0, 3.05, -91.95], c ? -c * Math.PI / 2 : 0);
    // emplacements : trois au fond, deux sur chaque côté
    const P = []; const F = c ? c * (X2 - 0.08) : 0;
    if (c) { for (const d of [-3, 0, 3]) P.push({ x: F, z: r.z + d, ry: -c * Math.PI / 2, nx: -c, nz: 0 }); for (const x of [c * 12, c * 8.6]) P.push({ x, z: z0 + 0.08, ry: 0, nx: 0, nz: 1 }, { x, z: z1 - 0.08, ry: Math.PI, nx: 0, nz: -1 }); }
    else { for (const x of [-4.4, 0, 4.4]) P.push({ x, z: z0 + 0.08, ry: 0, nx: 0, nz: 1 }); for (const z of [-97.6, -94.6]) P.push({ x: x0 + 0.08, z, ry: Math.PI / 2, nx: 1, nz: 0 }, { x: x1 - 0.08, z, ry: -Math.PI / 2, nx: -1, nz: 0 }); }
    if (r.presentation === 'suspendu') for (const x of [8.6, 12]) bloc('Box', [0.1, 0.1, PROF], bois, [c * x, H - 0.1, r.z]);
    return { ...r, places: P, oeuvres: [], groupe: null, cx: c ? c * 10 : 0, cz: c ? r.z : -96, chargee: 0, page: 0, suite: false, interactions: [] };
  });
  // Solides de référence : objets de démonstration calculés, présentés comme tels.
  const solides = [];
  { const r = salles[0]; Object.entries(SOLIDES).forEach(([nom, q], i) => {
    const x = -6.9 - i * 1.55, z = r.z + (i % 2 ? 1.1 : -1.1), g = new T.Group(), tri = facesConvexes(q.s), R = Math.hypot(...q.s[0]); g.add(maillage(T, tri.flatMap((t) => t.map((p) => p.map((v) => v / R * 0.42))), null, monde.matiere(q.c))); g.position.set(x, 1.55, z); O.ajouter(g); solides.push(g);
    bloc('Cylinder', [0.4, 0.46, 0.9, 20], creme, [x, 0.45, z]); monde.mur(x, z, 0.5);
    monde.interaction({ id: 'solide' + i, x, z, rayon: 1.5, texte: nom, icone: '📐', salle: 'jardin', action: () => dialogue({ titre: nom, sousTitre: 'Solide de référence du musée', largeur: 420 }, el('p', {}, `${q.t}.`), el('p', {}, 'Compte les faces, les sommets et les arêtes : faces + sommets − arêtes donne toujours 2.')) }); }); }

  // ---- œuvres
  function fiche(o, r) {
    dialogue({ titre: o.titre, sousTitre: r.nom, largeur: 720 }, el('img', { class: 'imc-grand', src: o.contenu, alt: o.titre }), o.description ? el('p', {}, o.description) : null,
      el('dl', { class: 'imc-cartel' }, [['Auteur', o.auteur ? `${o.auteur}${o.classe ? ', ' + o.classe : ''}` : 'Création anonyme'], ['Contexte', o.contexte], ['Année scolaire', o.annee]].filter((x) => x[1]).flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, b)])));
  }
  function vider(r) { if (r.groupe) { lieu.remove(r.groupe); r.groupe.traverse((m) => { if (m.userData.aLiberer) { m.geometry?.dispose?.(); m.material?.map?.dispose?.(); m.material?.dispose?.(); } }); } r.interactions.splice(0).forEach(campus.oublier); r.suspendues = []; }
  async function accrocher(r) {
    vider(r); const g = new T.Group(); r.groupe = g; lieu.add(g);
    for (let i = 0; i < r.places.length; i++) {
      const p = r.places[i], o = r.oeuvres[i]; let objet = null;
      if (!o) { if (i < 3) { objet = O.tableau(O.toile(256, 192, (x) => { x.fillStyle = '#fffdf8'; x.fillRect(0, 0, 256, 192); x.setLineDash([10, 8]); x.strokeStyle = '#b9a888'; x.lineWidth = 4; x.strokeRect(12, 12, 232, 168); O.ecrire(x, 'Emplacement libre', 128, 104, 26, 210, '#6b6258'); }), 1.6, 1.2); objet.position.set(p.x, 1.7, p.z); } }
      else {
        const img = await O.image(o.contenu).catch(() => null); if (fini || r.groupe !== g) return; if (!img) continue;
        const h = r.presentation === 'suspendu' && o.modele ? decoder(o.modele) : null;
        if (h) { // lanterne en volume, suspendue devant le mur
          const q = img.width / 768, parois = O.toile(256, 256, (x) => { x.fillStyle = h.tint; x.fillRect(0, 0, 256, 256); x.drawImage(img, 46 * q, 686 * q, 292 * q, 292 * q, 31, 31, 194, 194); }), dessous = h.calque ? O.toile(384, 336, (x) => x.drawImage(img, 384 * q, 640 * q, 384 * q, 336 * q, 0, 0, 384, 336)) : null;
          objet = new T.Group(); const l = fabrique(h, parois, dessous, 1.15); objet.add(l); objet.position.set(p.x + p.nx * 1.2, H - 1.2, p.z + p.nz * 1.2); (r.suspendues ||= []).push(l); g.add(objet);
        } else { objet = O.cadre(img, 1.75, { pixel: r.pixel }); objet.position.set(p.x + p.nx * 0.05, 1.75, p.z + p.nz * 0.05); if (r.presentation === 'socle') { const s = monde.forme('Box', [1.9, 0.75, 0.5], creme, [0, -1.37, 0.2]); if (s) objet.add(s); } }
        const cartel = O.tableau(O.toile(384, 96, (x) => { x.fillStyle = '#fffdf8'; x.fillRect(0, 0, 384, 96); O.ecrire(x, o.titre, 192, 42, 30, 360); O.ecrire(x, o.auteur ? `${o.auteur}${o.classe ? ', ' + o.classe : ''}` : 'Création anonyme', 192, 78, 22, 360, '#6b6258'); }), 1.4, 0.35); cartel.position.set(p.x + p.nx * 0.06, 0.62, p.z + p.nz * 0.06); cartel.rotation.y = p.ry; g.add(cartel); // sous l'œuvre
        if (r.presentation === 'socle') cartel.position.set(p.x + p.nx * 0.52, 0.5, p.z + p.nz * 0.52);
        r.interactions.push(monde.interaction({ id: `${r.id}-${r.page}-${i}-${Date.now()}`, x: p.x + p.nx * 0.7, z: p.z + p.nz * 0.7, rayon: 1.7, texte: o.titre, icone: '🖼️', salle: 'jardin', action: () => fiche(o, r) }));
      }
      if (objet && !objet.parent) { objet.rotation.y = p.ry; g.add(objet); }
    }
  }
  async function charger(r) {
    r.chargee = Date.now();
    if (!eleve() || !session.estActif()) { r.oeuvres = []; return accrocher(r); }
    try { const d = await session.requete('musee', { salle: r.id, page: r.page }); if (fini) return; r.oeuvres = d.oeuvres.filter((o) => imageSure(o.contenu)); r.suite = d.suite; r.total = d.total; await accrocher(r); }
    catch (e) { r.chargee = Date.now() - 27e4; if (!r.groupe) accrocher(r); console.warn('[campus:musee]', e.message); }
  }
  for (const r of salles) monde.interaction({ id: 'salle-' + r.id, x: r.cote ? r.cote * 5.9 : 0, z: r.cote ? r.z : -93.6, rayon: 1.6, texte: `À propos : ${r.nom}`, icone: 'ℹ️', salle: 'jardin', action: () => {
    const d = dialogue({ titre: r.nom, sousTitre: `Imagine Museum · ${r.jp}`, largeur: 520 }, el('button',{class:'imc-b',onclick:()=>{d.fermer();import('../ateliers/create.js').then(m=>m.ouvrir('museum'))}},'Voir mon aperçu privé'),el('p', {}, session.estActif() && !eleve() ? 'Les œuvres des élèves ne sont visibles qu’avec une carte élève.' : r.total ? `${r.total} œuvre${r.total > 1 ? 's' : ''} dans cette salle.` : 'Aucune œuvre n’est encore exposée ici. La tienne sera peut-être la première !'),
      el('p', { class: 'imc-note' }, 'Une création entre au musée quand Mme Le Guern l’a validée et exposée.'), el('div', { class: 'imc-rang' }, r.page ? el('button', { class: 'imc-b', onclick: () => { d.fermer(); r.page--; charger(r); } }, 'Œuvres précédentes') : el('span'), r.suite ? el('button', { class: 'imc-b fort', onclick: () => { d.fermer(); r.page++; charger(r); } }, 'Œuvres suivantes') : null)); } });
  const sortir = () => { campus.joueur.teleport(6.4, -7.9, 0); };
  monde.interaction({ id: 'sortie', x: 0, z: -55.4, rayon: 1.8, texte: 'Revenir au hall', icone: '🚪', salle: 'jardin', action: sortir });
  let attente = 0; lieu.visible = false;
  monde.animer((dt, t) => {
    const P = monde.joueur.pos, d = P.z < -54 && P.z > -103 && Math.abs(P.x) < 20; if (d !== dedans) { dedans = d; lieu.visible = d; d ? foret.masquer() : foret.montrer(); } if (!d) return;
    monde.nommerLieu('美術館', 'Imagine Museum', salles.find((r) => Math.abs(P.x - r.cx) < 5.2 && Math.abs(P.z - r.cz) < 5)?.nom || 'Grande allée');
    solides.forEach((g, i) => { g.rotation.y = t * 0.4 + i; g.rotation.x = 0.35; }); for (const r of salles) r.suspendues?.forEach((l, i) => { l.rotation.y = Math.sin(t * 0.35 + i * 1.3) * 0.5; });
    if ((attente -= dt) > 0) return; attente = 0.7; for (const r of salles) if (Math.hypot(P.x - r.cx, P.z - r.cz) < 13 && Date.now() - r.chargee > 3e5) { charger(r); break; }
  });
  return { entrer() { lieu.visible = true; monde.joueur.teleport(ENTREE.x, ENTREE.z, Math.PI); }, sortir, get estDedans() { return dedans; }, salles };
}
