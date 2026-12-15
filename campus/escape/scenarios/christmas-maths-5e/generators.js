// Générateurs contrôlés de la banque pédagogique « Mission Noël – 5e ».
// Chaque générateur reçoit (rng, opts) et renvoie une liste d'énigmes au format commun :
// { id, mission, mechanic, title, prompt, data, solution, validator, hints[4], correction, difficulty,
//   duration, trace, mandatory, carnet }
import { Q, fmt, lcm, gcd } from '../../src/math/rational.js';
import { computeSteps } from '../../src/math/steps.js';
import { reflectAxis, reflectPoint, triangleStatus } from '../../src/math/validators.js';

const H = (o, r, i, a) => [o, r, i, a]; // 4 niveaux d'indices

// ------------------------------------------------------------------ N1
const N1_TEMPLATES = {
  easy: [
    r => { const b = r.int(2, 6), c = r.int(3, 9); const a = b * c + r.int(3, 20); return `${a} − ${b} × ${c}`; },
    r => { const a = r.int(5, 40), b = r.int(2, 9), c = r.int(2, 9); return `${a} + ${b} × ${c}`; },
    r => { const c = r.int(2, 6), q = r.int(2, 9); const a = r.int(10, 50); return `${a} − ${c * q} ÷ ${c}`; },
    r => { const a = r.int(20, 60), b = r.int(2, 15), c = r.int(2, 15); return `${a} − ${b} + ${c}`; }, // même priorité
  ],
  medium: [
    r => { const a = r.pick(['2,5', '1,5', '0,5', '4']); const c = r.int(1, 4); const b = c + r.pick([2, 4, 6]); return `${a} × (${b} − ${c})`; },
    r => { const c = r.pick([2, 4, 5]); const q = r.int(3, 12); const a = r.int(2, 9); const s = c * q; const b = r.int(1, s - 1); return `(${b} + ${s - b}) ÷ ${c} + ${a}`; },
    r => { const a = r.int(2, 6), q = r.int(2, 5), c = r.int(2, 5); return `${a * q * c} ÷ ${q} × ${c}`; }, // même priorité, quotient
    r => { const b = r.int(2, 5), c = r.int(2, 5); const a = b * c * r.int(2, 4); return `${a} ÷ ${b} ÷ ${c}`; },
  ],
  hard: [
    r => { const c = r.int(1, 4), d = r.int(1, 4), b = r.int(2, 3); const k = b * (c + d); const a = k * r.int(2, 6); return `${a} ÷ [${b} × (${c} + ${d})]`; },
    r => { const c = r.int(2, 4); const d = r.int(1, 3); const b = r.int(c * d + 1, c * d + 8); const a = r.pick(['1,5', '2', '0,5', '3']); return `${a} × [${b} − ${c} × ${d}]`; },
    r => { const a = r.int(2, 5), b = r.int(2, 5), c = r.int(1, 4), d = r.int(1, 3); return `${a} × (${b} + ${c}) − ${d} × ${a}`; },
  ],
};

const TRANSLATIONS = [
  { tpl: (a, b, c) => `la somme de ${a} et du produit de ${b} par ${c}`, expr: (a, b, c) => `${a} + ${b} × ${c}`, ok: () => true },
  { tpl: (a, b, c) => `la différence entre le produit de ${a} par ${b} et ${c}`, expr: (a, b, c) => `${a} × ${b} − ${c}`, ok: (a, b, c) => a * b > c },
  { tpl: (a, b, c) => `le quotient de la différence entre ${a} et ${b} par ${c}`, expr: (a, b, c) => `(${a} − ${b}) ÷ ${c}`, ok: (a, b, c) => a > b && (a - b) % c === 0 },
  { tpl: (a, b, c) => `le produit de la somme de ${a} et ${b} par ${c}`, expr: (a, b, c) => `(${a} + ${b}) × ${c}`, ok: () => true },
  { tpl: (a, b, c) => `la différence entre ${a} et le quotient de ${b} par ${c}`, expr: (a, b, c) => `${a} − ${b} ÷ ${c}`, ok: (a, b, c) => b % c === 0 && a > b / c },
];

