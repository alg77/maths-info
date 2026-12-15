import { level, extra, nsi, labels } from "./level.js";
import { venues } from "./campus.js";
export const version = "noel-" + level + ".4",
  title = extra?.title || "Le mystère de l’étoile brisée";
export const places = {
  N1: [
    "Fabrique de jouets",
    "Boulon",
    -10,
    -5,
    "#c64749",
    "Un engrenage violet porte une étoile dorée.",
    "Calculs et priorités",
  ],
  G1: [
    "Palais des glaces",
    "Cristaline",
    0,
    -12,
    "#488dc7",
    "J’ai vu une petite empreinte violette juste avant l’explosion.",
    "Symétries",
  ],
  N2: [
    "Laboratoire",
    "Pistache",
    10,
    -6,
    "#9364bc",
    "Mon journal confirme que mon amplificateur tournait déjà. La fiole vide porte une étoile dorée !",
    "Calcul littéral",
  ],
  G2: [
    "Emballages",
    "Ruban",
    12,
    5,
    "#df7936",
    "Du papier violet couvert de poussière magique enveloppait la fiole.",
    "Solides et patrons",
  ],
  N3: [
    "Chocolaterie",
    "Praline",
    -12,
    6,
    "#d45388",
    "Une petite créature a dessiné l’étoile et une fiole sur sa commande.",
    "Fractions",
  ],
  D1: [
    "Cuisine",
    "Biscotte",
    -6,
    15,
    "#338561",
    "Étincelle voulait offrir de l’énergie à l’étoile pour aider les lutins.",
    "Proportionnalité",
  ],
  G3: [
    "Étable",
    "Noisette",
    6,
    15,
    "#bc9132",
    "Le cristal doré révèle les traces d’Étincelle au pied du traîneau.",
    "Triangles",
  ],
  F: ["Hangar", "Père Noël", 17, -16, "#2e7166"],
  T: ["Hall de l’Étoile", "Cannelle", -3, 2, "#b73748"],
  ...venues,
};
export const chapters = Object.keys(places).slice(0, 7);
export const defaults = {
  level,
  seed: "SAKURA",
  profile: "Collège",
  recreation: "Après les missions",
  locked: false,
  graphics: "Automatique",
  fixedQuality: false,
  density: "Normale",
  workers: 4,
  diagnostic: false,
  teamSize: 0,
  rotate: true,
  mini: true,
  miniRooms: [...chapters, "F"],
  printBonus: [],
  writing: "Essentielle",
  theme: "SakuraMaths",
  mono: false,
  active: [...chapters],
  timer: true,
  hints: 4,
  delay: 5,
  tri: [0, 4],
  midtool: false,
  reduced: false,
  bonus: true,
  attractions: true,
  counts: {},
  difficulty: "Progressive",
  circuits: 0,
  recipes: 0,
};
if (extra) {
  defaults.active = chapters.filter((k) => extra.active.includes(k));
  defaults.profile = "Libre";
  defaults.bonus = false;
  for (let [i, [name, topic, clue]] of Object.entries(extra.rooms)) {
    places[i][0] = name;
    places[i][6] = topic;
    places[i][5] = clue;
  }
}
export const groups = {
  N1: [
    ["steps", "Priorités", 3],
    ["manual", "Traductions", 2],
    ["generator", "Distributivité", 2],
  ],
  G1: [
    ["recognize", "Reconnaître", 2],
    ["glass", "Vitraux", 3],
    ["seal", "Sceau", 1],
  ],
  N2: [
    ["garland", "Guirlandes", 1],
    ["synchronise", "Tester les deux valeurs", 1],
  ],
  G2: [
    ["solid", "Identification", 5],
    ["net", "Patrons", 2],
  ],
  N3: [
    ["bars", "Équivalences", 3],
    ["sort", "Comparaisons", 3],
    ["mix", "Calculs", 3],
  ],
};
export function generate(c) {
  if (extra) return extra.bank;
  const college = c.profile === "Collège",
    profileCounts = college
      ? {
          steps: 1,
          manual: 1,
          generator: 1,
          recognize: 1,
          glass: 1,
          solid: 1,
          mix: 1,
        }
      : {};
  const count = (key, fallback) =>
    c.counts?.[key] ?? profileCounts[key] ?? fallback;
  let n = 7;
  for (const l of c.seed) n = (n * 31 + l.charCodeAt(0)) >>> 0;
  let k = n % 3,
    full = ["Complet", "Libre"].includes(c.profile),
    fast = c.profile === "Express";
  let tasks = {},
    add = (id, type, title, q, answer, hint, extra = {}) =>
      (tasks[id] ??= []).push({ type, title, q, answer, hint, ...extra });
  if (c.difficulty == "Guidée") k = 0;
  if (c.difficulty == "Défi") k = 2;
  let a = 24 + k;
  const delta =
    c.seed === "SAKURA" || c.difficulty === "Guidée" ? 0 : (n >>> 3) % 5;
  let priorities = count(
      "steps",
      full || c.difficulty === "Défi" ? 3 : fast ? 1 : 2,
    ),
    manual = count("manual", fast ? 0 : 2);
  add(
    "N1",
    "steps",
    "Engrenages",
    a + " − 3 × 5",
    [15, a - 15],
    "La multiplication passe avant la soustraction.",
    { ops: [["−", "×"], ["−"]], order: [1, 0] },
  );
  let V = (id, title, q, labels, answer, hint, extra = {}) =>
    add(id, "values", title, q, answer, hint, { labels, ...extra });
  let tile = (id, title, q, tiles, answer, hint, extra = {}) =>
    add(id, "tiles", title, q, answer, hint, {
      tiles: [...tiles.slice(1).reverse(), tiles[0]],
      ...extra,
    });
  let doc = (name, text) => ({ doc: [name, text] });
  let plus = 37 + k + delta,
    minus = 43 + k + delta;
  if (priorities >= 2)
    add(
      "N1",
      "steps",
      "Double engrenage",
      "2,5 × (" + (8 + delta) + " − 2)",
      [6 + delta, 2.5 * (6 + delta)],
      "Commence par le calcul entre parenthèses.",
      { ops: [["×", "−"], ["×"]], order: [1, 0] },
    );
  if (priorities >= 3)
    add(
      "N1",
      "steps",
      "Arbre de transmission",
      "48 ÷ [2 × (3 + 1)] × 2",
      [4, 8, 6, 12],
      "Traite les parenthèses puis les crochets. À priorité égale, avance de gauche à droite.",
      {
        ops: [["÷", "×", "+", "×"], ["÷", "×", "×"], ["÷", "×"], ["×"]],
        order: [2, 1, 0, 0],
      },
    );
  if (manual) {
    let m = 3 + (delta % 3),
      l = 3 + delta,
      top = 8 + 2 * l;
    tile(
      "N1",
      "Manuel • premier chiffre",
      "Traduis le texte du fragment I, dans son ordre, puis calcule.",
      [String(m), "+", "2", "×", "2", "(", ")"],
      [String(m), "+", "2", "×", "2"],
      "Le produit doit être effectué avant la somme.",
      {
        result: m + 4,
        ...doc("Fragment I", "La somme de " + m + " et du produit de 2 par 2."),
      },
    );
    if (manual > 1)
      tile(
        "N1",
        "Manuel • second chiffre",
        "Traduis le fragment II dans l’ordre indiqué et calcule.",
        ["(", String(top), "−", "8", ")", "÷", "2"],
        ["(", String(top), "−", "8", ")", "÷", "2"],
        "La différence entière est le dividende.",
        {
          result: l,
          ...doc(
            "Fragment II",
            "Le quotient de la différence entre " + top + " et 8 par 2.",
          ),
        },
      );
    V(
      "N1",
      "Coffre à outils",
      manual === 1
        ? "Le résultat du fragment I donne le code."
        : "Juxtapose les résultats des fragments I puis II, un chiffre chacun.",
      ["Code"],
      [manual === 1 ? m + 4 : 10 * (m + 4) + l],
      manual === 1
        ? "Recopie le chiffre du premier fragment."
        : "Le premier résultat donne les dizaines.",
      {
        why:
          manual === 1
            ? "Un seul chiffre."
            : m + 4 + " dizaines et " + l + " unités.",
        reward: "Clé mécanique",
      },
    );
  }
  for (let [f, m, op, b, u] of [
    [plus, 102, "+", 100, 2],
    [minus, 999, "−", 1000, 1],
  ].slice(0, count("generator", fast ? 1 : 2))) {
    let list = [f + " × " + b, op, f + " × " + u];
    tile(
      "N1",
      "Générateur",
      f +
        " × " +
        m +
        " • Assemble le développement en commençant par " +
        f +
        " × " +
        b +
        ", puis calcule.",
      [...list, op == "+" ? "−" : "+", f + " × 10"],
      list,
      "Décompose " +
        m +
        " en " +
        b +
        " " +
        op +
        " " +
        u +
        ". Distribue le facteur sur les deux termes.",
      { result: f * m, combine: !!manual },
    );
  }
  let v = [
      [1, 1 + k],
      [4, 1],
      [k == 2 ? 3 : 2, 4],
    ],
    mirror = (axis, points) =>
      points.map(([x, y]) => [
        axis == "y" ? x : 10 - x,
        axis == "x" ? y : 10 - y,
      ]);
  for (let axis of (k == 1 ? ["O", "x"] : ["x", "O"]).slice(
    0,
    count("recognize", fast ? 0 : 2),
  )) {
    tile(
      "G1",
      "Miroir ou portail ?",
      "Quelle transformation envoie ABC sur A′B′C′, selon l’axe en pointillés ou le centre O ?",
      ["Axiale", "Centrale"],
      [axis == "O" ? "Centrale" : "Axiale"],
      "Un demi-tour utilise un point. Un pliage utilise une droite.",
      { figure: true, v, axis, ghost: mirror(axis, v) },
    );
  }
  function glass(axis, v, lines = false) {
    add(
      "G1",
      "grid",
      lines
        ? "Sceau magique"
        : "Vitrail • " + (axis == "O" ? "demi-tour" : "reflet"),
      "Place les images des points dans l’ordre A′, B′, C′" +
        (axis == "O"
          ? " par demi-tour autour de O."
          : " par rapport à l’axe en pointillés.") +
        (lines ? " Relie-les ensuite par trois segments." : ""),
      mirror(axis, v),
      "Compte les carreaux. " +
        (axis == "O"
          ? "O est le milieu entre un sommet et son image."
          : "Garde la même distance perpendiculaire de chaque côté de l’axe."),
      { v, axis, lines },
    );
  }
  let glassCount = count("glass", full ? 3 : fast ? 1 : 2);
  if (glassCount)
    glass("y", [
      [1 + k, 2],
      [5, 4],
      [8, 1],
    ]);
  if (glassCount >= 2)
    glass("O", [
      [2, 1],
      [4, 3],
      [8, 4],
    ]);
  if (glassCount >= 3)
    glass("x", [
      [1, 2],
      [3, 4],
      [2, 7],
    ]);
  if (count("seal", 1)) glass("O", v, true);
  let f = 3 + k,
    x = 4 + k + delta;
  if (count("garland", 1))
    V(
      "N2",
      "Guirlandes",
      "Chaque section porte " +
        f +
        " étoiles. Deux étoiles supplémentaires décorent l’ensemble. x désigne le nombre de sections.",
      ["Total en fonction de x", "Total pour x = " + x],
      [f + "x+2", f * x + 2],
      "Multiplie le nombre de sections par la taille du motif, puis ajoute les deux étoiles.",
      { algebra: true, why: f + " × " + x + " + 2 = " + (f * x + 2) },
    );
  let circuits = [
    ["4 × a × 5", "20a"],
    ["3 × b × b", "3b²"],
    ["x × x × x", "x³"],
    ["5 × (3 + a)", "5(3+a)"],
    ["1 × c", "c"],
    ["0 × y", "0"],
    ["3a + 2a", "5a"],
    ["a × b × a", "a²b"],
  ];
  for (let [s, t] of circuits.slice(
    0,
    c.circuits || (full ? 8 : fast ? 0 : college ? 1 : 2),
  ))
    tile(
      "N2",
      "Circuits littéraux",
      "Simplifie au maximum sans développer • " + s,
      [...t, "×", "1", "+", "a", "²"],
      [...t],
      "Regroupe les facteurs numériques et remplace les produits répétés par des puissances.",
      { simple: true },
    );
  if (count("synchronise", 1))
    for (let x of [3, 5])
      V(
        "N2",
        "Synchronisation",
        "Teste 4x + 2 = 2x + 12 pour x = " + x + ".",
        ["Gauche", "Droite", "Égalité"],
        [4 * x + 2, 2 * x + 12, x === 5 ? "Vraie" : "Fausse"],
        "Remplace chaque x par " + x + ". Compare les deux résultats.",
        { balance: true, why: "4 × " + x + " + 2 et 2 × " + x + " + 12" },
      );
  for (let [shape, name, n] of [
    ["tri", "Prisme triangulaire", 3],
    ["cyl", "Cylindre", 0],
    ["cube", "Cube", 4],
    ["box", "Pavé droit", 4],
    ["pent", "Prisme pentagonal", 5],
  ].slice(0, count("solid", full ? 5 : fast ? 0 : 2))) {
    let L = n
      ? ["Faces", "Sommets", "Arêtes", "Côtés par base"]
      : ["Nombre de bases", "Rayon (cm)", "Hauteur (cm)"];
    V(
      "G2",
      "Le cadeau mystère",
      "Fais tourner le cadeau. Identifie-le et complète sa fiche." +
        (n
          ? ""
          : " Le diamètre vaut 6 cm et les bases sont distantes de 8 cm."),
      ["Solide", ...L],
      n ? [name, n + 2, 2 * n, 3 * n, n] : [name, 2, 3, 8],
      n
        ? "Deux bases identiques, une face latérale par côté. Compte les arêtes des deux bases puis les arêtes qui les relient."
        : "Chaque base est un disque. Le rayon est la moitié du diamètre.",
      { shape },
    );
  }
  for (let cyl of [true, false].slice(0, count("net", 2))) {
    let pieces = cyl
      ? ["Disque r3", "Rectangle 8 × 6π", "Disque r3"]
      : ["Triangle 3-4-5", "7 × 3", "7 × 4", "7 × 5", "Triangle 3-4-5"];
    tile(
      "G2",
      cyl ? "Papier cylindrique" : "Boîte triangulaire",
      (cyl
        ? "Cylindre de rayon 3 et de hauteur 8 cm."
        : "Prisme de hauteur 7 cm, base de côtés 3, 4 et 5 cm.") +
        " Choisis les pièces dans l’ordre : base du haut, bande latérale" +
        (cyl ? "" : " par largeurs croissantes") +
        ", base du bas." +
        (cyl
          ? " Donne aussi la longueur du rectangle au dixième de cm (π ≈ 3,1416)."
          : ""),
      [
        ...pieces,
        ...(cyl
          ? ["Disque r6", "Rectangle 8 × 3π"]
          : ["7 × 6", "Triangle 3-3-5"]),
      ],
      pieces,
      cyl
        ? "Déroule le contour du disque. Sa longueur est 2 × π × rayon."
        : "Chaque côté du triangle donne une largeur de rectangle.",
      {
        net: cyl ? "cyl" : "tri",
        result: cyl ? 18.8 : null,
        why: cyl
          ? "2 × π × 3 = 6π ≈ 18,8 cm."
          : "Largeurs 3, 4 et 5 cm, toutes les hauteurs valent 7 cm.",
      },
    );
  }
  let pairs = [
    ["1/2", "3/6"],
    ["3/4", "9/12"],
    ["2/3", "8/12"],
  ];
  for (let [a, b] of pairs
    .slice(k)
    .concat(pairs.slice(0, k))
    .slice(0, count("bars", full ? 3 : 1)))
    tile(
      "N3",
      "Tablettes jumelles",
      "Choisis la tablette qui contient autant de chocolat que " + a + ".",
      [b, "1/6", "5/12"],
      [b],
      "Multiplie le numérateur et le dénominateur par le même entier.",
      { bars: a },
    );
  for (let set of [
    ["1/2", "2/3", "3/4", "5/6"],
    ["1/7", "3/7", "5/7"],
    ["1/4", "3/8", "1/2"],
  ]
    .slice(0, count("sort", full ? 3 : 1))
    .reverse())
    tile(
      "N3",
      "File de commandes",
      "Range les commandes de la plus petite à la plus grande.",
      set,
      set,
      "Écris les fractions avec un même dénominateur avant de comparer.",
    );
  for (let [a, b, op, m, u, v] of [
    ["1/3", "1/4", "+", 12, 4, 3],
    ["5/6", "1/3", "−", 6, 5, 2],
    ["3/7", "2/5", "−", 35, 15, 14],
  ].slice(0, count("mix", full || c.difficulty == "Défi" ? 3 : fast ? 1 : 2))) {
    let ans = (op == "+" ? u + v : u - v) + "/" + m;
    V(
      "N3",
      "Doseur de cacao",
      a +
        " " +
        op +
        " " +
        b +
        " • Réécris les deux fractions avec le dénominateur commun de ton choix.",
      ["Dénominateur", "Fraction 1", "Fraction 2", "Résultat (fraction)"],
      [m, u + "/" + m, v + "/" + m, ans],
      "Cherche un multiple commun des deux dénominateurs. Conserve ce dénominateur pour le résultat.",
      {
        frac: true,
        why: u + "/" + m + " " + op + " " + v + "/" + m + " = " + ans,
      },
    );
  }
  for (let nb of c.recipes == 2 || (!c.recipes && full)
    ? [6, 30]
    : [fast || c.difficulty == "Guidée" ? 6 : [30, 18, 24][k]])
    V(
      "D1",
      "La balance de Biscotte",
      "Pèse les ingrédients pour " + nb + " biscuits, en grammes.",
      ["Farine", "Beurre", "Sucre"],
      [15 * nb, 5 * nb, (10 * nb) / 3],
      "Trouve d’abord les quantités pour 6 biscuits, puis ajoute autant de lots que nécessaire.",
      {
        ...doc(
          "Grimoire",
          "12 biscuits • 180 g de farine, 60 g de beurre et 40 g de sucre.",
        ),
        why:
          "Pour 6 biscuits, la moitié donne 90, 30 et 20 g. Multiplie ces masses par " +
          nb / 6 +
          ".",
      },
    );
  if (c.tri.includes(0))
    for (let [a, b, d, t] of [
      [4, 5, 6, "Constructible"],
      [2, 3, 5, "Aplati"],
      [3, 4, 8, "Impossible"],
    ].slice(0, full ? 3 : 1))
      V(
        "G3",
        "Charpente",
        "Poutres de " +
          [a, b, d].join(", ") +
          " m. Compare la plus grande longueur à la somme des deux autres.",
        ["Plus grande", "Somme", "Triangle"],
        [d, a + b, t],
        "Si la somme est plus grande, le triangle est constructible. En cas d’égalité, il est aplati.",
      );
  let A = [1, 5],
    B = [9, 5],
    C = [5, 1],
    O = [5, 5],
    M = [3, 3],
    N = [7, 3];
  function tri(i, title, q, v, answer, edges, hint, labels, circle = false) {
    if (c.tri.includes(i))
      add("G3", "grid", title, q, answer, hint, {
        edges,
        labels,
        circle,
        v,
        figure: true,
      });
  }
  tri(
    1,
    "Mangeoire",
    "Place le milieu I de [AB]. Trace la médiatrice du haut au bas du cadre.",
    [A, B],
    [O],
    [
      [
        [5, 0],
        [5, 10],
      ],
    ],
    "La médiatrice est perpendiculaire à [AB] en son milieu.",
    ["I"],
  );
  tri(
    2,
    "Lanterne",
    "Trace les médiatrices de [AB] et [AC] entre les bords du cadre. Place leur intersection O puis trace le cercle passant par A.",
    [A, B, C],
    [O],
    [
      [
        [5, 0],
        [5, 10],
      ],
      [
        [0, 0],
        [10, 10],
      ],
    ],
    "Les milieux de [AB] et [AC] sont à 4 et 2 carreaux de A en abscisse.",
    ["O"],
    true,
  );
  tri(
    3,
    "Pilier",
    "Place le pied H de la hauteur issue de C sur la droite (AB). Trace [CH].",
    [
      [4, 7],
      [9, 7],
      [2, 2],
    ],
    [[2, 7]],
    [
      [
        [2, 2],
        [2, 7],
      ],
    ],
    "Prolonge le support de la base vers la gauche.",
    ["H"],
  );
  const left = [1, 2],
    right = [6, 5],
    summit = [2, 9],
    mid = [3.5, 3.5];
  tri(
    4,
    "Partage",
    "Place M, milieu de [BC], puis trace la médiane [AM].",
    [summit, left, right],
    [mid],
    [[summit, mid]],
    "Le milieu partage [BC] en deux portions de même longueur.",
    ["M"],
  );
  if (c.tri.includes(4)) Object.assign(tasks.G3.at(-1), { median: [0, 1, 2] });
  if (c.tri.includes(6))
    V(
      "G3",
      "Les deux piquets",
      "Une lampe L se trouve sur la médiatrice de [AB]. LA vaut 7,5 m. Calcule LB en mètres.",
      ["LB en m"],
      [7.5],
      "Un point de la médiatrice est équidistant des extrémités.",
    );
  tri(
    5,
    "Équilibre",
    "Trace les médianes issues de A et B. Place leur intersection G.",
    [[1, 7], [9, 7], C],
    [[5, 5]],
    [
      [
        [1, 7],
        [7, 4],
      ],
      [
        [9, 7],
        [3, 4],
      ],
    ],
    "Repère les milieux des côtés opposés.",
    ["G"],
  );
  for (let [id, list] of Object.entries(tasks))
    list.forEach((t, i) => {
      t.id = id + "-" + i;
      t.required = true;
      t.minutes =
        t.type === "grid" || t.net ? 2 : t.type === "steps" || t.frac ? 1.5 : 1;
      if (t.type === "steps") {
        t.forms =
          i === 0
            ? [t.q, a + " − 15"]
            : i === 1
              ? [t.q, "2,5 × " + (6 + delta)]
              : [t.q, "48 ÷ [2 × 4] × 2", "48 ÷ 8 × 2", "6 × 2"];
      }
      if (t.tiles) {
        let r = (n + 417 * i + id.charCodeAt(0)) >>> 0;
        for (let j = t.tiles.length - 1; j > 0; j--) {
          r = (Math.imul(1664525, r) + 1013904223) >>> 0;
          let l = r % (j + 1);
          [t.tiles[l], t.tiles[j]] = [t.tiles[j], t.tiles[l]];
        }
      }
      if (t.shape)
        t.why =
          t.shape === "cyl"
            ? "Deux disques de rayon 6 ÷ 2 = 3 cm. La distance entre leurs centres est 8 cm."
            : "Avec n côtés par base, il y a n + 2 faces, 2n sommets et 3n arêtes.";
      if (t.title === "File de commandes")
        t.why =
          t.answer.length === 4
            ? "En douzièmes, on obtient 6, 8, 9 et 10 parts."
            : t.answer[0] === "1/7"
              ? "Compare les numérateurs."
              : "En huitièmes, on obtient 2, 3 et 4 parts.";
      if (t.title === "Charpente")
        t.why =
          "La plus grande poutre mesure " +
          t.answer[0] +
          " m et les deux autres mesurent ensemble " +
          t.answer[1] +
          " m.";
      if (t.title === "Générateur")
        t.why =
          t.answer[0].split(" × ").reduce((a, b) => a * b) +
          " " +
          t.answer[1] +
          " " +
          t.answer[2].split(" × ").reduce((a, b) => a * b) +
          " = " +
          t.result +
          ".";

      t.difficulty = c.difficulty;
      t.trace = t.labels || t.title;
      if (
        !places[id] ||
        !t.q ||
        !t.title ||
        !t.hint ||
        !Array.isArray(t.answer) ||
        !["tiles", "steps", "values", "grid"].includes(t.type)
      )
        throw Error("Énigme invalide " + t.id);
    });
  return tasks;
}
