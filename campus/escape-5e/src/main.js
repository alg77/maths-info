// Point d'entrée : écran d'accueil, création du personnage, lancement (3D ou mode 2D de secours).
import './ui/style.css';
import * as THREE from 'three';
import { manifest } from '../scenarios/christmas-maths-5e/manifest.js';
import { buildInstance, mergeConfig, validateConfig } from './quests/instance.js';
import { newState, load, save, clear, prefs as loadPrefs, savePrefs, teacherConfigStore } from './storage/save.js';
import { createInput } from './input/input.js';
import { createGame, detectQuality } from './world/game.js';
import { createApp } from './core/app.js';
import { h, openModal, toast, confirmModal, closeTopModal } from './ui/dom.js';
import { AVATAR_OPTIONS, PRESETS, buildChibi, animateChibi, randomAvatar, SPECIES, HUMAN_ONLY } from './player/avatar.js';
import { lookPortrait } from './ui/portraits.js';
import { buildCompanion } from './companions/companion.js';
import { openTeacher, decodeConfig } from './teacher/teacher.js';
import { audio } from './audio/audio.js';

const prefs = loadPrefs();
if (prefs.largeText) document.body.classList.add('large-text');
const uiRoot = document.getElementById('ui');

function webglAvailable() { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch { return false; } }

function configFromUrl() {
  const m = location.hash.match(/cfg=([A-Za-z0-9_-]+)/);
  if (!m) return null;
  try { const c = mergeConfig(manifest, decodeConfig(m[1])); const err = validateConfig(c, manifest); if (err.length) { toast('Configuration du lien refusée : ' + err[0], 5000); return null; } return c; } catch { toast('Lien de configuration illisible.'); return null; }
}