export function genN1(rng, o) {
  const n = o.count;
  const out = [];
  // Énigme 1 : machine à engrenages
  const levels = n === 1 ? ['medium'] : n === 2 ? ['easy', 'hard'] : ['easy', 'medium', 'hard'];
  const exprs = levels.map(l => rng.pick(N1_TEMPLATES[l])(rng));
  out.push({
    id: 'N1-1', mission: 'N1', mechanic: 'opsMachine', title: 'La machine à engrenages',
    prompt: 'Pour remettre les engrenages dans l’ordre, choisis à chaque étape le calcul prioritaire, puis écris son résultat.',
    data: { items: exprs.map(e => computeSteps(e)) },
    validator: 'steps', reward: { item: 'gear-gold' },
    hints: H('Repère d’abord s’il y a des parenthèses ou des crochets.', 'Cours N1 : on calcule d’abord entre parenthèses (les plus intérieures), puis × et ÷, puis + et −. À priorité égale : de gauche à droite.', 'Dans une expression avec seulement × et ÷ (ou seulement + et −), on avance de gauche à droite.', 'Écris l’expression en entier à chaque ligne et ne fais qu’un seul calcul par ligne.'),
    difficulty: 1, duration: 4, mandatory: true,
    trace: 'Recopie chaque expression et écris une étape par ligne.',
    carnet: exprs.map(e => ({ q: `Calcule A = ${e}`, a: computeSteps(e) })),
  });
  // Énigme 2 : coffre à outils (traductions)
  const picks = rng.sample(TRANSLATIONS, Math.max(2, Math.min(n, 3)));
  const items = picks.map(t => {
    let a, b, c, tries = 0;
    do { a = rng.int(2, 15); b = rng.int(2, 9); c = rng.int(2, 6); tries++; } while ((!t.ok(a, b, c) || computeSteps(t.expr(a, b, c)).value.includes('/') || +computeSteps(t.expr(a, b, c)).value > 99 || +computeSteps(t.expr(a, b, c)).value < 1) && tries < 200);
    const expr = t.expr(a, b, c);
    return { phrase: t.tpl(a, b, c), expr, value: computeSteps(expr).value, tiles: [String(a), String(b), String(c)] };
  });
  const code = items.map(i => i.value).join('');
  out.push({
    id: 'N1-2', mission: 'N1', mechanic: 'translateLock', title: 'Le coffre à outils de Boulon',
    prompt: 'Retrouve les fragments du manuel, traduis chaque phrase par une expression avec les tuiles, calcule-la, puis ouvre le cadenas.',
    data: { items, codeRule: `Le code s’obtient en écrivant les résultats ${items.map((_, i) => 'du fragment ' + (i + 1)).join(' puis ')}, les uns à la suite des autres.`, code },
    validator: 'translate', reward: { item: 'wrench' },
    hints: H('Cherche l’opération effectuée en dernier : elle donne la nature de l’expression.', 'Cours N1 : somme → +, différence → −, produit → ×, quotient → ÷. « Le quotient de la différence… » : la différence se calcule d’abord, donc elle est entre parenthèses.', 'Une expression « somme de 3 et du produit de 2 par 4 » s’écrit 3 + 2 × 4 : le produit est prioritaire, pas besoin de parenthèses.', `Exemple résolu : « le quotient de la différence entre 14 et 8 par 2 » s’écrit (14 − 8) ÷ 2 = 3.`),
    difficulty: 2, duration: 5, mandatory: true,
    trace: 'Écris chaque expression traduite et son résultat.',
    carnet: items.map(i => ({ q: `Traduis par une expression puis calcule : « ${i.phrase} ».`, a: `${i.expr} = ${fmt(Q.parse(i.value))}` })).concat([{ q: 'Code du cadenas', a: code }]),
  });
  // Énigme 3 : générateur (distributivité)
  const k1 = rng.int(12, 49), k2 = rng.int(12, 49);
  const add = rng.pick([101, 102, 103, 1001, 1002]);
  const sub = rng.pick([99, 98, 999, 998]);
  const mk = (k, m, kind) => {
    const base = m > 500 ? 1000 : 100;
    const delta = Math.abs(m - base);
    const sign = kind === 'add' ? '+' : '−';
    const lines = [
      { id: 'L1', text: `${k} × (${fmt(base)} ${sign} ${delta})` },
      { id: 'L2', text: `${k} × ${fmt(base)} ${sign} ${k} × ${delta}` },
      { id: 'L3', text: `${fmt(k * base)} ${sign} ${fmt(k * delta)}` },
    ];
    const wrong = [
      { id: 'X1', text: `${k} × ${fmt(base)} ${sign} ${delta}` },
      { id: 'X2', text: `(${k} × ${fmt(base)}) ${sign === '+' ? '−' : '+'} ${k} × ${delta}` },
      { id: 'X3', text: `${k} + ${fmt(base)} ${sign} ${delta}` },
    ];
    const value = kind === 'add' ? k * base + k * delta : k * base - k * delta;
    return { start: `${k} × ${m}`, cards: rng.shuffle(lines.concat(wrong)), order: ['L1', 'L2', 'L3'], value, valueFr: fmt(value), kind };
  };
  const dItems = [mk(k1, add, 'add'), mk(k2, sub, 'sub')];
  if (n === 1) dItems.pop();
  out.push({
    id: 'N1-3', mission: 'N1', mechanic: 'stepAssembly', title: 'Le générateur',
    prompt: 'Utilise la distributivité : assemble les étapes du calcul dans le bon ordre, puis donne le résultat. Calculatrice interdite !',
    data: { items: dItems, requires: ['gear-gold', 'wrench'] },
    validator: 'assembly', reward: { crystal: 'N1' },
    hints: H('Écris le grand nombre comme 100 ou 1 000 plus ou moins un petit nombre.', 'Cours N1 : k × (a + b) = k × a + k × b et k × (a − b) = k × a − k × b.', '102 = 100 + 2 et 999 = 1 000 − 1. Chaque terme est multiplié par k.', `Exemple : 43 × 999 = 43 × (1 000 − 1) = 43 × 1 000 − 43 × 1 = 43 000 − 43 = 42 957.`),
    difficulty: 2, duration: 5, mandatory: true,
    trace: 'Écris toutes les étapes de la distributivité.',
    carnet: dItems.map(d => ({ q: `Calcule astucieusement ${d.start}`, a: d.order.map(id => d.cards.find(c => c.id === id).text).concat([d.valueFr]).join(' = ') })),
  });
  return out;
}

// ------------------------------------------------------------------ G1
const SHAPES = [ // polygones asymétriques (coordonnées entières locales)
  { name: 'drapeau', pts: [[0, 0], [1, 0], [1, 2], [3, 2], [2, 3], [3, 4], [0, 4]] },
  { name: 'botte', pts: [[0, 0], [3, 0], [3, 1], [1, 1], [1, 4], [0, 4]] },
  { name: 'sapin penché', pts: [[0, 0], [3, 0], [2, 1], [3, 1], [1, 4], [1, 1], [0, 1]] },
  { name: 'lettre F', pts: [[0, 0], [1, 0], [1, 2], [2, 2], [2, 3], [1, 3], [1, 4], [3, 4], [3, 5], [0, 5]] },
  { name: 'sucre d’orge', pts: [[1, 0], [2, 0], [2, 3], [3, 3], [3, 2], [4, 2], [4, 4], [1, 4]] },
];
const tr = (pts, dx, dy) => pts.map(([x, y]) => ({ x: x + dx, y: y + dy }));

