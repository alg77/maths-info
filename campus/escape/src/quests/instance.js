// Construction d'une instance pédagogique unique (jeu + carnet + corrigé utilisent la même instance).
import { createRng, hashString } from '../core/rng.js';
import { Q } from '../math/rational.js';

export const ENGINE_VERSION = '1.0.0';

export function defaultConfig(manifest) {
  const missions = {};
  manifest.missions.forEach(m => { missions[m.id] = { enabled: true, mandatory: m.mandatoryDefault }; });
  const g3 = manifest.missions.find(m => m.id === 'G3');
  return {
    scenario: manifest.id,
    scenarioVersion: manifest.version,
    seed: 'classe-noel',
    profile: 'standard',
    missions,
    subskills: { G3: g3 ? Object.fromEntries(Object.keys(g3.subskills).map(k => [k, true])) : {} },
    timer: { enabled: true, minutes: manifest.durationProfiles.standard.timer, showOnClock: true },
    hints: { enabled: true, maxLevel: 4 },
    cooldown: { afterWrong: 3, seconds: 5 },
    attractions: { enabled: true, skating: true, train: true, wheel: true },
    graphics: 'auto',
    teamVariant: false,
  };
}

// Schéma minimal (validation sans dépendance)
const SCHEMA = {
  scenario: 'string', scenarioVersion: 'string', seed: 'string', profile: ['express', 'standard', 'complet', 'libre'],
  missions: 'object', subskills: 'object', timer: 'object', hints: 'object', cooldown: 'object', attractions: 'object',
};
export function validateConfig(cfg, manifest) {
  const errors = [];
  if (!cfg || typeof cfg !== 'object') return ['Configuration absente ou illisible.'];
  for (const [k, t] of Object.entries(SCHEMA)) {
    if (!(k in cfg)) { errors.push(`Champ manquant : ${k}`); continue; }
    if (Array.isArray(t)) { if (!t.includes(cfg[k])) errors.push(`Valeur invalide pour ${k} : ${cfg[k]}`); }
    else if (typeof cfg[k] !== t) errors.push(`Type invalide pour ${k} (attendu ${t})`);
  }
  if (manifest && cfg.scenario !== manifest.id) errors.push('Cette configuration concerne un autre scénario.');
  if (cfg.missions) for (const id in cfg.missions) if (manifest && !manifest.missions.find(m => m.id === id)) errors.push('Mission inconnue : ' + id);
  if (cfg.cooldown && (cfg.cooldown.seconds < 0 || cfg.cooldown.seconds > 60)) errors.push('Temporisation hors limites (0 à 60 s).');
  if (cfg.hints && (cfg.hints.maxLevel < 0 || cfg.hints.maxLevel > 4)) errors.push('Niveau d’indice maximal hors limites (0 à 4).');
  return errors;
}

export function mergeConfig(manifest, partial) {
  const base = defaultConfig(manifest);
  if (!partial) return base;
  const out = { ...base, ...partial };
  for (const k of ['missions', 'subskills', 'timer', 'hints', 'cooldown', 'attractions']) out[k] = { ...base[k], ...(partial[k] || {}) };
  for (const id in base.missions) out.missions[id] = { ...base.missions[id], ...((partial.missions || {})[id] || {}) };
  out.subskills.G3 = { ...base.subskills.G3, ...((partial.subskills || {}).G3 || {}) };
  return out;
}

export function configId(cfg) {
  const canon = JSON.stringify(cfg, Object.keys(cfg).sort());
  return 'CFG-' + hashString(canon + JSON.stringify(cfg.missions) + JSON.stringify(cfg.subskills)).toString(36).toUpperCase();
}