function titleScreen() {
  const existing = load(manifest.id);
  const urlCfg = configFromUrl();
  const scr = h('div', { class: 'title-screen' });
  const codeIn = h('input', { type: 'text', placeholder: 'code de configuration (facultatif)', style: { width: '18em' } });
  const has3d = webglAvailable();
  scr.append(h('div', { class: 'title-card' },
    h('div', { class: 'sub' }, 'Sakura Escape présente'),
    h('h1', {}, 'Mission Noël'),
    h('div', { class: 'sub', style: { color: '#F7EAD4', fontSize: '1.6rem' } }, 'Le mystère de l’étoile brisée'),
    h('p', { style: { opacity: .85 } }, 'Escape game mathématique · 5e · seul ou en binôme'),
    urlCfg ? h('p', { class: 'tag', style: { color: '#2b2433' } }, 'Configuration du professeur chargée ✔') : '',
    h('div', { class: 'col', style: { alignItems: 'center', marginTop: '1rem' } },
      existing ? h('button', { class: 'gold', style: { fontSize: '1.3rem', minWidth: '16em' }, onclick: () => { scr.remove(); launch(existing); } }, `▶ Reprendre la partie de « ${existing.team} »`) : '',
      h('button', { style: { fontSize: '1.3rem', minWidth: '16em' }, onclick: () => { const go = () => { let cfg = urlCfg; if (codeIn.value.trim()) { try { cfg = mergeConfig(manifest, decodeConfig(codeIn.value.trim())); const e = validateConfig(cfg, manifest); if (e.length) { toast(e[0]); return; } } catch { toast('Code de configuration invalide.'); return; } } cfg ||= mergeConfig(manifest, teacherConfigStore().get()); scr.remove(); creation(cfg); }; if (existing) confirmModal('Une partie est en cours sur cet appareil. La remplacer par une nouvelle partie ?', go, { yes: 'Nouvelle partie' }); else go(); } }, '✨ Nouvelle partie'),
      h('div', { class: 'row', style: { justifyContent: 'center' } }, codeIn),
      h('div', { class: 'row', style: { justifyContent: 'center' } },
        h('button', { class: 'secondary', onclick: () => openTeacher({ manifest, state: existing, instance: existing ? buildInstance(manifest, existing.config, existing.team) : null, resetSave: () => clear(manifest.id), applyTeacherConfig: (c) => { clear(manifest.id); location.hash = 'cfg=' + btoa(unescape(encodeURIComponent(JSON.stringify(c)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); location.reload(); }, testPuzzle: (p) => testStandalone(p), puzzleState: () => ({}) }) }, '🎓 Espace professeur'),
        h('button', { class: 'secondary', onclick: () => { audio.setEnabled(!audio.isEnabled()); prefs.sound = audio.isEnabled(); savePrefs(prefs); toast(audio.isEnabled() ? 'Son activé 🔔' : 'Son désactivé'); } }, '🔈 Son'),
        h('button', { class: 'secondary', onclick: () => { if (existing) { scr.remove(); launch(existing, true); } else { toast('Crée d’abord une partie : le mode 2D se lance ensuite depuis cet écran.'); } } }, 'Mode 2D de secours')),
      !has3d ? h('p', { class: 'tag', style: { color: '#A94043' } }, 'La 3D n’est pas disponible sur cet appareil : le mode pédagogique 2D sera utilisé.') : '',
      h('p', { class: 'muted', style: { color: '#DCEBF5' } }, 'Aucun compte, aucune donnée personnelle : la partie est enregistrée uniquement sur cet appareil.'))));
  document.body.append(scr);
}

async function testStandalone(p) {
  const { openPuzzle } = await import('./puzzles/shell.js');
  const st = { config: mergeConfig(manifest, teacherConfigStore().get()), companion: { kind: 'flocon' } };
  const sandbox = { status: 'new', attempts: 0, wrong: 0, wrongStreak: 0, hints: 0, data: {} };
  openPuzzle(p, { state: st, manifest, puzzleState: () => sandbox, persist() { }, log() { }, sound: (n) => audio.play(n), companionName: () => 'Flocon', missionDef: (id) => manifest.missions.find(m => m.id === id), hasDoc: () => true, setTyping() { } }, {});
}

function creation(cfg) {
  let av = { ...PRESETS[0] }, comp = 'flocon';
  const scr = h('div', { class: 'title-screen' });
  const card = h('div', { class: 'modal', style: { maxWidth: '980px' } });
  const canvas = h('canvas', { class: 'avatar-preview' });
  let renderer = null, scene, cam, ch, cp, raf;
  if (webglAvailable()) {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.setSize(260, 300, false);
    scene = new THREE.Scene(); scene.add(new THREE.HemisphereLight('#fff', '#99a', 1.6)); const dl = new THREE.DirectionalLight('#fff', 1.2); dl.position.set(3, 5, 4); scene.add(dl);
    cam = new THREE.PerspectiveCamera(35, 260 / 300, 0.1, 50); cam.position.set(0, 1.6, 7); cam.lookAt(0, 1.1, 0);
    const loop = () => { raf = requestAnimationFrame(loop); if (ch) { ch.rotation.y += 0.01; animateChibi(ch, 0.016, 0, 'idle'); } if (cp) cp.rotation.y -= 0.01; renderer.render(scene, cam); };
    loop();
  }
  const rebuild = () => { if (!renderer) return; if (ch) scene.remove(ch); if (cp) scene.remove(cp); ch = buildChibi(av); ch.position.x = -0.6; scene.add(ch); cp = buildCompanion(comp); cp.position.set(1.3, 0, 0.5); scene.add(cp); };
  const team = h('input', { type: 'text', placeholder: 'Pseudonyme ou nom d’équipe', maxlength: 30, style: { width: '100%' } });
  const opts = h('div', { class: 'grid2' });
  const LABELS = { species: 'Espèce', skin: 'Teinte de peau', hairColor: 'Couleur des cheveux', hair: 'Coiffure', eyes: 'Couleur des yeux', face: 'Visage', outfit: 'Tenue', hat: 'Chapeau', hatColor: 'Couleur du chapeau', scarf: 'Écharpe', glasses: 'Lunettes' };
  const drawOpts = () => {
    opts.innerHTML = '';
    const animal = (av.species ?? 0) % AVATAR_OPTIONS.species.length !== 0;
    for (const k in AVATAR_OPTIONS) {
      if (k === 'species' || (animal && HUMAN_ONLY.includes(k))) continue;
      const vals = AVATAR_OPTIONS[k]; const isColor = vals.every(v => v.startsWith('#') || v === 'aucune');
      const row = h('div', { class: 'row', role: 'group', 'aria-label': LABELS[k] });
      vals.forEach((v, i) => row.append(isColor && v.startsWith('#') ? h('button', { class: 'swatch' + (av[k] === i ? ' sel' : ''), style: { background: v }, 'aria-label': `${LABELS[k]} ${i + 1}`, onclick: () => { av[k] = i; rebuild(); drawOpts(); } }) : h('button', { class: 'small ' + (av[k] === i ? 'gold' : 'secondary'), onclick: () => { av[k] = i; rebuild(); drawOpts(); } }, v)));
      opts.append(h('div', { class: 'col', style: { gap: '.2rem' } }, h('b', {}, LABELS[k]), row));
    }
  };
  const compRow = h('div', { class: 'row' });
  const speciesRow = h('div', { class: 'row' });
  const drawSpecies = () => { speciesRow.innerHTML = ''; AVATAR_OPTIONS.species.forEach((k, i) => speciesRow.append(h('button', { class: 'small ' + ((av.species ?? 0) === i ? 'gold' : 'secondary'), onclick: () => { av.species = i; if (i && av.hat === 3) av.hat = 0; rebuild(); drawOpts(); drawSpecies(); } }, SPECIES[k].label))); };
  const drawComp = () => { compRow.innerHTML = ''; Object.entries(manifest.companions).forEach(([k, c]) => compRow.append(h('button', { class: comp === k ? 'gold' : 'secondary', onclick: () => { comp = k; rebuild(); drawComp(); }, title: c.desc }, c.name))); compRow.append(h('span', { class: 'muted' }, manifest.companions[comp].desc + ' — tous les compagnons ont les mêmes capacités.')); };
  const custom = h('details', {}, h('summary', { style: { cursor: 'pointer', fontFamily: 'Concert One', fontSize: '1.1rem' } }, 'Personnaliser en détail (facultatif)'), opts);
  card.append(h('h2', {}, 'Ton apprenti lutin'), h('div', { class: 'row', style: { alignItems: 'flex-start', gap: '1.2rem' } },
    renderer ? canvas : h('div', { class: 'avatar-preview' }),
    h('div', { class: 'col', style: { flex: 1, minWidth: '280px' } }, team,
      h('b', {}, 'Choisis ton lutin (prêt à jouer) :'), h('div', { class: 'row', style: { gap: '6px' } }, ...PRESETS.map((p, i) => h('button', { class: 'secondary', style: { padding: '2px', borderRadius: '50%', minWidth: '58px' }, 'aria-label': 'Lutin ' + (i + 1) + ' (' + SPECIES[AVATAR_OPTIONS.species[p.species]].label + ')', onclick: () => { av = { ...p }; rebuild(); drawOpts(); drawSpecies(); } }, lookPortrait(p, 54))), h('button', { class: 'violet small', onclick: () => { av = randomAvatar(); rebuild(); drawOpts(); drawSpecies(); } }, '🎲 Aléatoire')),
      h('b', {}, 'Espèce :'), speciesRow,
      h('b', {}, 'Ton compagnon :'), compRow)),
    custom,
    h('div', { class: 'row', style: { justifyContent: 'flex-end', marginTop: '1rem' } }, h('button', { class: 'gold', style: { fontSize: '1.2rem' }, onclick: () => {
      const name = team.value.trim() || 'Brigade ' + (1 + Math.floor(Math.random() * 99));
      if (renderer) { cancelAnimationFrame(raf); renderer.dispose(); }
      scr.remove();
      const inst = buildInstance(manifest, cfg, name);
      const state = newState({ cfg, instanceMeta: inst, avatar: av, companion: { kind: comp, accessory: null }, team: name });
      save(manifest.id, state); launch(state);
    } }, 'C’est parti ! ▸')));
  drawOpts(); drawComp(); drawSpecies(); rebuild();
  scr.append(card); document.body.append(scr);
  setTimeout(() => team.focus(), 50);
}

function launch(state, force2d = false) {
  launched = true;
  if (prefs.sound) audio.setEnabled(true);
  const instance = buildInstance(manifest, state.config, state.team);
  if (instance.configId !== state.configId) toast('Le scénario a été mis à jour depuis la création de cette partie : la progression est conservée.', 4500);
  const canvas = document.getElementById('game-canvas');
  const input = createInput(canvas, uiRoot);
  let game = null;
  const hooks = {};
  if (!force2d && webglAvailable()) {
    try {
      const quality = detectQuality(prefs.quality);
      game = createGame({ canvas, manifest, state, input, quality, prefs, hooks });
      game.start();
      addEventListener('resize', () => game.resize());
    } catch (e) { console.error(e); game = null; toast('La 3D n’a pas pu démarrer : passage au mode 2D de secours.', 5000); }
  }
  if (!game) { canvas.classList.add('hidden'); document.body.style.background = 'radial-gradient(ellipse at top, #40335C, #243653 70%)'; }
  const app = createApp({ manifest, instance, state, game, input, prefs, uiRoot });
  hooks.onNearest = app.onNearest; hooks.onInteract = app.onInteract; hooks.onTick = app.onTick; hooks.sound = app.sound;
  hooks.onRideEnd = () => {};
  hooks.onContextLost = () => { save(manifest.id, state); openModal(h('div', {}, h('p', {}, 'L’affichage 3D a été interrompu par l’appareil (perte du contexte WebGL). Ta partie est sauvegardée.'), h('div', { class: 'row' }, h('button', { onclick: () => location.reload() }, 'Recharger et reprendre'), h('button', { class: 'secondary', onclick: () => { location.reload(); } }, 'Fermer'))), { title: 'Oups !', closable: false }); };
  hooks.onContextRestored = () => toast('Affichage restauré.');
  addEventListener('beforeunload', () => save(manifest.id, state));
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(manifest.id, state); });
  window.__sakura = { app, game, state, instance };
  app.start();
}

let launched = false;
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !launched) closeTopModal(); });
titleScreen();