export function genG1(rng, o) {
  const out = [];
  const W = 16, Hh = 12;
  // Énigme 1 : reconnaître
  const rec = ['axial', 'central'].map((kind, i) => {
    const s = rng.pick(SHAPES);
    let F1, F2, answer, cands;
    if (kind === 'axial') {
      const ax = 8; F1 = tr(s.pts, rng.int(2, 4), rng.int(2, 6));
      F2 = F1.map(p => reflectAxis(p, { type: 'v', x: ax }));
      cands = [{ id: 'd1', type: 'line', x1: ax, y1: 0, x2: ax, y2: Hh }, { id: 'd2', type: 'line', x1: ax - 1, y1: 0, x2: ax - 1, y2: Hh }, { id: 'O1', type: 'point', x: ax, y: 6 }, { id: 'O2', type: 'point', x: ax - 1, y: 5 }];
      answer = { kind: 'axial', el: 'd1' };
    } else {
      const O = { x: 8, y: 6 }; F1 = tr(s.pts, rng.int(2, 4), rng.int(1, 3));
      F2 = F1.map(p => reflectPoint(p, O));
      cands = [{ id: 'd1', type: 'line', x1: 8, y1: 0, x2: 8, y2: Hh }, { id: 'd2', type: 'line', x1: 0, y1: 6, x2: W, y2: 6 }, { id: 'O1', type: 'point', x: 8, y: 6 }, { id: 'O2', type: 'point', x: 7, y: 6 }];
      answer = { kind: 'central', el: 'O1' };
    }
    return { F1, F2, cands: rng.shuffle(cands), answer, shape: s.name };
  });
  out.push({
    id: 'G1-1', mission: 'G1', mechanic: 'symRecognize', title: 'Le miroir et le portail',
    prompt: 'Le portail ne s’ouvre que si tu reconnais la transformation : symétrie axiale (pliage) ou centrale (demi-tour) ? Clique ensuite sur son axe ou son centre.',
    data: { W, H: Hh, items: rng.shuffle(rec) }, validator: 'symRecognize',
    hints: H('Imagine que tu plies la feuille, puis que tu fais un demi-tour.', 'Cours G1 : deux figures sont symétriques par rapport à une droite si elles se superposent par pliage ; par rapport à un point si elles se superposent par un demi-tour autour de ce point.', 'Dans une symétrie centrale, la figure semble « retournée tête en bas » ; dans une symétrie axiale, elle est « en miroir ».', 'Vérifie avec un sommet : O doit être le milieu du segment qui joint un point et son image ; l’axe doit être la médiatrice de ce segment.'),
    difficulty: 1, duration: 3, mandatory: true, trace: 'Note le type de chaque symétrie.',
    carnet: rec.map((r, i) => ({ q: `Figure ${i + 1} : quelle symétrie transforme F1 en F2 ?`, a: r.answer.kind === 'axial' ? 'Symétrie axiale' : 'Symétrie centrale' })),
  });
  // Énigme 2 : vitraux (quadrillage 8×8, axe vertical ou horizontal, centre au milieu)
  const palette = ['#A94043', '#355D48', '#D5AC68', '#527DAD', '#8059AB'];
  const vit = ['axial', 'central'].map(kind => {
    const N = 8; const cells = {};
    const axisType = rng.pick(['v', 'h']);
    const count = rng.int(7, 10);
    let guard = 0;
    while (Object.keys(cells).length < count && guard++ < 200) {
      let i = rng.int(0, 3), j = rng.int(0, N - 1);
      if (kind === 'axial' && axisType === 'h') [i, j] = [j, i];
      if (kind === 'central') { i = rng.int(0, N - 1); j = rng.int(0, 3); }
      cells[`${i},${j}`] = rng.pick(palette);
    }
    const expected = {};
    for (const k in cells) {
      const [i, j] = k.split(',').map(Number);
      let ii, jj;
      if (kind === 'axial') { if (axisType === 'v') { ii = N - 1 - i; jj = j; } else { ii = i; jj = N - 1 - j; } }
      else { ii = N - 1 - i; jj = N - 1 - j; }
      expected[`${ii},${jj}`] = cells[k];
    }
    return { kind, N, axisType, given: cells, expected, palette };
  });
  out.push({
    id: 'G1-2', mission: 'G1', mechanic: 'stainedGlass', title: 'Les vitraux brisés',
    prompt: 'Place les cristaux manquants pour que chaque vitrail soit symétrique : le premier par rapport à l’axe rouge, le second par rapport au centre doré.',
    data: { items: vit }, validator: 'cells',
    hints: H('Compte les carreaux qui séparent chaque cristal de l’axe ou du centre.', 'Cours G1 : un point et son image sont à la même distance de l’axe (de part et d’autre) ; par symétrie centrale, le centre est le milieu du segment.', 'Pour la symétrie centrale, un cristal situé 2 carreaux à gauche et 1 en haut du centre a son image 2 carreaux à droite et 1 en bas.', 'Traite les cristaux un par un, de couleur en couleur, en comptant les carreaux dans les deux directions.'),
    difficulty: 2, duration: 5, mandatory: true, trace: 'Colorie les vitraux complétés dans le carnet.',
    carnet: vit.map(v => ({ q: `Complète le vitrail par symétrie ${v.kind === 'axial' ? 'axiale' : 'centrale'}.`, grid: v })),
  });
  // Énigme 3 : sceau magique
  const mkSeal = (level) => {
    let pts, O, guard = 0;
    do {
      const nv = rng.pick([3, 4]);
      O = { x: rng.int(6, 10), y: rng.int(5, 7) };
      if (level === 4) {
        pts = Array.from({ length: nv }, (_, k) => { const ang = (k / nv) * Math.PI * 2 + rng.next() * 0.5; const rr = rng.int(2, 3); return { x: O.x + Math.round(Math.cos(ang) * rr) + (k === 0 ? 1 : 0), y: O.y + Math.round(Math.sin(ang) * rr) }; });
      } else {
        const bx = O.x - rng.int(3, 5), by = O.y - rng.int(-2, 3);
        pts = nv === 3 ? [{ x: bx, y: by }, { x: bx - rng.int(1, 3), y: by + rng.int(2, 4) }, { x: bx + rng.int(0, 2), y: by + rng.int(1, 3) }]
          : [{ x: bx, y: by }, { x: bx - 2, y: by + rng.int(1, 2) }, { x: bx - rng.int(1, 3), y: by + rng.int(3, 4) }, { x: bx + 1, y: by + rng.int(2, 3) }];
      }
      guard++;
    } while (guard < 100 && (pts.concat(pts.map(p => reflectPoint(p, O)))).some(p => p.x < 0 || p.x > W || p.y < 0 || p.y > Hh || (p.x === O.x && p.y === O.y)) || new Set(pts.map(p => p.x + ',' + p.y)).size !== pts.length);
    const labels = 'ABCD'.slice(0, pts.length).split('');
    const P = pts.map((p, i) => ({ ...p, label: labels[i] }));
    const images = P.map(p => ({ ...reflectPoint(p, O), label: p.label + '′' }));
    const segs = labels.map((l, i) => [l + '′', labels[(i + 1) % labels.length] + '′']);
    return { level, O, P, images, segs, grid: level !== 3, W, H: Hh };
  };
  const seals = [mkSeal(1), mkSeal(2)];
  const bonusSeals = [mkSeal(3), mkSeal(4)];
  out.push({
    id: 'G1-3', mission: 'G1', mechanic: 'seal', title: 'Le sceau magique',
    prompt: 'Construis l’image du sceau par la symétrie de centre O : niveau 1, place les images des sommets ; niveau 2, place-les puis trace la figure.',
    data: { items: seals }, validator: 'construction', reward: { crystal: 'G1' },
    hints: H('Pour chaque sommet, compte le déplacement jusqu’à O.', 'Cours G1 : le symétrique de A par rapport à O est le point A′ tel que O est le milieu de [AA′].', 'Si pour aller de A à O on fait +3 carreaux à droite et +1 en bas, on refait le même trajet depuis O pour arriver à A′.', 'Place A′, B′, C′… un par un, puis relie A′B′, B′C′… dans le même ordre que la figure de départ.'),
    difficulty: 2, duration: 6, mandatory: true, trace: 'Construis les images dans le carnet sur le quadrillage imprimé.',
    carnet: seals.map(s => ({ q: `Niveau ${s.level} : construis l’image par la symétrie de centre O.`, seal: s })),
  });
  out.push({
    id: 'G1-B', mission: 'G1', mechanic: 'seal', title: 'Sceaux experts (bonus)',
    prompt: 'Niveau 3 : sur fond blanc, avec la demi-droite et le compas. Niveau 4 : le centre est à l’intérieur de la figure.',
    data: { items: bonusSeals }, validator: 'construction', bonus: true,
    hints: H('Sur fond blanc, utilise les instruments comme sur ta feuille.', 'Méthode G1 : trace la demi-droite [AO), puis un arc de centre O et de rayon OA.', 'L’image A′ est l’intersection de la demi-droite et de l’arc.', 'Recommence pour chaque sommet puis relie les images.'),
    difficulty: 3, duration: 6, mandatory: false, trace: '',
    carnet: [],
  });
  return out;
}

