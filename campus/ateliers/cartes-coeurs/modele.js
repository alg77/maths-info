// Modèle du Festival des cœurs : carte symétrique, défis calculés, pliage simulé.
export const N = 14, COULEURS = ['#d9566f', '#f0a9b4', '#7e2f3c', '#f2c14e', '#7f9d78', '#8fb5bd'], FONDS = ['#fffdf8', '#f7e1df', '#dfe8d9', '#f6e6c8'];
// Moitiés gauches (7 colonnes sur 14 lignes) ; l'élève construit la droite.
export const MOTIFS = {
  coeur: ['Cœur', '.......|...11..|..1111.|.111111|.111111|.111111|.111111|..11111|...1111|....111|.....11|......1|.......|.......'], double: ['Cœur à bordure', '.......|...33..|..3113.|.311113|.311111|.311111|.311111|..31111|...3111|....311|.....31|......3|.......|.......'],
  fleur: ['Fleur', '.......|.....22|....222|..22.22|.222224|.222444|..22444|...2444|....224|.....55|...5..5|...55.5|....555|......5'], lanterne: ['Lanterne', '......3|.....33|....333|...1111|..11411|..14441|..11411|..11111|..14441|...1111|....333|......4|.....4.|......4'], vide: ['Motif libre', Array(14).fill('.......').join('|')],
};
export const moitie = (id) => MOTIFS[id][1].split('|').map((l) => [...l].map((c) => (c === '.' ? 0 : Number(c))));
export const nouvelle = (id = 'coeur') => moitie(id).map((l) => [...l, ...Array(7).fill(0)]);
/** Cases de droite justes, en pourcentage des cases à contrôler (coloriées d'un côté ou de l'autre). */
export function symetrie(g) { let bon = 0, total = 0; const fautes = []; for (let y = 0; y < N; y++) for (let x = 0; x < N / 2; x++) { const a = g[y][x], b = g[y][N - 1 - x]; if (!a && !b) continue; total++; if (a === b) bon++; else fautes.push([N - 1 - x, y]); } return { pour: total ? Math.round(bon / total * 100) : 0, total, fautes, estSymetrique: total > 0 && bon === total }; }
export const colorees = (g) => g.flat().filter(Boolean).length;
// Messages écrits à l'avance : aucune saisie libre. Amitié, encouragement, remerciement.
export const MESSAGES = ['Merci d’être toi !', 'Merci pour ton aide', 'Tu fais du beau travail', 'Bravo pour tes efforts', 'Ensemble, c’est mieux', 'Bonne journée à toi', 'Continue, tu progresses', 'Ravi de travailler avec toi', 'Une pensée pour la classe', 'Merci pour ta bonne humeur'];
export const modele = (g) => [3, symetrie(g).pour, colorees(g)];

export function defis(h) {
  const r = [], a = h.entier(2, 5), d = h.entier(1, 3), y = h.entier(1, 6);
  r.push({ q: `L’axe de symétrie est la droite verticale d’abscisse ${a}. Quelle est l’abscisse du symétrique du point M (${a + d} ; ${y}) ?`, r: a - d, aide: `M est à ${d} unité${d > 1 ? 's' : ''} de l’axe. Son symétrique aussi, de l’autre côté.`, type: 'nombre' });
  const l = [['un carré', 4], ['un rectangle non carré', 2], ['un triangle équilatéral', 3], ['un losange non carré', 2], ['un triangle isocèle non équilatéral', 1], ['un hexagone régulier', 6], ['un parallélogramme quelconque', 0]], f = h.choix(l); r.push({ q: `Combien d’axes de symétrie possède ${f[0]} ?`, r: f[1], aide: 'Imagine les pliages qui superposent exactement les deux moitiés.', type: 'nombre' });
  const w = h.entier(6, 12) * 5, t = h.entier(1, 2) * 5; r.push({ q: `Une carte carrée de ${w} mm de côté porte une bordure de ${t} mm sur tout le tour. Quelle est, en mm², l’aire de la partie intérieure ?`, r: (w - 2 * t) ** 2, aide: `Le côté intérieur mesure ${w} − 2 × ${t} mm.`, type: 'nombre' });
  const k = h.entier(2, 4), aire = h.entier(4, 12) * 5; r.push({ q: `Un cœur a une aire de ${aire} cm². On l’agrandit en multipliant ses longueurs par ${k}. Quelle est sa nouvelle aire, en cm² ?`, r: aire * k * k, aide: `Les aires sont multipliées par ${k} × ${k}.`, type: 'nombre' });
  const c = h.entier(3, 8) * 2; r.push({ q: `On forme un cœur avec un carré de ${c} cm de côté et deux demi-disques posés sur deux côtés voisins. Quelle est son aire, en cm², arrondie à l’unité ?`, r: Math.round(c * c + Math.PI * (c / 2) ** 2), aide: `Les deux demi-disques forment un disque de rayon ${c / 2} cm. Ajoute l’aire du carré.`, type: 'nombre' });
  return r;
}

