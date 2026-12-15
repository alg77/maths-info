// EXEMPLE TECHNIQUE MINIMAL — « Mission Noël – Un bug au pôle Nord » (NSI Première).
// Démontre un nouveau type d'énigme « prédiction de sortie Python » SANS exécuter de code fourni par
// l'élève : les programmes sont générés par le scénario et leur sortie est calculée en JavaScript.
const H = (a, b, c, d) => [a, b, c, d];
function genP1(rng) {
  const n = rng.int(3, 6), step = rng.int(2, 5);
  const code = `total = 0\nfor i in range(${n}):\n    total = total + ${step}\nprint(total)`;
  return [{ id: 'P1-1', mission: 'P1', mechanic: 'codePredict', title: 'Le tapis roulant bogué', prompt: 'Quelle valeur ce programme affiche-t-il ?', data: { code, expected: String(n * step) }, validator: 'number', hints: H('Compte combien de fois la boucle s’exécute.', 'range(n) produit n valeurs : 0, 1, …, n−1.', 'À chaque tour, total augmente du même nombre.', `Ici : ${n} tours de +${step}.`), difficulty: 1, duration: 3, mandatory: true, trace: '', carnet: [{ q: code, a: String(n * step) }] }];
}
export const manifestNsi1 = {
  id: 'christmas-nsi-premiere', version: '0.1.0-exemple', title: 'Mission Noël – Un bug au pôle Nord', level: 'Première', discipline: 'NSI', theme: 'christmas',
  durationProfiles: { express: { label: 'Express', count: 1, timer: 25 }, standard: { label: 'Standard', count: 2, timer: 40 }, complet: { label: 'Complet', count: 3, timer: 55 }, libre: { label: 'Libre', count: 3, timer: 0 } },
  characters: {}, companions: {}, map: { size: 80, districts: [], secrets: [] },
  missions: [{ id: 'P1', chapter: 'Boucles (Python)', building: 'Fabrique de jouets', npc: 'boulon', x: -26, z: -12, crystal: { name: 'Cristal du code', color: '#70D8C8' }, mandatoryDefault: true, gen: genP1, skills: ['Lire une boucle for'], clue: null, interior: { bg: '#DCEBF5', objects: [{ id: 'belt', label: 'Tapis roulant', puzzle: 'P1-1' }] } }],
  documents: {}, dialogues: {}, finale: { events: [], constraints: [], culprits: [], culprit: null },
  instanceGenerators: { automatismes: () => [] },
};