export function buildInstance(manifest, cfg, team = '') {
  const seed = cfg.teamVariant && team ? `${cfg.seed}::${team}` : cfg.seed;
  const root = createRng(`${manifest.id}@${manifest.version}#${seed}#${cfg.profile}`);
  const count = manifest.durationProfiles[cfg.profile].count;
  const missions = [];
  for (const m of manifest.missions) {
    const mc = cfg.missions[m.id];
    if (!mc || !mc.enabled) continue;
    const rng = root.fork(m.id);
    const puzzles = m.id === 'G3' ? m.gen(rng, { count }, cfg.subskills.G3) : m.gen(rng, { count });
    missions.push({ id: m.id, mandatory: !!mc.mandatory, puzzles });
  }
  const automatismes = manifest.instanceGenerators.automatismes(root.fork('auto'), 16);
  // Énigme finale de synthèse : chaque cristal porte un nombre ; on les range dans l'ordre croissant.
  const frng = root.fork('final');
  const pool = [['1/2', '0,5'], ['3/4', '0,75'], ['1/4', '0,25'], ['2/5', '0,4'], ['3/5', '0,6'], ['7/10', '0,7'], ['1/5', '0,2'], ['9/10', '0,9'], ['3/2', '1,5'], ['5/4', '1,25']];
  const mand = missions.filter(m => m.mandatory && manifest.missions.find(x => x.id === m.id).crystal);
  const picked = frng.sample(pool, Math.max(mand.length, 3));
  const runes = mand.map((m, i) => ({ mission: m.id, value: frng.next() < 0.5 ? picked[i][0] : picked[i][1] }));
  // pour éviter deux écritures du même nombre, les valeurs sont toutes distinctes par construction
  const sorted = runes.slice().sort((a, b) => Q.parse(a.value.replace(',', '.')).cmp(Q.parse(b.value.replace(',', '.'))));
  const finalPuzzle = {
    id: 'FINAL', mechanic: 'final', runes, solutionOrder: sorted.map(r => r.mission),
    events: manifest.finale.events.filter(e => {
      const owner = manifest.missions.find(m => m.clue && m.clue.id === e.clue);
      return owner && missions.find(x => x.id === owner.id);
    }),
  };
  return { scenario: manifest.id, version: manifest.version, engine: ENGINE_VERSION, seed, profile: cfg.profile, configId: configId(cfg), missions, automatismes, final: finalPuzzle, team };
}

export function puzzleById(instance, id) {
  for (const m of instance.missions) { const p = m.puzzles.find(x => x.id === id); if (p) return p; }
  return null;
}

// Vérifications de cohérence (utilisées par les tests et le mode professeur)
export function checkInstance(instance) {
  const problems = [];
  for (const m of instance.missions) for (const p of m.puzzles) {
    if (!p.hints || p.hints.length !== 4) problems.push(`${p.id} : 4 niveaux d’indices attendus`);
    if (!p.mechanic) problems.push(`${p.id} : mécanique absente`);
    if (p.mechanic === 'opsMachine') p.data.items.forEach(it => { if (!it.steps.length) problems.push(p.id + ' : expression sans étape'); if (it.value.includes('-')) problems.push(p.id + ' : résultat négatif'); });
    if (p.mechanic === 'translateLock' && !/^\d+$/.test(p.data.code)) problems.push(p.id + ' : code de cadenas non numérique');
    if (p.mechanic === 'stainedGlass') p.data.items.forEach(v => { if (!Object.keys(v.expected).length) problems.push(p.id + ' : vitrail vide'); for (const k in v.expected) if (k in v.given) problems.push(p.id + ' : cellule ambiguë ' + k); });
    if (p.mechanic === 'seal') p.data.items.forEach(s => s.images.forEach(q => { if (q.x < 0 || q.y < 0 || q.x > s.W || q.y > s.H) problems.push(p.id + ' : image hors du quadrillage'); }));
    if (p.mechanic === 'fractionOrder') p.data.items.forEach(o => { for (let i = 1; i < o.sorted.length; i++) if (new Q(o.sorted[i - 1].n, o.sorted[i - 1].d).cmp(new Q(o.sorted[i].n, o.sorted[i].d)) >= 0) problems.push(p.id + ' : ordre non strict'); });
    if (p.mechanic === 'fractionCalc') p.data.items.forEach(o => { if (Q.parse(o.result).cmp(0) < 0) problems.push(p.id + ' : résultat négatif'); });
    if (p.mechanic === 'recipe') p.data.items.forEach(o => { if (!Number.isInteger(o.farine) || !Number.isInteger(o.beurre) || !Number.isInteger(o.sucre)) problems.push(p.id + ' : quantités non entières'); });
    if (p.mechanic === 'equalityTest') { const t = p.data.tests; if (!t.some(x => x.ok) || !t.some(x => !x.ok)) problems.push(p.id + ' : il faut un cas vrai et un cas faux'); }
    if (p.mechanic === 'netChoice') p.data.items.forEach(it => { if (it.nets.filter(n => n.ok).length !== 1) problems.push(p.id + ' : un seul bon patron attendu'); });
  }
  const vals = instance.final.runes.map(r => r.value.replace(',', '.'));
  if (new Set(vals.map(v => Q.parse(v).toString())).size !== vals.length) problems.push('FINAL : valeurs en double');
  return problems;
}
