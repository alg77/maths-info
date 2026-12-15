// Sauvegarde locale versionnée (localStorage), avec migrations et protection contre la corruption.
export const SAVE_VERSION = 2;
const KEY = (scenario) => `sakura-escape:${scenario}:save`;

export function newState({ cfg, instanceMeta, avatar, companion, team }) {
  return {
    saveVersion: SAVE_VERSION,
    createdAt: new Date().toISOString(), updatedAt: null,
    team: team || 'Équipe', avatar, companion,
    config: cfg, seed: instanceMeta.seed, scenarioVersion: instanceMeta.version, configId: instanceMeta.configId,
    position: { x: 0, z: 9, ry: Math.PI },
    tutorial: { done: false, steps: {} },
    missions: {}, // id -> { status: 'new'|'progress'|'done', puzzles: { pid: {status, attempts, wrongStreak, hints, data} }, talked, docs:[] }
    inventory: { items: [], crystals: [], documents: [], accessories: [] },
    clues: [], secrets: [], autos: {}, dialoguesSeen: {},
    log: [], // événements pour le bilan
    elapsed: 0, timerEndedNotified: false,
    final: { done: false, step: 0 },
    world: { wheel: false },
    unlockedByTeacher: [],
  };
}

export function migrate(s) {
  if (!s || typeof s !== 'object') return null;
  if (!s.saveVersion) s.saveVersion = 1;
  if (s.saveVersion === 1) { s.world = s.world || { wheel: false }; s.unlockedByTeacher = s.unlockedByTeacher || []; s.saveVersion = 2; }
  if (s.saveVersion !== SAVE_VERSION) return null;
  s.inventory = { items: [], crystals: [], documents: [], accessories: [], ...(s.inventory || {}) };
  return s;
}

export function save(scenario, state) {
  try {
    state.updatedAt = new Date().toISOString();
    const data = JSON.stringify(state);
    // écriture en deux temps : copie de secours puis remplacement
    const prev = localStorage.getItem(KEY(scenario));
    if (prev) localStorage.setItem(KEY(scenario) + ':backup', prev);
    localStorage.setItem(KEY(scenario), data);
    return true;
  } catch (e) { console.warn('Sauvegarde impossible', e); return false; }
}
export function load(scenario) {
  for (const k of [KEY(scenario), KEY(scenario) + ':backup']) {
    try { const raw = localStorage.getItem(k); if (!raw) continue; const s = migrate(JSON.parse(raw)); if (s) return s; } catch { /* copie corrompue : on essaie la suivante */ }
  }
  return null;
}
export function clear(scenario) { try { localStorage.removeItem(KEY(scenario)); localStorage.removeItem(KEY(scenario) + ':backup'); } catch { } }

export function prefs() {
  try { return { sound: false, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches, largeText: false, quality: 'auto', ...JSON.parse(localStorage.getItem('sakura-escape:prefs') || '{}') }; }
  catch { return { sound: false, reducedMotion: false, largeText: false, quality: 'auto' }; }
}
export function savePrefs(p) { try { localStorage.setItem('sakura-escape:prefs', JSON.stringify(p)); } catch { } }

export function teacherConfigStore() {
  return {
    get() { try { return JSON.parse(localStorage.getItem('sakura-escape:teacher-config') || 'null'); } catch { return null; } },
    set(c) { try { localStorage.setItem('sakura-escape:teacher-config', JSON.stringify(c)); } catch { } },
  };
}
