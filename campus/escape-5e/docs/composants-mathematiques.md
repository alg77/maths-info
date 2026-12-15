# Composants mathématiques

## Nombres exacts — `src/math/rational.js`
`Q` : rationnel normalisé (`n/d`, `d > 0`). `Q.parse('3/4')`, `Q.parse('0,75')`, `add/sub/mul/div/cmp/eq`, `toDecimalFr()` (écriture décimale si finie), `fmt()` (format français, espace fine des milliers).

## Expressions — `src/math/expr.js`
- Analyseur syntaxique maison (aucun `eval`) : nombres décimaux (virgule ou point), lettres, `+ − × ÷ / ^ ² ³`, parenthèses et crochets, multiplication implicite (`3x`, `2(a+1)`, `ab`).
- `evaluate(arbre, env)` en rationnels exacts.
- `toPoly()` : normalisation en polynôme multivarié à coefficients rationnels → `equivalent('3x+2', '2+x+x+x')`.
- `simplificationIssues(src)` : conventions du livret N2 (× supprimable, nombre devant la lettre, facteur 1 ou 0, produit de nombres non effectué, lettre répétée → carré/cube, termes semblables non regroupés). Permet de distinguer **juste mais non simplifié** de **faux**.

## Priorités opératoires — `src/math/steps.js`
`computeSteps(expr)` : pour chaque étape, l'expression, les calculs candidats (y compris les pièges classiques comme `48 ÷ 2` dans `48 ÷ [2 × (3 + 1)]`), le calcul prioritaire et l'expression réécrite. `structuralKey()` compare deux traductions modulo la commutativité de + et × et les parenthèses superflues.

## Validateurs — `src/math/validators.js`
| Type | Usage |
|---|---|
| `number` | égalité exacte ; refuse un calcul à la place d'un résultat ; `tol` pour une approximation explicite |
| `fraction` | égalité exacte, fractions égales acceptées ; formes imposées : `irreducible`, `{ den: 12 }` |
| `expression` | équivalence algébrique ; `simplified: true` ; lettres autorisées (`vars`) |
| `order`, `matching`, `choice`, `points` | classement, associations, choix, points sur quadrillage |
Utilitaires : `reflectAxis`, `reflectPoint`, `triangleStatus` (constructible / aplati / impossible).

## Construction géométrique — `src/geometry/board.js`, `geo.js`
Quadrillage ou fond blanc ; outils point (nommé), segment, demi-droite, droite, compas, équerre (perpendiculaire), codage, gomme, annulation, zoom. Aimantation aux points, aux nœuds et aux **intersections** (droite/droite, droite/cercle, cercle/cercle). Les constructions sont réellement faites par l'élève ; la validation vérifie les objets tracés (médiatrice portée par une droite, images des sommets, côtés de la figure, cercle circonscrit…). Pointer Events : souris, stylet et doigt ; aucun survol nécessaire.

## Solides — `src/puzzles/solids.js`
Visionneuse three.js indépendante (rotation, zoom, sélection de faces), prismes à base quelconque, cylindre (les subdivisions du maillage ne sont pas comptées comme arêtes). **Pliage réel** : prisme (rotations des faces autour des arêtes communes, angles calculés à partir des côtés du triangle) et cylindre (enroulement continu de la surface latérale, disques de part et d'autre). Perspective cavalière dessinée en 2D, distincte du rendu perspectif.

## Fractions — `src/puzzles/fractions.js`
Tablettes de chocolat (grilles), associations, rangement, addition/soustraction guidée (dénominateur commun, fractions égales, résultat).

## Clavier mathématique — `src/ui/mathinput.js`
Clavier intégré adaptatif (nombres, fractions, expressions avec lettres, π), clavier physique accepté (`*` → ×). Sur écran tactile, le clavier système est masqué au profit du clavier intégré.
