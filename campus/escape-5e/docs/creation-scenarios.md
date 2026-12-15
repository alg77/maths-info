# Créer un scénario

Le moteur est séparé des scénarios : un nouveau niveau = un nouveau dossier `scenarios/<id>/` avec un **manifeste** et des **générateurs**. Rien du moteur n'est recopié.

## 1. Manifeste (`manifest.js`)

```js
export const manifest = {
  id: 'christmas-maths-4e', version: '1.0.0', title: '…', level: '4e', discipline: 'Mathématiques', theme: 'christmas',
  durationProfiles: { express: { label, count: 1, timer: 25 }, standard: { count: 2, timer: 40 }, complet: { count: 3, timer: 55 }, libre: { count: 3, timer: 0 } },
  characters: { id: { name, role, color, hat } },        // PNJ (portraits et modèles chibi)
  companions: { flocon: { name, desc }, … },
  map: { size: 80, districts: [...], secrets: [{ id, name, x, z }] },
  missions: [ /* voir 2 */ ],
  documents: { 'MISSION:objet': { title, text } },        // documents à fouiller (journal)
  dialogues: { intro, tutorial, tutorialDone, npc: { id: { first, help, done, joke: [q, r] } }, final, reveal },
  finale: { events: [{ id, text, clue }], constraints: [['e1','e5'], …], culprits: [...], culprit: 'both' },
  instanceGenerators: { automatismes: (rng, n) => [...] },
};
```

## 2. Mission

```js
{ id: 'N1', chapter: 'N1 · …', building: 'Fabrique de jouets', npc: 'boulon', x: -26, z: -12,
  crystal: { name, color }, mandatoryDefault: true, gen: genN1, skills: ['…'], calculator: false,
  subskills: { cle: 'Libellé' },                                   // facultatif (activables par le professeur)
  clue: { id, title, text }, success: '…',
  interior: { bg: '#F4D6AD', objects: [ { id, label, puzzle: 'N1-1' } | { id, label, doc: true } | { id, label, flavor: '…' } ] } }
```

## 3. Énigme (renvoyée par le générateur)

```js
{ id: 'N1-1', mission: 'N1', mechanic: 'opsMachine', title, prompt,
  data: { … },              // données exactes de la variante
  validator: 'steps',       // information ; la validation est faite par la mécanique via src/math/validators.js
  hints: [orientation, rappel du cours, aide intermédiaire, accompagnement détaillé],
  reward: { item | crystal | secret }, difficulty, duration, mandatory, bonus,
  trace: 'consigne de trace écrite', carnet: [{ q, a }] }       // carnet ET corrigé lisent ces mêmes données
```

Un générateur reçoit `(rng, { count })` : `rng` est **déterministe** (graine du professeur + id du scénario + version + profil). Ne jamais utiliser `Math.random()` dans un générateur.

## 4. Ajouter un type d'énigme

```js
import { registerMechanic } from '../../src/puzzles/index.js';
registerMechanic('thermostat', (ctx) => {
  // ctx.p : l'énigme ; ctx.saved : état persistant ; ctx.submit({ ok, feedback }, el) : validation explicite
  // (compte les tentatives, gère la temporisation) ; ctx.solved(correction) ; ctx.onClose(fn)
  return element;
});
```
Exemples fournis : `scenarios/christmas-maths-4e/mechanics.js` (relatifs) et `scenarios/christmas-nsi-premiere/mechanics.js` (prédiction de sortie Python avec coloration syntaxique, sans exécution de code).

## 5. Vérifier

- `checkInstance(instance)` (`src/quests/instance.js`) contrôle solutions, codes, dimensions, ambiguïtés.
- Ajouter des tests dans `tests/` sur le modèle de `instance.test.js` (boucle sur des centaines de graines).
- `validateConfig(cfg, manifest)` valide les configurations importées (schéma).

## Pistes NSI

- Exécution Python : Pyodide local dans un Web Worker, avec délai maximal et `terminate()` contre les boucles infinies. Jamais d'exécution sur un serveur.
- SQL : sql.js (SQLite compilé en WebAssembly) fourni localement, base fictive générée par le scénario.
- Cybersécurité : défis 100 % fictifs, isolés dans la page, sans compte réel ni système distant.
