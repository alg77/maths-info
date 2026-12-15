// Ce catalogue reste côté construction. Chaque HTML contient sa propre campagne.
function task(title, q, labels, answer, hint, why, figure) {
  return {
    title,
    q,
    type: "values",
    labels,
    answer,
    hint,
    why,
    diagram: figure,
    flex: true,
  };
}
function lab(title, lab, q, starter, solution, trace, why, scene = "") {
  return {
    title,
    lab,
    q,
    starter,
    solution,
    trace,
    why,
    scene,
    type: "lab",
    answer: [why],
    hint: trace,
  };
}
const four = {
  N1: [
    "Chambre froide",
    "Additions et soustractions",
    task(
      "Le thermostat",
      "Le réservoir est à −8 °C. La température monte de 13 °C puis baisse de 9 °C. De combien faut-il la faire varier ensuite pour atteindre −11 °C ?",
      ["Après la hausse", "Après la baisse", "Variation signée"],
      [5, -4, -7],
      "Calcule la température après chaque changement.",
      "−8 + 13 = 5, puis 5 − 9 = −4. La dernière variation vaut −11 − (−4) = −7.",
    ),
  ],
  G1: [
    "Décorations",
    "Triangles égaux",
    task(
      "Les deux ailes",
      "AB = EF = 5 cm, AC = ED = 7 cm et les angles BAC et FED mesurent 60°. BC = 6 cm sur le gabarit (valeur arrondie au cm). L’angle ABC mesure environ 76°. Donne les homologues de A et B, puis FD et l’angle EFD avec les mêmes arrondis. Justifie l’égalité des triangles.",
      ["Homologue de A", "Homologue de B", "FD (cm)", "EFD (°)"],
      ["E", "F", 6, 76],
      "Repère l’angle entre les deux longueurs connues.",
      "Deux côtés et leur angle compris sont égaux. A correspond à E, B à F et C à D. Les éléments homologues ont même mesure.",
      "wings",
    ),
  ],
  N2: [
    "Réglage des moteurs",
    "Produits et quotients de relatifs",
    task(
      "Les trois moteurs",
      "Calcule les codes dans l’ordre. Le deuxième moteur divise le résultat du premier par −6. Le troisième multiplie ce quotient par −4.",
      ["(−8) × (+9)", "Quotient", "Dernier code"],
      [-72, 12, -48],
      "Commence par le signe de chaque résultat.",
      "Un seul facteur négatif donne un produit négatif. Le quotient de deux nombres négatifs est positif.",
    ),
  ],
  G2: [
    "Fab Lab des étoiles",
    "Triangles semblables",
    task(
      "Les fanions",
      "ABC et RST sont semblables, dans cet ordre. AB = 4 cm, BC = 5 cm et AC = 6 cm. RS mesure 6 cm. Quel côté correspond à BC ? Donne le coefficient du petit au grand, puis les deux longueurs manquantes. Justifie.",
      ["Côté", "Coefficient", "ST (cm)", "RT (cm)"],
      ["ST", 1.5, 7.5, 9],
      "Compare les longueurs homologues RS et AB.",
      "RS / AB = 6 / 4 = 1,5. Les côtés homologues sont proportionnels. ST = 5 × 1,5 et RT = 6 × 1,5.",
      "scale",
    ),
  ],
  N3: [
    "Contrôle des angles",
    "Réciproque de Pythagore",
    task(
      "L’équerre",
      "Un support a des côtés de 7, 24 et 25 cm. Compare le carré du grand côté à la somme des deux autres carrés. Est-il rectangle ? Justifie.",
      ["Carré", "Somme", "Oui ou non"],
      [625, 625, "oui"],
      "Commence par le plus long côté.",
      "25² = 625 et 7² + 24² = 49 + 576 = 625. La réciproque du théorème de Pythagore s’applique.",
    ),
  ],
  D1: [
    "Atelier des biscuits",
    "Proportions et pourcentages",
    task(
      "Sachets d’épices",
      "Pour 8 sachets, il faut 120 g de mélange. On prépare 22 sachets identiques. La cannelle représente 30 % du mélange. Calcule les deux masses.",
      ["Mélange (g)", "Cannelle (g)"],
      [330, 99],
      "Cherche la masse d’un sachet.",
      "120 ÷ 8 = 15 et 22 × 15 = 330. On prend 30 % de 330, soit 99 g.",
    ),
  ],
  G3: [
    "Charpente",
    "Pythagore et racines carrées",
    task(
      "La rampe",
      "ABC est rectangle en B. AB = 1,2 m et BC = 1,6 m. Identifie l’hypoténuse et calcule le carré de sa longueur puis sa longueur. Rédige le raisonnement.",
      ["Hypoténuse", "Carré (m²)", "Longueur (m)"],
      ["AC", 4, 2],
      "L’hypoténuse est le côté opposé à l’angle droit.",
      "D’après le théorème de Pythagore, AC² = 1,2² + 1,6² = 4. AC = √4 = 2 m.",
      "ramp",
    ),
    task(
      "La poutre",
      "Un cadre rectangulaire a une diagonale de 13 dm et une largeur de 5 dm. Quelle longueur de poutre faut-il pour le grand côté ?",
      ["Carré (dm²)", "Longueur (dm)"],
      [144, 12],
      "La diagonale est l’hypoténuse.",
      "La diagonale partage le cadre en triangles rectangles. L² = 13² − 5² = 144 et L = 12 dm.",
    ),
  ],
};
const first = {
  D1: [
    "Cuisine programmable",
    "Boucles et appels",
    lab(
      "Une douzaine pour le départ",
      "robot",
      "Prépare une pâte pour 12 biscuits. Découpe-les un par un, enfourne toute la plaque puis emballe les biscuits cuits un à un. Appelle preparer_pate(), decouper_biscuit(), enfourner() et emballer().",
      `preparer_pate()
for i in range(3):
    decouper_biscuit()
enfourner()
# Emballer ensuite`,
      `preparer_pate()
for i in range(12):
    decouper_biscuit()
enfourner()
for i in range(12):
    emballer()`,
      "Prévois le nombre de biscuits crus, cuits et emballés après le 5ᵉ emballage.",
      "Après cinq emballages, il reste 0 cru, 7 cuits et 5 emballés.",
    ),
  ],
  N1: [
    "Fabrique automatique",
    "Listes et conditions",
    lab(
      "Le convoyeur",
      "sort",
      "Complète trier(poids). Pour chaque masse de la liste, appelle ranger(masse, bac) dans l’ordre. Le bac vaut 0 en dessous de 5 kg et 1 sinon. Renvoie le nombre de colis du bac 1. Le banc d’essai appelle la fonction.",
      `def trier(poids):
    n = 0
    for m in poids:
        ranger(m, 0)
    return n`,
      `def trier(poids):
    n = 0
    for m in poids:
        if m >= 5:
            ranger(m, 1)
            n += 1
        else:
            ranger(m, 0)
    return n`,
      "Trace les bacs et le compteur pour [2, 5, 9, 3].",
      "Bacs 0, 1, 1, 0. Le compteur passe par 0, 1, 2, 2.",
    ),
  ],
  N2: [
    "Vitrine du pôle Nord",
    "HTML et CSS",
    lab(
      "Le catalogue",
      "web",
      "Écris un h1 contenant Noël puis une liste ul avec trois li non vides. Dans une balise style, donne au titre la couleur #b5466f. Seuls h1, ul, li et style sont conservés.",
      `<style>h1 {color: navy}</style>
<h1>Noël</h1>
<ul><li>Train</li></ul>`,
      `<style>h1 {color:#b5466f}</style>
<h1>Noël</h1>
<ul><li>Train</li><li>Livre</li><li>Étoile</li></ul>`,
      "Dessine l’arborescence du catalogue. Quelle règle cible le titre ?",
      "h1 et ul sont frères. ul possède trois enfants li. Le sélecteur h1 cible le titre.",
    ),
  ],
  G1: [
    "Galerie des pas",
    "Séquences",
    task(
      "Le robot perdu",
      "Sur le repère usuel, le robot part de (1, 1) vers l’est. Il répète trois fois « avancer de 2, tourner à gauche de 90° ». Où arrive-t-il ?",
      ["Abscisse", "Ordonnée"],
      [1, 3],
      "Dessine les trois déplacements.",
      "Est, nord, ouest. On passe par (3, 1), puis (3, 3).",
    ),
  ],
  G2: [
    "Quai des listes",
    "Indices et recherche",
    task(
      "La première rupture",
      "Dans [4, 8, 8, 9, 2, 6], cherche le premier indice i tel que la valeur d’indice i soit inférieure à la précédente. Donne aussi le nombre de comparaisons effectuées depuis i = 1.",
      ["Indice", "Comparaisons"],
      [4, 4],
      "Les indices commencent à zéro.",
      "8 ≥ 4, 8 ≥ 8, 9 ≥ 8 puis 2 < 9.",
    ),
  ],
  N3: [
    "Automate des rubans",
    "Boucles et conditions",
    task(
      "Les bobines",
      "On part de n = 3. Tant que n est inférieur à 30, on remplace n par 2 × n + 1. Combien de tours et quelle valeur finale ?",
      ["Tours", "Valeur"],
      [3, 31],
      "Trace une ligne par itération.",
      "3 → 7 → 15 → 31.",
    ),
  ],
  G3: [
    "Trajets du traîneau",
    "Fonctions",
    lab(
      "Le carburant",
      "fuel",
      "Écris cout(distances) qui renvoie la somme des distances de la liste plus 2 par trajet. Une liste vide coûte 0.",
      `def cout(distances):
    return 0`,
      `def cout(distances):
    return sum(distances) + 2 * len(distances)`,
      "Calcule cout([3, 5, 2]) et cout([]).",
      "10 + 3 × 2 = 16, puis 0.",
    ),
  ],
};
function structure(stack) {
  const [name, ins, out, peek, idx, rule] = stack
    ? ["Pile", "empiler", "depiler", "sommet", "-1", "dernier arrivé"]
    : ["File", "enfiler", "defiler", "premier", "0", "premier arrivé"];
  const s = `class ${name}:
    def __init__(self):
        self.data = []
    def ${ins}(self, x):
        self.data.append(x)
    def ${out}(self):
        if self.data:
            return self.data.pop(${idx})
    def ${peek}(self):
        if self.data:
            return self.data[${idx}]
    def est_vide(self):
        return len(self.data) == 0`;
  return lab(
    name + " de cadeaux",
    stack ? "stack" : "queue",
    `Implémente ${name} dans self.data, entrées à droite. ${ins} ajoute un élément. ${out} renvoie et retire le ${rule}. ${peek} le renvoie sans le retirer. Ces deux opérations renvoient None à vide. est_vide renvoie un booléen.`,
    s
      .replace(/        if self.data:\n            return .*/g, "        pass")
      .replace("return len(self.data) == 0", "return False"),
    s,
    "Entre A, B, C puis retire deux éléments. Note les sorties et l’état final.",
    stack ? "C puis B. Il reste A." : "A puis B. Il reste C.",
    `cadeaux = ${name}()
cadeaux.${ins}("A")
cadeaux.${ins}("B")
cadeaux.${ins}("C")
print(cadeaux.${out}())`,
  );
}
const sql = (title, q, solution, trace, why, order = false) => ({
  ...lab(title, "sql", q, "SELECT * FROM Cadeau", solution, trace, why),
  order,
});
const term = {
  N1: [
    "Arène polaire",
    "POO et interactions",
    lab(
      "Le duel de givre",
      "arena",
      "Complète Gardien. Initialise nom, pv, pv_max et force. attaque diminue les PV de la cible de la force de l’attaquant, avec un minimum de 0. soin augmente les PV de l’objet, sans dépasser son maximum. Expérimente dans la zone des appels.",
      `class Gardien:
    def __init__(self, nom, pv, force):
        self.nom = nom
        self.pv = pv
        # Deux attributs à ajouter
    def attaque(self, cible):
        pass
    def soin(self, quantite):
        pass`,
      `class Gardien:
    def __init__(self, nom, pv, force):
        self.nom = nom
        self.pv = pv
        self.pv_max = pv
        self.force = force
    def attaque(self, cible):
        cible.pv = max(0, cible.pv - self.force)
    def soin(self, quantite):
        self.pv = min(self.pv_max, self.pv + quantite)`,
      "Dessine les deux objets puis note leurs PV après l’attaque et le soin de 20.",
      "Frimas reste à 100. Halo passe de 80 à 55 puis à 75. Un soin de 20 supplémentaire le ramène à 80.",
      `a = Gardien("Frimas", 100, 25)
b = Gardien("Halo", 80, 15)
a.attaque(b)
b.soin(20)`,
    ),
  ],
  G1: ["Entrepôt", "Pile LIFO", structure(true)],
  N2: ["Gare des commandes", "File FIFO", structure(false)],
  G2: [
    "Pont des colis",
    "Hanoï et récursivité",
    lab(
      "Trois supports",
      "hanoi",
      "Écris hanoi(n, a, b, c) qui déplace n cadeaux de a vers c en utilisant b. Appelle deplacer(source, destination). Un seul colis à la fois, le plus petit au-dessus. Recherche un nombre minimal de coups pour 1 à 5 cadeaux.",
      `def hanoi(n, a, b, c):
    if n > 0:
        deplacer(a, c)`,
      `def hanoi(n, a, b, c):
    if n > 0:
        hanoi(n-1, a, c, b)
        deplacer(a, c)
        hanoi(n-1, b, a, c)`,
      "Écris le cas de base puis les trois premiers déplacements pour n = 3.",
      "Pour n = 0, aucun déplacement. A → C, A → B, C → B. Pour n = 3, sept coups.",
    ),
  ],
  N3: [
    "Centre logistique",
    "Requêtes SQL",
    sql(
      "Stock critique",
      "Affiche nom et quantite des cadeaux dont la quantité est strictement inférieure à 10, du moins au plus abondant.",
      "SELECT nom, quantite FROM Cadeau WHERE quantite < 10 ORDER BY quantite",
      "Quelle clause exclut les cadeaux à 10 unités ?",
      "WHERE quantite < 10. Les quantités sont 2, 5 et 8.",
      true,
    ),
    sql(
      "La tournée",
      "Pour chaque lutin ayant des commandes en attente, affiche son nom et le total des unités en attente. L’ordre est libre.",
      "SELECT l.nom, SUM(c.nombre) FROM Lutin l JOIN Commande c ON l.id = c.lutin WHERE c.etat = 'attente' GROUP BY l.id, l.nom",
      "Repère la clé étrangère. Justifie le regroupement.",
      "Commande.lutin référence Lutin.id. Chaque groupe donne un total par lutin. Mie et Noé ont chacun 5 unités.",
    ),
  ],
  D1: [
    "Pâtisserie objet",
    "POO et états",
    lab(
      "Sur la plaque",
      "cookie",
      "Biscuit(nom) possède nom et etat, initialement 'cru'. cuire() passe du cru au 'cuit'. decorer() passe du cuit au 'décoré'. Dans tous les autres cas, l’état reste inchangé.",
      `class Biscuit:
    def __init__(self, nom):
        self.nom = nom
    def cuire(self):
        pass
    def decorer(self):
        pass`,
      `class Biscuit:
    def __init__(self, nom):
        self.nom = nom
        self.etat = "cru"
    def cuire(self):
        if self.etat == "cru":
            self.etat = "cuit"
    def decorer(self):
        if self.etat == "cuit":
            self.etat = "décoré"`,
      "Dessine le diagramme des trois états. Que fait decorer sur un biscuit cru ?",
      "Cru → cuit → décoré. Un biscuit cru reste cru si l’on tente de le décorer.",
      `a = Biscuit("Lune")
b = Biscuit("Étoile")
a.cuire()
a.decorer()
b.decorer()`,
    ),
    sql(
      "Recettes",
      "Affiche, sans doublons, les noms des ingrédients de la recette Lune. L’ordre est libre.",
      "SELECT DISTINCT i.nom FROM Ingredient i JOIN Recette r ON r.id=i.recette WHERE r.nom='Lune'",
      "Comment éliminer les doublons ?",
      "DISTINCT conserve une seule occurrence de chaque nom.",
    ),
  ],
  G3: [
    "Forêt des parcours",
    "Arbres binaires",
    task(
      "Le sapin des clés",
      "A a pour enfants gauche et droit B et C. B a pour enfants D et E. C a seulement un enfant droit F. Donne les parcours en majuscules sans espace.",
      ["Préfixe", "Infixe", "Suffixe"],
      ["ABDECF", "DBEACF", "DEBFCA"],
      "Place la racine avant, entre ou après les deux sous-arbres.",
      "La racine A vient en premier, entre les sous-arbres ou en dernier.",
      "tree",
    ),
  ],
};
const packs = {
  "4e": [
    four,
    "Le mystère de la machine à cadeaux",
    ["N1", "G1", "N2", "G2", "D1", "G3"],
    [
      "Le thermostat passe sous le seuil.",
      "Le givre bloque la machine.",
      "Le convoyeur s’arrête.",
    ],
    "Le convoyeur est gelé ! Répare la machine à cadeaux et reconstitue la panne.",
    ["−8 + 3", "12 ÷ 4", "(−2) × (−4)", "6 ÷ 4", "−3 × 3", "30 % de 40", "√25"],
    [-5, 3, 8, 1.5, -9, 12, 5],
  ],
  "1re": [
    first,
    "Un bug au pôle Nord",
    ["D1", "N1", "N2", "G1"],
    [
      "Une mise à jour efface le compteur.",
      "Le robot perd le nombre de paquets.",
      "Les quais se retrouvent saturés.",
    ],
    "Les robots ont perdu leurs programmes. Répare les machines et retrouve l’origine du bug.",
    [
      "len([2,4,6])",
      "2 ** 3",
      "7 // 3",
      "9 % 4",
      "5 + 2",
      "len('Noël')",
      "3 * 3",
    ],
    [3, 8, 2, 1, 7, 4, 9],
  ],
  Tle: [
    term,
    "Le traîneau piraté",
    ["N1", "G1", "N2", "G2", "N3", "D1"],
    [
      "Un intrus inverse les priorités.",
      "La gare traite les colis dans le désordre.",
      "Le traîneau refuse le chargement.",
    ],
    "Les registres ont été modifiés. Rétablis le traitement des commandes avant le décollage.",
    [
      "100 − 25",
      "len([1,2,3])",
      "9 // 2",
      "2 ** 3 − 1",
      "5 % 3",
      "12 + 6",
      "2 ** 4",
    ],
    [75, 3, 4, 7, 2, 18, 16],
  ],
};
export function getPack(level) {
  if (level === "5e") return null;
  const [catalog, title, active, story, intro, questions, answers] =
      packs[level],
    bank = {},
    rooms = {},
    gems = {};
  for (let [j, [id, [name, topic, ...ex]]] of Object.entries(
    catalog,
  ).entries()) {
    rooms[id] = [
      name,
      topic,
      ["18 h 00", "18 h 03", "18 h 05"][j % 3] + " · " + story[j % 3],
    ];
    bank[id] = ex.map((e, i) => ({ ...e, id: id + "-" + i }));
    gems[id] = [questions[j], answers[j]];
  }
  return { level, title, active, story, intro, bank, rooms, gems };
}