// ------------------------------------------------------------------ N2
export function genN2(rng, o) {
  const out = [];
  // Énigme 1 : guirlandes / périmètres
  const k = rng.int(2, 5), m = rng.int(1, 4);
  const sub = rng.int(6, 15);
  const variant = rng.pick(['garland', 'garland', 'perimeter']);
  let g;
  if (variant === 'garland') {
    g = { kind: 'garland', k, m, expected: `${k}x + ${m}`, xValue: sub, value: k * sub + m,
      text: `Chaque section de guirlande porte ${k} étoiles, et on ajoute ${m === 1 ? 'une étoile' : m + ' étoiles'} aux extrémités. On appelle x le nombre de sections.` };
  } else {
    const w = rng.int(2, 9);
    g = { kind: 'perimeter', w, expected: `2x + ${2 * w}`, xValue: sub, value: 2 * sub + 2 * w,
      text: `Le tapis de l’atelier est un rectangle de longueur x mètres et de largeur ${w} mètres. On veut le border d’une guirlande.` };
  }
  out.push({
    id: 'N2-1', mission: 'N2', mechanic: 'garland', title: 'La machine à guirlandes',
    prompt: 'Exprime en fonction de x le nombre d’étoiles (ou la longueur de guirlande), puis utilise ta formule pour régler la machine.',
    data: g, validator: 'expression',
    hints: H('Commence par compter pour 1, 2 puis 3 sections : qu’est-ce qui change ?', 'Cours N2 : une expression littérale est une suite d’opérations où un nombre est désigné par une lettre. On peut écrire 3 × x = 3x.', g.kind === 'garland' ? `À chaque section on ajoute ${k} étoiles : il y a donc ${k} × x étoiles sur les sections, plus celles des extrémités.` : 'Périmètre d’un rectangle : 2 longueurs + 2 largeurs.', g.kind === 'garland' ? `Nombre d’étoiles = ${k} × x + ${m} = ${k}x + ${m}. Pour x = ${sub} : ${k} × ${sub} + ${m}.` : `P = x + x + ${g.w} + ${g.w} = 2x + ${2 * g.w}. Pour x = ${sub} : 2 × ${sub} + ${2 * g.w}.`),
    difficulty: 2, duration: 5, mandatory: true, trace: 'Définis la variable, écris l’expression et la substitution.',
    carnet: [{ q: g.text + ` Exprime en fonction de x, puis calcule pour x = ${sub}.`, a: `${g.expected} ; pour x = ${sub} : ${g.value}` }],
  });
  // Énigme 2 : circuits littéraux (simplifier)
  const BANK = [
    () => { const a = rng.int(2, 6), b = rng.int(2, 6); return { src: `${a} × a × ${b}`, exp: `${a * b}a` }; },
    () => { const a = rng.int(2, 9); return { src: `${a} × b × b`, exp: `${a}b²` }; },
    () => ({ src: 'x × x × x', exp: 'x³' }),
    () => { const a = rng.int(2, 9), b = rng.int(2, 9); return { src: `${a} × (${b} + a)`, exp: `${a}(${b} + a)` }; },
    () => ({ src: '1 × c', exp: 'c' }),
    () => ({ src: '0 × y', exp: '0' }),
    () => { const a = rng.int(2, 7), b = rng.int(2, 7); return { src: `${a}a + ${b}a`, exp: `${a + b}a` }; },
    () => ({ src: 'a × b × a', exp: 'a²b' }),
    () => { const a = rng.int(2, 9); return { src: `y × ${a}`, exp: `${a}y` }; },
  ];
  const nb = o.count === 1 ? 2 : o.count === 2 ? 2 : 3;
  const circ = rng.sample(BANK, nb).map(f => f());
  out.push({
    id: 'N2-2', mission: 'N2', mechanic: 'simplify', title: 'Les circuits littéraux',
    prompt: 'Chaque circuit affiche une expression trop longue. Assemble avec les tuiles son écriture la plus simple possible.',
    data: { items: circ }, validator: 'expression-simplified',
    hints: H('Peux-tu supprimer des signes × ? Peux-tu regrouper des nombres ?', 'Cours N2 : on peut supprimer × devant une lettre ou une parenthèse ; a × a = a² ; a × a × a = a³ ; 1 × a = a ; 0 × a = 0.', 'Regroupe d’abord les nombres entre eux, puis les lettres identiques. Le nombre se place devant la lettre.', 'Exemples : 2 × a × 5 = 10a ; 3 × b × b = 3b² ; a × b × a = a²b.'),
    difficulty: 2, duration: 4, mandatory: true, trace: 'Écris les expressions simplifiées.',
    carnet: circ.map(c => ({ q: `Simplifie : ${c.src}`, a: c.exp })),
  });
  // Énigme 3 : synchronisation (tester une égalité)
  let a1, b1, c1, d1, x0, guard = 0;
  do { a1 = rng.int(2, 6); c1 = rng.int(1, a1 - 1); x0 = rng.int(2, 7); b1 = rng.int(1, 12); d1 = (a1 - c1) * x0 + b1; guard++; } while ((d1 > 40) && guard < 100);
  const eq = { left: `${a1}x + ${b1}`, right: `${c1 === 1 ? '' : c1}x + ${d1}` };
  let xFalse = x0 + rng.pick([-2, -1, 1, 2]); if (xFalse < 0) xFalse = x0 + 2;
  const tests = rng.shuffle([x0, xFalse]).map(x => ({ x, L: a1 * x + b1, R: c1 * x + d1, ok: a1 * x + b1 === c1 * x + d1 }));
  out.push({
    id: 'N2-3', mission: 'N2', mechanic: 'equalityTest', title: 'La synchronisation',
    prompt: 'Les deux rouages sont synchronisés seulement si l’égalité est vraie. Calcule séparément chaque membre pour chaque valeur, puis conclus.',
    data: { ...eq, tests }, validator: 'equalityTest', reward: { crystal: 'N2' },
    hints: H('Calcule le membre de gauche, puis celui de droite, séparément.', 'Cours N2 : une égalité est vraie quand ses deux membres ont la même valeur.', `Attention au × sous-entendu : ${a1}x signifie ${a1} × x.`, `Pour x = ${tests[0].x} : ${a1} × ${tests[0].x} + ${b1} = ${tests[0].L} et ${c1} × ${tests[0].x} + ${d1} = ${tests[0].R}.`),
    difficulty: 2, duration: 5, mandatory: true, trace: 'Calcule séparément chaque membre et écris une phrase de conclusion.',
    carnet: tests.map(t => ({ q: `L’égalité ${eq.left} = ${eq.right} est-elle vraie pour x = ${t.x} ?`, a: `D’une part ${t.L}, d’autre part ${t.R} : l’égalité est ${t.ok ? 'vraie' : 'fausse'}.` })),
  });
  // Coffre facultatif des carrés parfaits (0² à 12²)
  const sq = Array.from({ length: 13 }, (_, i) => i);
  const chall = [
    (() => { const n = rng.int(2, 12); return { kind: 'calc', q: `${n}²`, a: String(n * n), n }; })(),
    (() => { const n = rng.int(2, 12); return { kind: 'root', q: `${n * n} est le carré de quel entier ?`, a: String(n), n }; })(),
    (() => { const cands = rng.shuffle([rng.pick(sq.slice(2)) ** 2, rng.pick([20, 32, 45, 50, 72, 90, 110, 130]), rng.pick([18, 27, 40, 60, 99, 120])]); const good = cands.find(v => Number.isInteger(Math.sqrt(v)) && Math.sqrt(v) <= 12); return { kind: 'recog', q: `Lequel est un carré parfait ? ${cands.join(' ; ')}`, choices: cands.map(String), a: String(good), n: Math.sqrt(good) }; })(),
  ];
  out.push({
    id: 'N2-B', mission: 'N2', mechanic: 'quickChallenges', title: 'Coffre des carrés parfaits (facultatif)',
    prompt: 'Les carrés parfaits de 0² à 12² ouvrent ce coffre secret… et le passage vers le laboratoire secret !',
    data: { items: chall, gridVisual: true }, validator: 'quick', bonus: true, reward: { secret: 'secret-lab' },
    hints: H('Un carré parfait est le carré d’un entier.', 'Liste à connaître : 0, 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144.', 'n² = n × n : un carré de n carreaux de côté.', 'Exemple : 7² = 49 car 7 × 7 = 49.'),
    difficulty: 1, duration: 2, mandatory: false, trace: '', carnet: [],
  });
  return out;
}

