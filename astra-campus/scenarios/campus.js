export const venues = {
  A: [
    "Arcade des neiges",
    "Pixel",
    -28,
    -26,
    "#7043a0",
    "Choisis une borne. Chaque jeu possède ses propres commandes.",
    "Bornes",
  ],
  L: [
    "Fab Lab",
    "Filament",
    27,
    -28,
    "#328684",
    "Les bobines sont prêtes. Chaque mission restaurée autorise la fabrication.",
    "Impression 3D",
  ],
  Q: [
    "Maison des énigmes",
    "Boussole",
    30,
    3,
    "#477cb5",
    "Une solution peut se trouver sans calculatrice. Essaie les défis !",
    "Logique",
  ],
  V: [
    "Vestiaire",
    "Velours",
    -29,
    4,
    "#be4778",
    "Retrouve les récompenses gagnées auprès des lutins.",
    "Collection",
  ],
  M: [
    "Marché de Noël",
    "Sucre d’orge",
    -26,
    27,
    "#bc5442",
    "Les commerçants ont besoin de ton aide pour organiser leurs tournées.",
    "Livraisons",
  ],
  B: [
    "Arène de givre",
    "Opaline",
    26,
    26,
    "#6070c4",
    "Choisis tes cristaux pour le tournoi des gardiens polaires.",
    "Tournoi",
  ],
  P: [
    "Centre logistique",
    "Triage",
    0,
    30,
    "#357880",
    "Empile les cadeaux sur trois supports sans les écraser.",
    "Hanoï",
  ],
};
export const leisure = {};
for (const [id, v] of Object.entries(venues))
  leisure[id] = {
    wall: v[4],
    trim: id === "A" ? "#513765" : "#37596a",
    machine: v[6],
    names: ["Lune", "Noé", "Iris", "Flocon"],
    jobs: {
      A: ["Flocons en fuite", "Train gourmand", "Casse-cadeaux", "Memory"],
      L: ["Bobiner", "Préparer", "Imprimer", "Polir"],
      Q: ["Trier", "Ordonner", "Décoder", "Planifier"],
      P: ["Empiler", "Déplacer", "Vérifier", "Envoyer"],
      V: ["Choisir", "Coudre", "Assembler", "Essayer"],
      B: ["Observer", "S’entraîner", "Soigner", "Défier"],
    }[id] || ["Trier", "Livrer", "Préparer", "Emballer"],
    ready: v[5],
    worry: v[5],
    goods: "cadeaux",
  };
export const stops = ["R2", "E", "S", "W"];
export const printNames = [
  "Sapin",
  "Bonhomme de neige",
  "Étoile",
  "Cadeau",
  "Renne",
  "Flocon",
];
export const prizes = [
  "Renne doré",
  "Renard des glaces",
  "Panda roux",
  "Shiba de Noël",
  "Cape sapin",
  "Tenue prune",
  "Lunettes de fête",
  "Écharpe givrée",
];
export function reward(p, i) {
  let t = prizes[i % prizes.length];
  p.collection ??= [];
  if (!p.collection.includes(t)) p.collection.push(t);
  return t;
}
export const games = [
  "Flocons en fuite",
  "Train gourmand",
  "Casse-cadeaux",
  "Memory",
];
