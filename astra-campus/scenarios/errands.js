import { level, extra, nsi, labels } from "./level.js";
import { optional } from "./bonus.js";

export function errands(cfg) {
  const list = {};
  let hash = 0;
  for (let ch of cfg.seed)
    hash = (Math.imul(hash, 31) + ch.charCodeAt(0)) >>> 0;
  let n = 4 + (hash % 5);
  function add(id, j, title, q, result, hint, unit = "Résultat", extra = {}) {
    const key = id + "-" + j;
    list[key] = {
      type: "values",
      title,
      q,
      labels: [unit],
      answer: [result],
      hint,
      ...extra,
      id: key,
      building: id,
      worker: j % cfg.workers,
      mini: true,
      level: id + " · Mission de l’atelier",
    };
  }
  if (extra) {
    for (let [i, k] of [...Object.keys(extra.rooms), "F"].entries()) {
      let m = n + i;
      if (nsi) {
        add(
          k,
          0,
          "Le compteur " + m,
          "n vaut " +
            m +
            ". On répète trois fois n = 2 * n - 1. Valeur finale ?",
          8 * m - 7,
          "Écris une ligne par itération.",
        );
        add(
          k,
          1,
          "Les indices " + m,
          "Dans une liste de " +
            m +
            " éléments, quel est le dernier indice positif ?",
          m - 1,
          "La première case a pour indice 0.",
        );
      } else {
        add(
          k,
          0,
          "Chute de neige " + m,
          "À −" +
            m +
            " °C, la température baisse encore de 7 °C. Quelle température lit-on ?",
          -m - 7,
          "Recule de sept graduations.",
        );
        add(
          k,
          1,
          "La caisse " + m,
          "Il faut " +
            m +
            " m de ruban pour 4 colis. Combien de mètres pour 10 ?",
          m * 2.5,
          "Commence par deux colis.",
        );
      }
    }
    return list;
  }
  add(
    "D1",
    0,
    "Les biscuits de Mie",
    "Pour 12 biscuits, il faut 180 g de farine. Combien pour " +
      n * 6 +
      " biscuits ?",
    90 * n,
    "Prends la moitié de 180 pour un lot de six.",
    "Farine (g)",
  );
  if (extra) {
    for (let [i, k] of [...Object.keys(extra.rooms), "F"].entries()) {
      let m = n + i;
      if (nsi) {
        add(
          k,
          0,
          "Le compteur " + m,
          "n vaut " +
            m +
            ". On répète trois fois n = 2 * n - 1. Valeur finale ?",
          8 * m - 7,
          "Écris une ligne par itération.",
        );
        add(
          k,
          1,
          "Les indices " + m,
          "Dans une liste de " +
            m +
            " éléments, quel est le dernier indice positif ?",
          m - 1,
          "La première case a pour indice 0.",
        );
      } else {
        add(
          k,
          0,
          "Chute de neige " + m,
          "À −" +
            m +
            " °C, la température baisse encore de 7 °C. Quelle température lit-on ?",
          -m - 7,
          "Recule de sept graduations.",
        );
        add(
          k,
          1,
          "La caisse " + m,
          "Il faut " +
            m +
            " m de ruban pour 4 colis. Combien de mètres pour 10 ?",
          m * 2.5,
          "Commence par deux colis.",
        );
      }
    }
    return list;
  }
  add(
    "D1",
    1,
    "La commande spéciale",
    "Une fournée de 12 biscuits demande 60 g de beurre. Quelle masse pour 42 biscuits ?",
    210,
    "Assemble trois fournées et une demi-fournée.",
    "Beurre (g)",
  );
  if (extra) {
    for (let [i, k] of [...Object.keys(extra.rooms), "F"].entries()) {
      let m = n + i;
      if (nsi) {
        add(
          k,
          0,
          "Le compteur " + m,
          "n vaut " +
            m +
            ". On répète trois fois n = 2 * n - 1. Valeur finale ?",
          8 * m - 7,
          "Écris une ligne par itération.",
        );
        add(
          k,
          1,
          "Les indices " + m,
          "Dans une liste de " +
            m +
            " éléments, quel est le dernier indice positif ?",
          m - 1,
          "La première case a pour indice 0.",
        );
      } else {
        add(
          k,
          0,
          "Chute de neige " + m,
          "À −" +
            m +
            " °C, la température baisse encore de 7 °C. Quelle température lit-on ?",
          -m - 7,
          "Recule de sept graduations.",
        );
        add(
          k,
          1,
          "La caisse " + m,
          "Il faut " +
            m +
            " m de ruban pour 4 colis. Combien de mètres pour 10 ?",
          m * 2.5,
          "Commence par deux colis.",
        );
      }
    }
    return list;
  }
  add(
    "D1",
    2,
    "Le glaçage",
    "80 g de sucre décorent 24 biscuits. Quelle masse pour 18 biscuits ?",
    60,
    "Retire un quart de la recette.",
    "Sucre (g)",
  );
  add(
    "N1",
    0,
    "Les roues de Rivet",
    "Prépare " +
      n +
      " trains de trois wagons à quatre roues. Combien de roues faut-il en tout ?",
    12 * n,
    "Compte les roues pour un train.",
    "Roues",
  );
  add(
    "N1",
    1,
    "Le stock de Cléo",
    "Il reste 120 pots. Cléo en prend 7 pour chacune des 8 rangées. Calcule 120 − 7 × 8.",
    64,
    "Commence par le produit.",
    "Pots",
  );
  add(
    "N1",
    2,
    "La série de Micron",
    "Il faut 99 essieux par lot. Calcule 16 × 99 en utilisant 100 − 1.",
    1584,
    "Retire 16 de 16 × 100.",
    "Essieux",
  );
  add(
    "G1",
    0,
    "Le flocon d’Opale",
    "Complète la mosaïque. Place les images A′, B′ et C′ par rapport à la diagonale tracée.",
    0,
    optional.X2.hint,
    "",
    {
      type: "grid",
      axis: "diag",
      v: [
        [2, 1],
        [7, 2],
        [8, 5],
      ],
      answer: [
        [1, 2],
        [2, 7],
        [5, 8],
      ],
      figure: true,
      labels: undefined,
    },
  );
  add(
    "G1",
    1,
    "Le cristal de Givre",
    "Place les images A′, B′ et C′ du cristal par demi-tour autour de O.",
    0,
    "O doit être le milieu de chaque segment reliant un point à son image.",
    "",
    {
      type: "grid",
      axis: "O",
      v: [
        [2, 3],
        [8, 2],
        [5, 9],
      ],
      answer: [
        [8, 7],
        [2, 8],
        [5, 1],
      ],
      figure: true,
      labels: undefined,
    },
  );
  add(
    "G1",
    2,
    "La rose d’Iris",
    "Iris pose trois motifs de huit éclats. Chaque motif reçoit son image par symétrie, sans chevauchement. Combien d’éclats en tout ?",
    48,
    "Chaque éclat a un partenaire.",
    "Éclats",
  );
  add(
    "N2",
    0,
    "Le coffre de Volt",
    "Le panneau carré compte " +
      (n + 4) +
      " lampes par côté. Combien de lampes faut-il pour remplir le carré ?",
    (n + 4) ** 2,
    "Calcule le carré du nombre de lampes d’une ligne.",
    "Lampes",
  );
  add(
    "N2",
    1,
    "Le dosage de Pipette",
    "Chaque fiole prend 3 gouttes et la cuve en garde 5. Calcule 3x + 5 pour x = " +
      n +
      ".",
    3 * n + 5,
    "Remplace x par le nombre de fioles.",
    "Gouttes",
  );
  add(
    "N2",
    2,
    "Les circuits de Diode",
    "Teste 4x + 1 = 2x + 13 pour x = 6. Calcule les deux membres puis conclus.",
    25,
    "Multiplie avant d’ajouter.",
    "Gauche",
    { answer: [25, 25, "Vraie"], labels: ["Gauche", "Droite", "Égalité"] },
  );
  add(
    "G2",
    0,
    "Le patron de Ciseau",
    "Deux bases triangulaires et quatre rectangles sont prêts. Combien de rectangles en trop pour un prisme droit à base triangulaire ?",
    1,
    "Il faut un rectangle par côté de la base.",
    "En trop",
  );
  add(
    "G2",
    1,
    "La boîte de Kraft",
    "Un tube de rayon 4 cm et de hauteur 9 cm attend son papier. Longueur de la bande au dixième de cm ? Prends π ≈ 3,1416.",
    25.1,
    "Le bord de la bande entoure un disque.",
    "Longueur (cm)",
  );
  add(
    "G2",
    2,
    "Le ruban de Boucle",
    "Deux tours d’une face rectangulaire de 8 cm sur 5 cm, puis 10 cm pour le nœud. Quelle longueur prévoir ?",
    62,
    "Double le périmètre avant d’ajouter le nœud.",
    "Ruban (cm)",
  );
  add(
    "N3",
    0,
    "Le moule de Ganache",
    "Les commandes utilisent 3/8 puis 2/8 de tablette. Quelle fraction de tablette reste-t-il ?",
    "3/8",
    "Une tablette entière vaut 8/8.",
    "Fraction",
    { rational: true },
  );
  add(
    "N3",
    1,
    "La réserve de Cacao",
    "On fond 1/3 puis 1/4 de plaque. Quelle fraction a fondu en tout ?",
    "7/12",
    "Écris les deux quantités en douzièmes.",
    "Fraction",
    { rational: true },
  );
  add(
    "N3",
    2,
    "Les truffes de Nougat",
    "Une boîte est remplie aux 5/6. On retire 1/3 de la capacité totale. Quelle fraction reste remplie ?",
    "1/2",
    "Écris un tiers en sixièmes.",
    "Fraction",
    { rational: true },
  );
  add(
    "F",
    0,
    "Le dernier colis",
    "Hotte charge " +
      n +
      " sacs de 8 colis et 3 colis isolés. Combien en tout ?",
    8 * n + 3,
    "Multiplie avant d’ajouter.",
    "Colis",
  );
  add(
    "F",
    1,
    "Les grelots de Comète",
    "Chaque renne porte six grelots. On en a 72 et on équipe 8 rennes. Combien reste-t-il de grelots ?",
    24,
    "Calcule 72 − 8 × 6.",
    "Grelots",
  );
  if (cfg.active.includes("G3")) {
    const questions = [
      [
        [
          "Poutres de 5, 7 et 12 m. Quel type de triangle obtient-on ?",
          "Aplati",
        ],
        [
          "Poutres de 6, 8 et 13 m. Quel type de triangle obtient-on ?",
          "Constructible",
        ],
      ],
      [
        [
          "Une barrière de 12 m a un repère sur sa médiatrice. À quelle distance d’une extrémité la médiatrice coupe-t-elle la barrière ?",
          6,
        ],
        [
          "Une lampe sur la médiatrice de [AB] est à 8 m de A. À combien de mètres est-elle de B ?",
          8,
        ],
      ],
      [
        [
          "Le centre du cercle circonscrit au triangle ABC est à 5 m de A. À combien de mètres est-il de C ?",
          5,
        ],
        [
          "Le rayon du cercle passant par les trois piquets est de 7 m. Quel est son diamètre en mètres ?",
          14,
        ],
      ],
      [
        [
          "Quel angle en degrés la hauteur issue de A forme-t-elle avec (BC) ?",
          90,
        ],
        [
          "La hauteur issue de B coupe (AC) en H. Combien de degrés mesure l’angle BHC ?",
          90,
        ],
      ],
      [
        [
          "Une médiane coupe une poutre de 14 m en son milieu. Quelle longueur mesure chaque moitié en mètres ?",
          7,
        ],
        [
          "La médiane issue de A coupe [BC] en M. Si BM vaut 6 m, combien mesure BC en mètres ?",
          12,
        ],
      ],
      [
        [
          "Combien de médianes de la décoration triangulaire passent par son centre de gravité ?",
          3,
        ],
        [
          "Combien de médianes distinctes suffit-il de tracer au minimum pour repérer le centre de gravité du triangle ?",
          2,
        ],
      ],
    ];
    questions.push([
      [
        "Une lanterne est sur la médiatrice de [AB], à 7 m de A. Distance à B en mètres ?",
        7,
      ],
      [
        "La borne est à 12 m des deux rennes. Quelle distance la sépare de chaque renne en mètres ?",
        12,
      ],
    ]);
    for (let j = 0; j < 2; j++) {
      let i = cfg.tri[j % cfg.tri.length],
        [q, r] = questions[i][j];
      add(
        "G3",
        j,
        j ? "Les plans du râtelier" : "Le chantier de Houx",
        q,
        r,
        [
          "Compare la plus grande longueur à la somme des deux autres.",
          "La médiatrice est perpendiculaire au segment en son milieu.",
          "Tous les rayons sont égaux.",
          "La hauteur est perpendiculaire au côté opposé.",
          "La médiane rejoint le milieu du côté opposé.",
          "Cherche l’intersection des médianes.",
          "Utilise l’équidistance.",
        ][i],
        i ? "Résultat" : "Triangle",
      );
    }
  }
  return list;
}
export function selected(cfg) {
  if (!cfg.mini) return [];
  let all = Object.values(errands(cfg)).filter(
    (e) =>
      cfg.miniRooms.includes(e.building) &&
      (e.building === "F" || cfg.active.includes(e.building)),
  );
  if (cfg.printBonus.length)
    return cfg.printBonus
      .map((k) => all.find((e) => e.id === k))
      .filter(Boolean);
  let seed = 0;
  for (let c of cfg.seed) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  let pool = all.filter((e) => e.type === "values" && !e.grid && !e.algebra),
    out = [];
  while (pool.length && out.length < 3) {
    const e = pool[seed % pool.length];
    out.push(e);
    pool = pool.filter((x) => x.building !== e.building);
    seed = seed * 13 + 1;
  }
  return out;
}