// ------------------------------------------------------------------ G2
export function genG2(rng, o) {
  const out = [];
  const solids = [
    { id: 'cube', name: 'Cube', type: 'prism', base: 4, a: 3, F: 6, S: 8, A: 12, bases: 'any' },
    { id: 'pave', name: 'Pavé droit', type: 'prism', base: 4, a: 4, b: 2, h: 3, F: 6, S: 8, A: 12, bases: 'any' },
    { id: 'tri', name: 'Prisme droit à base triangulaire', type: 'prism', base: 3, h: 4, F: 5, S: 6, A: 9, bases: 'tri' },
    { id: 'hex', name: 'Prisme droit à base hexagonale', type: 'prism', base: 6, h: 3, F: 8, S: 12, A: 18, bases: 'poly' },
    { id: 'cyl', name: 'Cylindre de révolution', type: 'cylinder', r: rng.int(2, 4), h: rng.int(4, 8) },
  ];
  const ident = rng.sample(solids.filter(s => s.id !== 'cube'), o.count >= 2 ? 3 : 2);
  if (!ident.find(s => s.id === 'cyl')) ident[ident.length - 1] = solids[4];
  out.push({
    id: 'G2-1', mission: 'G2', mechanic: 'solidInspect', title: 'Identifier les cadeaux',
    prompt: 'Fais tourner chaque cadeau. Nomme le solide, sélectionne ses bases, puis complète sa fiche.',
    data: { items: ident }, validator: 'solid',
    hints: H('Fais tourner le solide pour voir toutes ses faces.', 'Cours G2 : un prisme droit a deux bases polygonales identiques et parallèles, ses faces latérales sont des rectangles. Un cylindre a deux bases qui sont des disques.', 'Pour un prisme dont la base a n côtés : n + 2 faces, 2n sommets, 3n arêtes.', 'Le cylindre n’a ni sommet ni arête au sens des polyèdres : on donne son rayon et sa hauteur.'),
    difficulty: 1, duration: 5, mandatory: true, trace: 'Complète les fiches des solides.',
    carnet: ident.map(s => ({ q: `Fiche du solide n°${ident.indexOf(s) + 1}`, a: s.type === 'cylinder' ? `Cylindre de révolution, rayon ${s.r} cm, hauteur ${s.h} cm` : `${s.name} : ${s.F} faces, ${s.S} sommets, ${s.A} arêtes` })),
  });
  // Énigme 2 : patrons
  const tri = rng.pick([[3, 4, 5], [4, 4, 4], [3, 3, 4], [5, 5, 6]]);
  const hPr = rng.int(4, 7);
  const cr = rng.int(1, 2) + 1, ch = rng.int(3, 6);
  const netsPrism = rng.shuffle([
    { id: 'P-ok', ok: true, kind: 'prism', tri, h: hPr, desc: 'Trois rectangles en bande et deux triangles de part et d’autre' },
    { id: 'P-miss', ok: false, kind: 'prism', tri, h: hPr, missing: true, desc: 'Une face manquante' },
    { id: 'P-same', ok: false, kind: 'prism', tri, h: hPr, sameSide: true, desc: 'Les deux triangles du même côté de la même face' },
    { id: 'P-dim', ok: false, kind: 'prism', tri: [tri[0], tri[1], tri[2] + 2], triDraw: tri, h: hPr, wrongDim: true, desc: 'Une face latérale de mauvaise dimension' },
  ]);
  const netsCyl = rng.shuffle([
    { id: 'C-ok', ok: true, kind: 'cyl', r: cr, h: ch },
    { id: 'C-len', ok: false, kind: 'cyl', r: cr, h: ch, wrongLen: true },
    { id: 'C-same', ok: false, kind: 'cyl', r: cr, h: ch, sameSide: true },
    { id: 'C-rad', ok: false, kind: 'cyl', r: cr, h: ch, wrongRadius: true },
  ]);
  out.push({
    id: 'G2-2', mission: 'G2', mechanic: 'netChoice', title: 'Les patrons mélangés',
    prompt: 'Trouve le seul patron qui permet de fabriquer chaque emballage. Après ta réponse, Ruban te montre le pliage en 3D.',
    data: { items: [{ target: { kind: 'prism', tri, h: hPr }, nets: netsPrism }, { target: { kind: 'cyl', r: cr, h: ch }, nets: netsCyl }] }, validator: 'netChoice',
    hints: H('Compte les faces du patron et compare avec le solide.', 'Cours G2 : patron du cylindre = un rectangle (largeur = hauteur, longueur = périmètre de la base) et deux disques de part et d’autre.', 'Dans un patron de prisme, chaque base doit pouvoir se replier sur une face différente du « dessus » et du « dessous ».', 'Vérifie les dimensions : les côtés qui se recollent doivent avoir la même longueur. La longueur du rectangle du cylindre vaut 2 × π × rayon.'),
    difficulty: 2, duration: 5, mandatory: true, trace: '',
    carnet: [{ q: `Le prisme a pour base un triangle de côtés ${tri.join(', ')} cm et pour hauteur ${hPr} cm. Dessine son patron (à main levée, avec les dimensions).`, a: `3 rectangles ${hPr}×${tri[0]}, ${hPr}×${tri[1]}, ${hPr}×${tri[2]} et 2 triangles ${tri.join('-')}` }],
  });
  // Énigme 3 : emballage sur mesure
  const r = rng.int(2, 4), h = rng.int(5, 9);
  const pt = rng.pick([[3, 4, 5], [5, 5, 6], [4, 5, 6]]), ph = rng.int(5, 8);
  const pool = rng.shuffle([
    ...pt.map((s, i) => ({ id: 'R' + i, kind: 'rect', w: ph, l: s, need: 1 })),
    { id: 'Rx', kind: 'rect', w: ph, l: pt[2] + 1, need: 0 },
    { id: 'Ry', kind: 'rect', w: ph + 1, l: pt[0], need: 0 },
    { id: 'T', kind: 'tri', sides: pt, need: 2 },
    { id: 'Tx', kind: 'tri', sides: [pt[0], pt[1], pt[1]], need: 0 },
  ]);
  out.push({
    id: 'G2-3', mission: 'G2', mechanic: 'customWrap', title: 'L’emballage sur mesure',
    prompt: 'Calcule les dimensions des pièces de papier, puis choisis exactement les faces nécessaires au patron.',
    data: { cyl: { r, h, len: `${2 * r}π`, approx: Math.round(2 * r * Math.PI * 10) / 10 }, prism: { tri: pt, h: ph, pool } },
    validator: 'customWrap', reward: { crystal: 'G2' },
    hints: H('Commence par le cylindre : quelle face devient le rectangle ?', 'Cours G2 : largeur du rectangle = hauteur du cylindre ; longueur = périmètre du disque = 2 × π × r.', `Ici, 2 × π × ${r} = ${2 * r}π cm ≈ ${fmt(Q.fromDecimalString(String(Math.round(2 * r * Math.PI * 10) / 10)))} cm au dixième.`, `Pour le prisme : chaque face latérale a pour dimensions ${ph} cm (la hauteur) et un côté du triangle ; il faut aussi deux triangles identiques.`),
    difficulty: 2, duration: 6, mandatory: true, trace: 'Écris les dimensions des faces.',
    carnet: [{ q: `Cylindre de rayon ${r} cm et de hauteur ${h} cm : dimensions du rectangle du patron ?`, a: `${h} cm × ${2 * r}π cm (≈ ${String(Math.round(2 * r * Math.PI * 10) / 10).replace('.', ',')} cm)` }, { q: `Prisme droit de hauteur ${ph} cm à base triangulaire ${pt.join(', ')} cm : liste des faces ?`, a: `3 rectangles ${pt.map(s => ph + '×' + s).join(', ')} et 2 triangles ${pt.join('-')}` }],
  });
  out.push({
    id: 'G2-B', mission: 'G2', mechanic: 'cavalier', title: 'Perspective cavalière (bonus)',
    prompt: 'Complète le dessin du pavé en perspective cavalière : clique sur les arêtes manquantes, et choisis lesquelles sont cachées (pointillés).',
    data: { box: { w: 4, h: 3, d: 2 } }, validator: 'cavalier', bonus: true,
    hints: H('La face avant est dessinée en vraie grandeur.', 'Cours G2 : en perspective cavalière, les parallèles restent parallèles et les arêtes cachées sont en pointillés.', 'Les fuyantes sont toutes parallèles entre elles.', 'Trois arêtes sont cachées : elles partent du sommet arrière en bas à gauche.'),
    difficulty: 2, duration: 3, mandatory: false, trace: '', carnet: [],
  });
  return out;
}