// ---- pliage à plat : chaque couche est un polygone convexe ; plier = couper par une droite et refléter un côté.
const EPS = 1e-9, cote = (d, [x, y]) => d[0] * x + d[1] * y - d[2], miroir = (d, [x, y]) => { const s = 2 * cote(d, [x, y]) / (d[0] ** 2 + d[1] ** 2); return [x - s * d[0], y - s * d[1]]; };
function couper(p, d, signe) { const r = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], u = signe * cote(d, a), v = signe * cote(d, b); if (u >= -EPS) r.push(a); if ((u > EPS && v < -EPS) || (u < -EPS && v > EPS)) { const t = u / (u - v); r.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); } }); return r.filter((a, i) => Math.hypot(a[0] - r[(i + 1) % r.length][0], a[1] - r[(i + 1) % r.length][1]) > 1e-7); }
export const aire = (p) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
/** d = [a, b, c] : la partie où ax + by > c se rabat. dessus : vers l'observateur. */
export function plier(couches, d) { const reste = [], rabat = []; for (const l of couches) { const a = couper(l.p, d, -1), b = couper(l.p, d, 1); if (a.length > 2 && aire(a) > 1e-9) reste.push({ ...l, p: a }); if (b.length > 2 && aire(b) > 1e-9) rabat.unshift({ p: b.map((q) => miroir(d, q)), recto: !l.recto }); } return [...reste, ...rabat]; }
export const retourner = (c) => [...c].reverse().map((l) => ({ p: l.p.map(([x, y]) => [-x, y]), recto: !l.recto }));
const R2 = Math.SQRT1_2;
/** Cœur en origami : chaque étape est le résultat du calcul de pliage, pas un dessin. plis : segments à marquer sur l'étape précédente. */
export function etapesOrigami() {
  const depart = [{ p: [[0, 1], [1, 0], [0, -1], [-1, 0]], recto: false }], e = [{ t: 'Pose la feuille carrée sur la pointe, couleur dessous. Marque les deux diagonales, puis rouvre.', c: depart, pli: [[-1, 0, 1, 0], [0, -1, 0, 1]] }], suite = (t, c, pli) => e.push({ t, c, pli }); let c = depart;
  e[0].suivant = [[-0.5, 0.5, 0.5, 0.5]]; c = plier(c, [0, 1, 0.5]); suite('Rabats la pointe du haut sur le centre.', c, [[-0.75, -0.25, 0.75, -0.25]]);
  c = plier(c, [0, -1, 0.25]); suite('Rabats la pointe du bas jusqu’au bord du haut.', c, [[0, -0.25, 0.625, 0.375]]);
  c = plier(c, [R2, -R2, 0.25 * R2]); suite('Relève le côté droit : son bord vient se placer le long de la ligne du milieu.', c, [[0, -0.25, -0.625, 0.375]]);
  c = plier(c, [-R2, -R2, 0.25 * R2]); suite('Fais la même chose à gauche. Le cœur apparaît.', c, []);
  c = retourner(c); suite('Retourne le pliage.', c, [[-0.4, 0.65, -0.1, 0.65], [0.1, 0.65, 0.4, 0.65], [0.54, 0.2, 0.54, 0.5], [-0.54, 0.2, -0.54, 0.5]]);
  for (const d of [[0, 1, 0.65], [1, 0, 0.54], [-1, 0, 0.54]]) c = plier(c, d); suite('Rabats les quatre petites pointes pour arrondir le cœur.', c, []);
  suite('Retourne : ton cœur est prêt.', retourner(c), []); e.forEach((x, i) => { x.plis = i ? x.pli : x.suivant.concat(x.pli); }); return e;
}
