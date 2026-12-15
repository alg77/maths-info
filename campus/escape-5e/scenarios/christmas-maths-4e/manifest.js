// EXEMPLE TECHNIQUE MINIMAL — Mission Noël 4e « Le secret de la machine à cadeaux ».
// Le référentiel définitif de 4e n'est PAS inventé : il sera établi à partir des livrets de 4e.
// Ce fichier prouve seulement que le moteur accepte un nouveau scénario et un nouveau type d'énigme
// (« thermostat », voir mechanics.js) sans recopier le jeu.
const H = (a, b, c, d) => [a, b, c, d];
function genR1(rng, o) {
  const n = o.count + 1;
  const items = Array.from({ length: n }, () => { const t0 = rng.int(-8, 6); const d = rng.pick([-7, -5, -4, -3, 3, 4, 6]); return { t0, d, t1: t0 + d }; });
  return [{
    id: 'R1-1', mission: 'R1', mechanic: 'thermostat', title: 'Les thermostats de l’entrepôt',
    prompt: 'Calcule la nouvelle température de chaque congélateur à cadeaux.',
    data: { items }, validator: 'number', reward: { crystal: 'R1' },
    hints: H('Une baisse de température correspond à l’ajout d’un nombre négatif.', '(À compléter avec le livret de 4e.)', 'Sur une droite graduée : avance à droite pour ajouter un positif, à gauche pour un négatif.', 'Exemple : −3 + 5 = 2.'),
    difficulty: 1, duration: 4, mandatory: true, trace: 'Écris chaque calcul.',
    carnet: items.map(i => ({ q: `${i.t0} °C puis ${i.d > 0 ? '+' : ''}${i.d} °C`, a: `${i.t1} °C` })),
  }];
}
export const manifest4e = {
  id: 'christmas-maths-4e', version: '0.1.0-exemple', title: 'Mission Noël – Le secret de la machine à cadeaux', level: '4e', discipline: 'Mathématiques', theme: 'christmas',
  durationProfiles: { express: { label: 'Express', count: 1, timer: 25 }, standard: { label: 'Standard', count: 2, timer: 40 }, complet: { label: 'Complet', count: 3, timer: 55 }, libre: { label: 'Libre', count: 3, timer: 0 } },
  characters: {}, companions: {}, map: { size: 80, districts: [], secrets: [] },
  missions: [{ id: 'R1', chapter: 'Nombres relatifs (à confirmer selon la progression)', building: 'Entrepôt frigorifique', npc: 'boulon', x: -26, z: -12, crystal: { name: 'Cristal du froid', color: '#9DD8E8' }, mandatoryDefault: true, gen: genR1, skills: ['Additionner des relatifs'], clue: null, interior: { bg: '#DCEBF5', objects: [{ id: 'thermo', label: 'Thermostats', puzzle: 'R1-1' }] } }],
  documents: {}, dialogues: {}, finale: { events: [], constraints: [], culprits: [], culprit: null },
  instanceGenerators: { automatismes: () => [] },
};