// ------------------------------------------------------------------ N3
const fr = (n, d) => ({ n, d });
export function genN3(rng, o) {
  const out = [];
  const bases = rng.sample([[1, 2], [3, 4], [2, 3], [1, 3], [3, 5], [1, 4], [5, 6], [2, 5]], 3);
  const pairs = bases.map(([n, d]) => { const k = rng.int(2, 4); return { a: fr(n, d), b: fr(n * k, d * k) }; });
  const extra = pairs.map(p => ({ given: p.a, den: p.a.d * rng.int(2, 5) }));
  out.push({
    id: 'N3-1', mission: 'N3', mechanic: 'fractionMatch', title: 'Les tablettes équivalentes',
    prompt: 'Associe les tablettes qui représentent la même quantité de chocolat, puis complète les bons de commande.',
    data: { pairs, extra: extra.slice(0, o.count >= 2 ? 2 : 1) }, validator: 'fractionMatch',
    hints: H('Compare la part de chocolat colorée, pas le nombre de carreaux.', 'Cours N3 : un quotient ne change pas si l’on multiplie numérateur et dénominateur par un même nombre non nul.', 'Pour passer de 2/3 à …/12, on multiplie le dénominateur par 4 : il faut multiplier le numérateur par 4 aussi.', 'Exemple : 3/4 = (3 × 3)/(4 × 3) = 9/12.'),
    difficulty: 1, duration: 4, mandatory: true, trace: 'Écris les égalités de fractions.',
    carnet: pairs.map(p => ({ q: `${p.a.n}/${p.a.d} = ?/${p.b.d}`, a: `${p.b.n}/${p.b.d}` })),
  });
  // Énigme 2 : ranger
  const sets = [
    () => { const d = rng.pick([7, 9, 11]); const ns = rng.sample([1, 2, 3, 4, 5, 6], 4); return ns.map(n => fr(n, d)); },
    () => { const d = rng.pick([3, 4, 5]); const m = d * rng.pick([2, 3]); const cand = [fr(1, d), fr(2, d), fr(1, m), fr(m - 1, m), fr(d + 1, m)]; return rng.sample(cand, 4); },
    () => rng.pick([[fr(1, 2), fr(2, 3), fr(3, 4), fr(5, 6)], [fr(1, 3), fr(2, 5), fr(1, 2), fr(3, 4)], [fr(2, 3), fr(3, 5), fr(5, 6), fr(1, 4)]]),
  ];
  const which = o.count === 1 ? [2] : o.count === 2 ? [1, 2] : [0, 1, 2];
  const orders = which.map(i => {
    let fs = sets[i](); // supprimer les doublons de valeur
    const seen = new Set(); fs = fs.filter(f => { const q = new Q(f.n, f.d).toString(); if (seen.has(q)) return false; seen.add(q); return true; });
    const sorted = fs.slice().sort((x, y) => new Q(x.n, x.d).cmp(new Q(y.n, y.d)));
    return { shuffled: rng.shuffle(fs), sorted };
  });
  out.push({
    id: 'N3-2', mission: 'N3', mechanic: 'fractionOrder', title: 'Les commandes à ranger',
    prompt: 'Range les commandes de chocolat dans l’ordre croissant pour que la machine les livre.',
    data: { items: orders }, validator: 'order',
    hints: H('Les fractions ont-elles le même dénominateur ?', 'Cours N3 : à dénominateur égal, la plus petite fraction a le plus petit numérateur. Sinon, on réduit au même dénominateur.', 'Cherche un multiple commun à tous les dénominateurs (par exemple 12 pour 2, 3, 4 et 6).', 'Exemple : 1/2 = 6/12 ; 2/3 = 8/12 ; 3/4 = 9/12 ; 5/6 = 10/12 donc 1/2 < 2/3 < 3/4 < 5/6.'),
    difficulty: 2, duration: 4, mandatory: true, trace: 'Écris les fractions réduites au même dénominateur.',
    carnet: orders.map(x => ({ q: 'Range dans l’ordre croissant : ' + x.shuffled.map(f => `${f.n}/${f.d}`).join(' ; '), a: x.sorted.map(f => `${f.n}/${f.d}`).join(' < ') })),
  });
  // Énigme 3 : addition / soustraction
  const OPS = [
    () => { const d1 = rng.pick([2, 3, 4]), k = rng.pick([2, 3]); const d2 = d1 * k; return { a: fr(1, d1), b: fr(rng.int(1, d2 - 1), d2), op: '+' }; },
    () => { const d1 = rng.pick([3, 4, 5]), d2 = rng.pick([2, 3, 4, 5, 7].filter(x => gcd(x, d1) === 1)); return { a: fr(1, d1), b: fr(1, d2), op: '+' }; },
    () => { const d = rng.pick([6, 8, 10]); const half = d / 2; return { a: fr(rng.int(half + 1, d - 1), d), b: fr(1, rng.pick([2, half].filter(x => d % x === 0))), op: '−' }; },
    () => { const d1 = rng.pick([7, 5]), d2 = d1 === 7 ? 5 : 3; return { a: fr(3, d1), b: fr(2, d2), op: '−' }; },
  ];
  const ops = rng.sample(OPS, o.count >= 3 ? 3 : 2).map(f => {
    let { a, b, op } = f();
    const A = new Q(a.n, a.d), B = new Q(b.n, b.d);
    if (op === '−' && A.cmp(B) < 0) [a, b] = [b, a];
    const den = lcm(a.d, b.d);
    const ea = fr(a.n * den / a.d, den), eb = fr(b.n * den / b.d, den);
    const res = op === '+' ? new Q(a.n, a.d).add(new Q(b.n, b.d)) : new Q(a.n, a.d).sub(new Q(b.n, b.d));
    return { a, b, op, den, ea, eb, raw: fr(op === '+' ? ea.n + eb.n : ea.n - eb.n, den), result: res.toString() };
  });
  out.push({
    id: 'N3-3', mission: 'N3', mechanic: 'fractionCalc', title: 'Réparer la machine à chocolat',
    prompt: 'Calcule les quantités utilisées et restantes : dénominateur commun, fractions équivalentes, puis résultat.',
    data: { items: ops }, validator: 'fractionCalc', reward: { crystal: 'N3' },
    hints: H('Les deux fractions ont-elles le même dénominateur ?', 'Cours N3 : pour additionner (ou soustraire) deux fractions de dénominateurs différents, on les réduit d’abord au même dénominateur.', 'Le dénominateur commun peut être le produit des deux dénominateurs, ou un multiple commun plus petit.', 'Exemple : 1/3 + 1/4 = 4/12 + 3/12 = 7/12.'),
    difficulty: 2, duration: 6, mandatory: true, trace: 'Écris la mise au même dénominateur et le calcul.',
    carnet: ops.map(x => ({ q: `Calcule ${x.a.n}/${x.a.d} ${x.op} ${x.b.n}/${x.b.d}`, a: `${x.ea.n}/${x.den} ${x.op} ${x.eb.n}/${x.den} = ${x.raw.n}/${x.den}` + (x.result !== `${x.raw.n}/${x.den}` ? ` = ${x.result}` : '') })),
  });
  return out;
}

// ------------------------------------------------------------------ D1
export function genD1(rng, o) {
  const base = { n: 12, farine: 180, beurre: 60, sucre: 40 };
  const orders = o.count === 1 ? [6] : o.count === 2 ? [rng.pick([18, 24, 30])] : [rng.pick([6, 18]), rng.pick([24, 30, 36])];
  const items = orders.map(n => ({ n, farine: base.farine * n / 12, beurre: base.beurre * n / 12, sucre: base.sucre * n / 12 }));
  return [{
    id: 'D1-1', mission: 'D1', mechanic: 'recipe', title: 'La recette des biscuits',
    prompt: 'Retrouve la recette dans le grimoire, lis les bons de commande, calcule les quantités puis règle la balance.',
    data: { base, items }, validator: 'recipe', reward: { crystal: 'D1' },
    hints: H('Compare le nombre de biscuits commandés avec les 12 de la recette.', 'Cours D1 : on peut multiplier, diviser ou additionner des colonnes d’un tableau de proportionnalité, ou passer par l’unité.', `Pour 6 biscuits, c’est la moitié de 12 ; pour 18, c’est 12 + 6 ; pour 30, c’est 12 + 12 + 6.`, `Passage à l’unité : 180 g ÷ 12 = 15 g de farine par biscuit, puis on multiplie par le nombre de biscuits.`),
    difficulty: 1, duration: 5, mandatory: true, trace: 'Fais un tableau ou écris ton raisonnement proportionnel.',
    carnet: items.map(i => ({ q: `Quantités pour ${i.n} biscuits ?`, a: `farine ${i.farine} g ; beurre ${i.beurre} g ; sucre ${i.sucre} g` })),
  }];
}

// ------------------------------------------------------------------ G3
export function genG3(rng, o, enabledSub) {
  const out = [];
  const subs = enabledSub || { triangle: true, mediatrice: true, cercle: true, hauteur: true, mediane: true, gravite: true };
  if (subs.triangle) {
    const sets = rng.shuffle([[4, 5, 6], [2, 3, 5], [3, 4, 8]].map(s => rng.shuffle(s)));
    out.push({
      id: 'G3-1', mission: 'G3', mechanic: 'triangleBeams', title: 'La charpente triangulaire',
      prompt: 'Pour chaque lot de poutres, compare la plus grande longueur à la somme des deux autres, puis conclus.',
      data: { items: sets.map(s => ({ beams: s, status: triangleStatus(...s), max: Math.max(...s), sum: s.reduce((a, b) => a + b) - Math.max(...s) })) }, validator: 'triangle',
      hints: H('Repère la plus longue poutre.', 'Cours G3 : on compare la plus grande longueur à la somme des deux autres.', 'Inférieure : constructible. Égale : triangle aplati. Supérieure : non constructible.', 'Exemple : 3, 4, 8 : 8 > 3 + 4 = 7, donc non constructible.'),
      difficulty: 1, duration: 3, mandatory: false, trace: 'Justifie avec l’inégalité triangulaire.',
      carnet: sets.map(s => ({ q: `Poutres ${s.join(' ; ')} : triangle constructible ?`, a: { constructible: 'constructible', aplati: 'aplati', impossible: 'non constructible' }[triangleStatus(...s)] })),
    });
  }
  const A = { x: rng.int(2, 5), y: rng.int(2, 4) }, B = { x: rng.int(11, 14), y: rng.int(5, 9) };
  if (subs.mediatrice) out.push({ id: 'G3-2', mission: 'G3', mechanic: 'geoTask', title: 'La mangeoire équitable', prompt: 'Construis la médiatrice du segment [AB] (avec le compas et la règle), puis place la mangeoire M sur cette médiatrice.', data: { task: 'mediatrice', pts: { A, B }, W: 16, H: 12 }, validator: 'geo', hints: H('La mangeoire doit être à égale distance de A et de B.', 'Cours G3 : la médiatrice d’un segment est la droite perpendiculaire à ce segment en son milieu. Tout point de la médiatrice est à égale distance des extrémités.', 'Avec le compas : trace deux arcs de même rayon centrés en A et en B ; ils se coupent en deux points.', 'La droite passant par les deux points d’intersection des arcs est la médiatrice.'), difficulty: 2, duration: 4, mandatory: false, trace: '', carnet: [{ q: 'Construis la médiatrice de [AB].', a: 'Droite perpendiculaire à [AB] en son milieu.' }] });
  const T = [{ x: 3, y: 3 }, { x: 13, y: 4 }, { x: rng.int(6, 9), y: rng.int(9, 10) }];
  if (subs.cercle) out.push({ id: 'G3-3', mission: 'G3', mechanic: 'geoTask', title: 'La lanterne des trois enclos', prompt: 'Construis deux médiatrices du triangle des enclos, place la lanterne L à leur intersection, puis trace le cercle circonscrit.', data: { task: 'cercle', pts: { A: T[0], B: T[1], C: T[2] }, W: 16, H: 12 }, validator: 'geo', hints: H('La lanterne doit être à égale distance des trois enclos.', 'Cours G3 : les médiatrices d’un triangle sont concourantes au centre du cercle circonscrit.', 'Deux médiatrices suffisent pour trouver le point de concours.', 'Trace le cercle de centre L passant par A : il passe aussi par B et C.'), difficulty: 3, duration: 5, mandatory: false, trace: '', carnet: [] });
  const O3 = [{ x: 2, y: 9 }, { x: 7, y: 9 }, { x: 13, y: 3 }]; // triangle obtus : hauteur issue de C extérieure
  if (subs.hauteur) out.push({ id: 'G3-4', mission: 'G3', mechanic: 'geoTask', title: 'Le pilier de l’étable', prompt: 'Trace la hauteur issue de C : la droite qui passe par C et qui est perpendiculaire à (AB). Attention, elle peut être extérieure au triangle !', data: { task: 'hauteur', pts: { A: O3[0], B: O3[1], C: O3[2] }, W: 16, H: 12 }, validator: 'geo', hints: H('Le pilier part de C et tombe perpendiculairement sur la droite (AB).', 'Cours G3 : la hauteur issue d’un sommet passe par ce sommet et est perpendiculaire au côté opposé.', 'Prolonge le côté [AB] si nécessaire : la hauteur peut être extérieure.', 'Utilise l’équerre : choisis la droite (AB) puis le point C.'), difficulty: 2, duration: 4, mandatory: false, trace: '', carnet: [] });
  const T5 = [{ x: 2, y: 3 }, { x: 14, y: 3 }, { x: rng.int(4, 10), y: 10 }];
  if (subs.mediane) out.push({ id: 'G3-5', mission: 'G3', mechanic: 'geoTask', title: 'La décoration partagée', prompt: 'Partage la décoration en deux triangles de même aire : place le milieu I de [AB] puis trace la médiane (CI).', data: { task: 'mediane', pts: { A: T5[0], B: T5[1], C: T5[2] }, W: 16, H: 12 }, validator: 'geo', hints: H('Les deux morceaux doivent avoir la même aire.', 'Cours G3 : une médiane passe par un sommet et le milieu du côté opposé ; elle partage le triangle en deux triangles de même aire.', 'Le milieu de [AB] est à mi-chemin : compte les carreaux.', 'Place I milieu de [AB], puis trace la droite (CI).'), difficulty: 2, duration: 3, mandatory: false, trace: '', carnet: [] });
  if (subs.gravite) out.push({ id: 'G3-6', mission: 'G3', mechanic: 'geoTask', title: 'Le point d’équilibre', prompt: 'Trace deux médianes de la décoration et place le point d’équilibre G à leur intersection.', data: { task: 'gravite', pts: { A: { x: 2, y: 2 }, B: { x: 14, y: 2 }, C: { x: 5, y: 11 } }, W: 16, H: 12 }, validator: 'geo', hints: H('Le point d’équilibre est le centre de gravité.', 'Cours G3 : les trois médianes sont concourantes au centre de gravité.', 'Deux médianes suffisent.', 'Milieu de [AB] puis droite vers C ; milieu de [BC] puis droite vers A ; G est à l’intersection.'), difficulty: 3, duration: 4, mandatory: false, trace: '', carnet: [] });
  return out;
}

// ------------------------------------------------------------------ Automatismes (10–20 s)
export function genAutomatismes(rng, count = 12) {
  const T = [
    () => { const c = rng.int(2, 9); return { theme: 'Périmètres', q: `Périmètre d’un carré de côté ${c} cm ?`, a: String(4 * c), unit: 'cm' }; },
    () => { const L = rng.int(3, 9), l = rng.int(1, L - 1); return { theme: 'Périmètres', q: `Périmètre d’un rectangle de ${L} cm sur ${l} cm ?`, a: String(2 * (L + l)), unit: 'cm' }; },
    () => { const n = rng.pick([135, 246, 342, 405, 711, 1 + 9 * rng.int(10, 99), 2 * rng.int(50, 400) + 1]); const d = rng.pick([2, 3, 5, 9, 10]); const ok = n % d === 0; return { theme: 'Divisibilité', q: `${n} est-il divisible par ${d} ?`, choices: ['oui', 'non'], a: ok ? 'oui' : 'non' }; },
    () => { const n = rng.int(1, 6), d = rng.int(n + 1, 9); const sing = ['', '', 'demi', 'tiers', 'quart', 'cinquième', 'sixième', 'septième', 'huitième', 'neuvième'][d]; const word = n > 1 && sing !== 'tiers' ? sing + 's' : sing; return { theme: 'Lecture de fractions', q: `Écris en chiffres : « ${['un', 'deux', 'trois', 'quatre', 'cinq', 'six'][n - 1]} ${word} »`, a: `${n}/${d}`, kind: 'fraction', exact: true }; },
    () => { const [n, d] = rng.pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [7, 10], [3, 2], [5, 4]]); return { theme: 'Écriture décimale', q: `Écriture décimale de ${n}/${d} ?`, a: new Q(n, d).toDecimalFr() }; },
    () => { const d = rng.pick([5, 7, 9]); const a = rng.int(1, d - 1); let b = rng.int(1, d - 1); if (b === a) b = a === 1 ? 2 : a - 1; return { theme: 'Comparer', q: `Quelle est la plus grande : ${a}/${d} ou ${b}/${d} ?`, choices: [`${a}/${d}`, `${b}/${d}`], a: a > b ? `${a}/${d}` : `${b}/${d}` }; },
    () => { const d = rng.pick([5, 7, 9]); const a = rng.int(1, 3), b = rng.int(1, 3); return { theme: 'Additionner', q: `${a}/${d} + ${b}/${d} = ?`, a: new Q(a + b, d).toString(), kind: 'fraction', accept: `${a + b}/${d}` }; },
    () => { const k = rng.pick([2, 3, 4]); const n = k * rng.int(2, 9); return { theme: 'Fraction d’une quantité', q: `1/${k} de ${n} = ?`, a: String(n / k) }; },
    () => { const p = rng.pick([1, 10, 50]); const n = rng.pick([20, 40, 60, 80, 120, 200, 300]); return { theme: 'Pourcentages', q: `${p} % de ${n} = ?`, a: new Q(p * n, 100).toDecimalFr() }; },
    () => { const n = rng.int(2, 12); return { theme: 'Carrés parfaits', q: `${n}² = ?`, a: String(n * n) }; },
    () => { const a = rng.int(11, 49); return { theme: 'Calcul mental', q: `${a} × 101 = ?`, a: String(a * 101) }; },
    () => { const a = rng.int(2, 9) * 25; return { theme: 'Calcul mental', q: `${a} × 4 = ?`, a: String(a * 4) }; },
  ];
  return Array.from({ length: count }, (_, i) => ({ id: 'AUTO-' + i, ...T[i % T.length]() }));
}
