// Orchestrateur de partie : état, progression, missions, dialogues, HUD, carte, journal, inventaire,
// tutoriel, chronomètre, finale. Fonctionne en 3D ou en mode 2D de secours (game = null).
import { h, openModal, toast, anyModal, closeTopModal, frac } from '../ui/dom.js';
import { portrait } from '../ui/portraits.js';
import { openPuzzle } from '../puzzles/shell.js';
import { ELF_LINES, workerLook } from '../world/interiors.js';
import { MECHANICS } from '../puzzles/index.js';
import { save as saveGame, clear as clearSave, savePrefs } from '../storage/save.js';
import { audio } from '../audio/audio.js';
import { openReport } from '../ui/report.js';
import { openTeacher } from '../teacher/teacher.js';
import { validate } from '../math/validators.js';
import { Q } from '../math/rational.js';
import { mathInput } from '../ui/mathinput.js';
import { viewer3d } from '../puzzles/solids.js';
import * as THREE from 'three';

const ICONS = { 'gear-gold': '⚙️', wrench: '🔧', 'generator-kit': '🧰' };
const ITEM_NAMES = { 'gear-gold': 'Engrenage doré', wrench: 'Clé mécanique', 'generator-kit': 'Kit du générateur (clé + engrenage)' };
const ACCESSORIES = [{ id: 'bonnet', name: 'Petit bonnet', need: 2 }, { id: 'noeud', name: 'Nœud rose', need: 4 }, { id: 'couronne', name: 'Couronne dorée', need: 6 }, { id: 'etoile', name: 'Étoile filante', need: 8 }];

export function createApp({ manifest, instance, state, game, input, prefs, uiRoot, onQuit }) {
  const app = { manifest, instance, state, game, prefs };
  const cfg = state.config;
  let persistTimer = null, typing = false;
  const mandatory = instance.missions.filter(m => m.mandatory);

  // ------------------------------------------------------------ état & utilitaires
  app.persist = () => { clearTimeout(persistTimer); persistTimer = setTimeout(() => saveGame(manifest.id, state), 250); };
  app.log = (type, data) => { state.log.push({ t: Math.round(state.elapsed), type, ...data }); if (state.log.length > 2000) state.log.splice(0, 500); };
  app.sound = (n) => audio.play(n);
  app.companionName = () => manifest.companions[state.companion.kind].name;
  app.missionDef = (id) => manifest.missions.find(m => m.id === id);
  app.hasDoc = (id) => state.inventory.documents.includes(id);
  app.setTyping = (v) => { typing = v; input.blocked = v; game?.setPaused(v || anyModal()); };
  const ms = (id) => (state.missions[id] ||= { status: 'new', puzzles: {}, talked: false });
  app.puzzleState = (p) => { const m = ms(p.mission); return (m.puzzles[p.id] ||= { status: 'new', attempts: 0, wrong: 0, wrongStreak: 0, hints: 0, data: {} }); };

  // ------------------------------------------------------------ HUD
  const hud = h('div', { id: 'hud' });
  const crystalsBox = h('div', { class: 'row', style: { gap: '4px' } });
  const timerEl = h('span', { id: 'timer' });
  const teamEl = h('span', {}, state.team);
  const minimap = h('canvas', { id: 'minimap', width: 150, height: 150, 'aria-label': 'Mini-carte', onclick: () => openMap() });
  const promptBox = h('div', { id: 'prompt', class: 'hidden' });
  const roomTitle = h('b', {});
  const roomBar = h('div', { class: 'hud-box hidden', style: { position: 'fixed', left: '50%', top: '8px', transform: 'translateX(-50%)', zIndex: 15 } }, '🏠 ', roomTitle,
    h('button', { class: 'small secondary', onclick: () => { const m = app._room; if (m) openRoomList(m); } }, '📋 Objets'),
    h('button', { class: 'small red', onclick: () => leaveRoom() }, '🚪 Sortir'));
  const tutoBox = h('div', { class: 'panel hidden', style: { position: 'fixed', left: '8px', top: '112px', maxWidth: '270px', fontSize: '.9rem', padding: '.6rem .8rem', opacity: .95 } });
  const bubble = h('div', { class: 'panel hidden', style: { position: 'fixed', left: '50%', bottom: '120px', transform: 'translateX(-50%)', padding: '.5rem .9rem', fontFamily: 'Concert One', zIndex: 30 } });
  hud.append(
    h('div', { id: 'hud-top' },
      h('div', { class: 'col', style: { gap: '6px' } }, h('div', { class: 'hud-box' }, '🎄', teamEl, crystalsBox), h('div', { class: 'hud-box', style: { alignSelf: 'flex-start' } }, '⏱', timerEl)),
      minimap),
    h('div', { id: 'hud-buttons' },
      ...[['🗺', 'Carte', () => openMap()], ['📖', 'Journal', () => openJournal()], ['🎒', 'Sac', () => openInventory()], ['💡', 'Aide', () => openHelp()], ['😊', 'Gestes', () => openEmotes()], ['⚙', 'Options', () => openPause()]].map(([i, l, f]) => h('button', { onclick: f, 'aria-label': l, title: l }, i, h('span', {}, l)))),
    promptBox, tutoBox, bubble, roomBar);
  // commandes tactiles
  if (input.isTouch && game) {
    const joy = h('div', { id: 'joystick', 'aria-label': 'Joystick de déplacement' }, h('div', { class: 'knob' }));
    const runBtn = h('button', { 'aria-label': 'Courir', onclick: () => { input.runToggle = !input.runToggle; runBtn.style.background = input.runToggle ? '#F6D77B' : ''; } }, '🏃');
    hud.append(joy, h('div', { id: 'touch-buttons' }, runBtn, h('button', { 'aria-label': 'Sauter', onclick: () => { input.jump = true; } }, '⤒'), h('button', { 'aria-label': 'Interagir', onclick: () => input.emit('interact') }, '✋')));
    input.attachJoystick(joy);
  }
  uiRoot.append(hud);
  if (!game) minimap.classList.add('hidden');

  const refreshCrystals = () => {
    crystalsBox.innerHTML = '';
    mandatory.forEach(m => { const d = app.missionDef(m.id); const got = state.inventory.crystals.includes(m.id); crystalsBox.append(h('span', { class: 'crystal-slot' + (got ? ' got' : ''), title: d.crystal.name + (got ? ' (obtenu)' : ''), 'aria-label': d.crystal.name + (got ? ' obtenu' : ' manquant'), style: { background: got ? d.crystal.color : null } })); });
  };
  const progressFrac = () => mandatory.length ? state.inventory.crystals.filter(c => mandatory.find(m => m.id === c)).length / mandatory.length : 1;
  const applyWorld = () => {
    if (!game) return;
    for (const m of instance.missions) { const s = ms(m.id).status; game.setBuildingState(m.id, s); }
    for (const d of manifest.missions) if (!instance.missions.find(m => m.id === d.id)) game.setBuildingState(d.id, 'done');
    const done = (id) => ms(id).status === 'done' || !instance.missions.find(m => m.id === id);
    game.setGarlands(done('N2')); game.setGifts(ms('G2').status === 'done');
    game.setWheel(cfg.attractions.enabled && cfg.attractions.wheel && done('N1'));
    game.setTrain(cfg.attractions.enabled && cfg.attractions.train);
    game.setSkaters(cfg.attractions.enabled);
    if (done('N1') && !app._gears) { game.setGears(true); app._gears = true; }
    game.setSleighDeco(ms('G3').status === 'done');
    game.setStar(state.final.done);
    game.setProgress(state.final.done ? 1 : progressFrac());
    Object.keys(state.autos).forEach(k => game.setInteractableHidden('auto-' + k, true));
    for (const s of manifest.map.secrets) game.setInteractableHidden('secret-' + s.id, false);
    if (!(cfg.attractions.enabled && cfg.attractions.train)) game.world.interactables.filter(i => i.kind === 'trainstop').forEach(i => game.setInteractableHidden(i.id, true));
    if (!(cfg.attractions.enabled && cfg.attractions.wheel)) game.setInteractableHidden('wheel', true);
    if (state.companion.accessory) game.setCompanionAccessory(state.companion.accessory);
  };
  refreshCrystals(); applyWorld();
  setTimeout(() => drawMap(minimap, false, { x: state.position.x, z: state.position.z, ry: state.position.ry }), 50);

  // ------------------------------------------------------------ dialogues
  let dlg = null;
  function say(lines, done, choices) {
    const queue = lines.slice();
    if (dlg) dlg.remove();
    dlg = h('div', { id: 'dialogue', role: 'dialog', 'aria-live': 'polite' });
    document.body.append(dlg);
    app.setTyping(true);
    const next = () => {
      if (!queue.length) { if (choices) { showChoices(); return; } close(); done && done(); return; }
      const [who, text] = queue.shift();
      const def = typeof who === 'object' ? who : (manifest.characters[who] || { name: manifest.companions[who]?.name || who });
      dlg.innerHTML = '';
      dlg.append(h('div', { class: 'portrait' }, typeof who === 'object' ? (who.look ? portrait('x', who) : h('span', { style: { fontSize: '3rem' } }, '🧝')) : portrait(who, def)), h('div', { class: 'bubble' }, h('div', { class: 'name' }, def.name), h('div', { class: 'text' }, text), h('div', { class: 'row', style: { justifyContent: 'flex-end' } }, h('button', { class: 'small', onclick: next, autofocus: true }, queue.length || choices ? 'Suite ▸' : 'OK'))));
      dlg.querySelector('button').focus();
    };
    const showChoices = () => { const b = dlg.querySelector('.bubble .row'); b.innerHTML = ''; choices.forEach(c => b.append(h('button', { class: 'small secondary', onclick: () => { close(); c.then && c.then(); } }, c.label))); const c0 = choices; choices = null; };
    const close = () => { dlg?.remove(); dlg = null; app.setTyping(false); };
    dlg.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); dlg.querySelector('.bubble button')?.click(); } });
    next();
  }
  app.say = say;
  const sayOnce = (key, lines, done) => { if (state.dialoguesSeen[key]) { done && done(); return false; } state.dialoguesSeen[key] = true; app.persist(); say(lines, done); return true; };
  let bubbleT = null;
  const companionSay = (text) => { bubble.textContent = `${app.companionName()} : ${text}`; bubble.classList.remove('hidden'); clearTimeout(bubbleT); bubbleT = setTimeout(() => bubble.classList.add('hidden'), 4200); };

  // ------------------------------------------------------------ interactions
  app.onNearest = (it) => {
    promptBox.innerHTML = '';
    if (!it) { promptBox.classList.add('hidden'); return; }
    let label = it.label;
    if (it.kind === 'hangar') label = hangarOpen() ? 'Ouvrir le hangar du traîneau' : 'Hangar verrouillé';
    promptBox.append(h('button', { onclick: () => app.onInteract(it) }, (input.isTouch ? '✋ ' : '[E] ') + label));
    promptBox.classList.remove('hidden');
  };
  app.onInteract = (it) => {
    if (dlg || anyModal()) return;
    tutoMark('interact');
    if (it.kind === 'door') { if (!tutorialGate()) return; enterMission(it.mission); }
    else if (it.kind === 'npc') talkTo(it.npc, it.mission);
    else if (it.kind === 'auto') automatism(it);
    else if (it.kind === 'secret') secret(it.secret);
    else if (it.kind === 'hangar') hangar();
    else if (it.kind === 'trainstop') trainStop(it.stop);
    else if (it.kind === 'wheel') wheel();
    else if (it.kind === 'iobj') { const m = instance.missions.find(x => x.id === it.mission); if (m) useObject(m, it.obj); }
    else if (it.kind === 'exit') leaveRoom();
    else if (it.kind === 'elf') { const m = instance.missions.find(x => x.id === it.mission); const L = ELF_LINES[it.mission]; const done = ms(it.mission).status === 'done'; const arr = done ? L.fixed : L.broken; app._elfI = ((app._elfI || 0) + 1) % arr.length; say([[elfSpeaker(m), arr[app._elfI]]]); }
  };
  const tutorialGate = () => { if (!state.tutorial.done && !state.tutorial.steps.talk) { toast('Va d’abord voir Cannelle sur la place de l’Étoile (ou passe le tutoriel).'); return false; } return true; };

  function talkTo(npc, missionId) {
    const lines = manifest.dialogues.npc[npc];
    if (npc === 'cannelle') {
      if (!state.tutorial.done) { tutoMark('talk'); sayOnce('tuto-cannelle', manifest.dialogues.tutorial, () => { if (game) { const b = game.world.interactables.find(i => i.id === 'auto-0'); companionSay('Une clochette brille près de la fontaine !'); } refreshTuto(); }) || say([['cannelle', 'Ramasse la clochette près de la fontaine, puis ouvre ta carte (M) !']]); return; }
      if (hangarOpen() && !state.final.done) { say([['cannelle', lines.done]]); return; }
      say([['cannelle', state.dialoguesSeen['cannelle-first'] ? lines.help : lines.first]], null, [{ label: '😄 ' + lines.joke[0], then: () => say([['cannelle', lines.joke[1]]]) }, { label: 'Merci, j’y vais !' }]);
      state.dialoguesSeen['cannelle-first'] = true; return;
    }
    const m = missionId && instance.missions.find(x => x.id === missionId);
    if (!m) { say([[npc, 'Ma mission n’est pas au programme aujourd’hui. Profite de la fête !']]); return; }
    const st = ms(missionId);
    if (st.status === 'done') { say([[npc, lines.done]], null, [{ label: '😄 ' + lines.joke[0], then: () => say([[npc, lines.joke[1]]]) }, { label: 'À plus tard !' }]); return; }
    if (!st.talked) { st.talked = true; app.persist(); say([[npc, lines.first], [npc, 'Entre dans le bâtiment quand tu veux : tout est à l’intérieur.']], null, [{ label: 'J’y vais !', then: () => enterMission(missionId) }, { label: '😄 ' + lines.joke[0], then: () => say([[npc, lines.joke[1]]]) }]); return; }
    say([[npc, lines.help]], null, [{ label: 'Entrer', then: () => enterMission(missionId) }, { label: 'Plus tard' }]);
  }

  // ------------------------------------------------------------ missions (intérieurs)
  const OBJ_ICON = { puzzle: '🧩', doc: '📜', flavor: '✨' };
  // État d'un objet de salle : 'done' | 'locked' | 'normal'
  function objInfo(m, o) {
    const id = m.id;
    const p = o.puzzle ? m.puzzles.find(x => x.id === o.puzzle) : null;
    if (o.puzzle && !p) return null; // énigme non générée (sous-compétence désactivée)
    const ps = p ? app.puzzleState(p) : null;
    let locked = false, lockMsg = '';
    if (p?.data?.requires && ps.status !== 'done' && !state.inventory.items.includes('generator-kit')) { locked = true; lockMsg = 'Verrouillé : il faut ' + p.data.requires.map(r => ITEM_NAMES[r]).join(' et ') + '.'; }
    const docKey = `${id}:${o.id}`;
    const done = p ? ps.status === 'done' : o.doc ? app.hasDoc(docKey) : false;
    const canCombine = locked && p.data.requires.every(r => state.inventory.items.includes(r));
    return { p, ps, locked, lockMsg, docKey, done, canCombine, kind: o.puzzle ? 'puzzle' : o.doc ? 'doc' : 'flavor', state: done ? 'done' : locked && !canCombine ? 'locked' : 'normal' };
  }
  // Utiliser un objet (identique en 3D et dans la vue liste)
  function useObject(m, o, after) {
    const inf = objInfo(m, o); if (!inf) return;
    if (inf.kind === 'puzzle') {
      if (inf.locked) { if (inf.canCombine) { combineKit(); } else { toast(inf.lockMsg); return; } }
      openPuzzle(inf.p, app, { onSolved: () => onPuzzleSolved(m, inf.p), onClose: () => { after && after(); refreshRoom3D(m); } });
    } else if (inf.kind === 'doc') { collectDoc(inf.docKey); after && after(); refreshRoom3D(m); }
    else { const def = app.missionDef(m.id); say([[{ name: 'Lutin de ' + def.building, look: null }, o.flavor]]); }
  }
  function refreshRoom3D(m) { if (game?.currentRoom()?.id === m.id) game.refreshInterior((o) => objInfo(m, o)?.state || 'normal'); }

  function enterMission(id) {
    const m = instance.missions.find(x => x.id === id);
    if (!m) { toast('Ce bâtiment n’a pas de mission aujourd’hui.'); return; }
    const st = ms(id);
    if (st.status === 'new') { st.status = 'progress'; game?.setBuildingState(id, 'progress'); app.log('mission-start', { mission: id }); app.persist(); }
    app.sound('door');
    if (game) enterRoom3D(m); else openRoomList(m);
  }
  const ELF_LINES_CACHE = {};
  function enterRoom3D(m) {
    const def = app.missionDef(m.id); const st = ms(m.id);
    const idx = manifest.missions.findIndex(x => x.id === m.id);
    game.enterInterior(def, idx, st.status === 'done');
    refreshRoom3D(m);
    roomBar.classList.remove('hidden'); roomTitle.textContent = def.building;
    app._room = m;
    const lines = ELF_LINES[m.id] || { broken: ['…'], fixed: ['…'] };
    const k = 'room-' + m.id + (st.status === 'done' ? '-fixed' : '-broken');
    if (!state.dialoguesSeen[k]) { state.dialoguesSeen[k] = true; app.persist(); setTimeout(() => say([[elfSpeaker(m), (st.status === 'done' ? lines.fixed : lines.broken)[0]]]), 350); }
  }
  function elfSpeaker(m) { const def = app.missionDef(m.id); const done = ms(m.id).status === 'done'; return { name: (done ? 'Lutin au travail' : 'Lutin affolé') + ' · ' + def.building, look: workerLook(manifest.missions.findIndex(x => x.id === m.id), done ? 'fixed' : 'broken') }; }
  function leaveRoom() { if (!game?.currentRoom()) return; game.exitInterior(); roomBar.classList.add('hidden'); app._room = null; app.sound('door'); }
  app.leaveRoom = leaveRoom;
  function openRoomList(m) {
    const id = m.id; const def = app.missionDef(id); const st = ms(id);
    const room = h('div', { class: 'room', style: { background: `linear-gradient(160deg, ${def.interior.bg}, #FFFBF3)` } });
    const status = h('p', {});
    const draw = () => {
      room.innerHTML = '';
      def.interior.objects.forEach(o => {
        const inf = objInfo(m, o); if (!inf) return;
        const b = h('button', { class: 'obj' + (inf.done ? ' done' : '') + (inf.state === 'locked' ? ' locked' : ''), 'aria-label': o.label + (inf.done ? ' (terminé)' : '') + (inf.state === 'locked' ? ' (verrouillé)' : '') },
          h('span', { class: 'ico' }, inf.done ? '✅' : inf.state === 'locked' ? '🔒' : OBJ_ICON[inf.kind]), h('span', {}, o.label), inf.p ? h('span', { class: 'muted', style: { fontFamily: 'Open Sans' } }, inf.canCombine ? 'Utiliser ⚙️ + 🔧' : inf.p.bonus ? 'facultatif' : 'obligatoire') : '');
        b.addEventListener('click', () => useObject(m, o, () => { draw(); updateStatus(); }));
        room.append(b);
      });
    };
    const updateStatus = () => { const mand = m.puzzles.filter(p => !p.bonus); const n = mand.filter(p => app.puzzleState(p).status === 'done').length; status.textContent = `Énigmes obligatoires réussies : ${n} / ${mand.length}` + (st.status === 'done' ? ' — mission accomplie ✨' : ''); };
    draw(); updateStatus();
    const modal = openModal(h('div', {}, h('p', { class: 'muted' }, def.chapter + ' · Responsable : ' + manifest.characters[def.npc].name + (def.calculator === false ? ' · 🚫 calculatrice interdite' : '')), status, room, h('p', { class: 'muted' }, 'Fouille les objets : certains contiennent des documents utiles. Tu peux sortir et revenir : ta progression est conservée.')), { title: '🏠 ' + def.building, cls: 'parchment', wide: true, onClose: () => app.setTyping(false) });
    app.setTyping(true);
    app._roomModal = modal;
  }
  function combineKit() {
    state.inventory.items = state.inventory.items.filter(i => i !== 'gear-gold' && i !== 'wrench');
    if (!state.inventory.items.includes('generator-kit')) state.inventory.items.push('generator-kit');
    toast('Tu combines la clé et l’engrenage : le générateur est accessible ! 🧰'); app.persist();
  }
  function collectDoc(key) {
    const doc = manifest.documents[key]; if (!doc) return;
    if (!app.hasDoc(key)) { state.inventory.documents.push(key); app.log('doc', { doc: key }); app.persist(); }
    openModal(h('div', { class: 'journal-doc' }, h('p', { style: { whiteSpace: 'pre-wrap', fontSize: '1.1rem' } }, docText(key))), { title: '📜 ' + doc.title + ' (ajouté au journal)', cls: 'parchment' });
  }
  function docText(key) {
    const doc = manifest.documents[key];
    let t = doc.text;
    if (t.includes('{code}')) { const p = instance.missions.find(m => m.id === 'N1')?.puzzles.find(x => x.id === 'N1-2'); t = p ? 'Règle du cadenas : ' + p.data.codeRule : ''; }
    if (t.includes('{orders}')) { const p = instance.missions.find(m => m.id === 'D1')?.puzzles[0]; t = p ? p.data.items.map(i => `Commande : ${i.n} biscuits étoilés`).join('\n') : ''; }
    return t;
  }

  function onPuzzleSolved(m, p) {
    if (p.reward?.item && !state.inventory.items.includes(p.reward.item) && !state.inventory.items.includes('generator-kit')) { state.inventory.items.push(p.reward.item); toast(`Nouvel objet : ${ICONS[p.reward.item]} ${ITEM_NAMES[p.reward.item]}`); }
    if (p.reward?.secret && !state.secrets.includes(p.reward.secret)) { state.secrets.push(p.reward.secret); toast('Un passage s’ouvre vers le laboratoire secret ! (voir la carte)'); }
    const st = ms(m.id);
    const mandDone = m.puzzles.filter(x => !x.bonus).every(x => app.puzzleState(x).status === 'done');
    if (mandDone && st.status !== 'done') completeMission(m);
    app.persist();
  }
  function completeMission(m) {
    const def = app.missionDef(m.id); const st = ms(m.id);
    st.status = 'done'; app.log('mission-done', { mission: m.id });
    if (m.mandatory || def.id === 'G3') { if (!state.inventory.crystals.includes(m.id)) state.inventory.crystals.push(m.id); }
    if (def.clue && !state.clues.includes(def.clue.id)) state.clues.push(def.clue.id);
    refreshCrystals(); applyWorld(); app.persist();
    app.sound('crystal'); game?.celebrate(); unlockAccessories();
    game?.setInteriorRestored(m.id, true); refreshRoom3D(m);
    setTimeout(() => {
      app._roomModal?.close();
      const lines = [[def.npc, def.success + (game?.currentRoom() ? ' Regarde : la lumière revient et tout le monde se remet au travail !' : '')], [def.npc, `Voici le ${def.crystal.name} !`]];
      if (def.clue) lines.push([def.npc, def.clue.text], [state.companion.kind, `Je note « ${def.clue.title} » dans le journal. Ça devient louche…`]);
      say(lines, () => { if (hangarOpen()) { companionSay('Tous les cristaux obligatoires sont là ! Direction le hangar du traîneau !'); say([['cannelle', manifest.dialogues.npc.cannelle.done]]); } });
    }, 900);
  }
  function unlockAccessories() {
    const n = Object.values(state.autos).filter(a => a.ok).length + state.inventory.crystals.length + state.secrets.length;
    ACCESSORIES.forEach(a => { if (n >= a.need && !state.inventory.accessories.includes(a.id)) { state.inventory.accessories.push(a.id); toast(`Accessoire débloqué pour ${app.companionName()} : ${a.name} (voir le sac)`); } });
  }

  // ------------------------------------------------------------ automatismes cachés (10–20 s)
  function automatism(it) {
    const idx = it.index ?? 0;
    const q = instance.automatismes[idx % instance.automatismes.length];
    app.sound('bell');
    const fb = h('div', { class: 'feedback' });
    let ans = null; const inp = q.choices ? null : mathInput({ mode: q.kind === 'fraction' ? 'fraction' : 'number', onEnter: () => go() });
    const choices = q.choices ? h('div', { class: 'row' }, ...q.choices.map(c => { const b = h('button', { class: 'choice', onclick: () => { ans = c; choices.querySelectorAll('button').forEach(x => x.classList.toggle('sel', x === b)); } }, c); return b; })) : null;
    const start = Date.now();
    const go = () => {
      const v = q.choices ? ans : inp.value;
      let ok = false;
      if (q.choices) ok = v === q.a; else if (q.kind === 'fraction') ok = q.exact ? (v.replace(/\s/g, '') === q.a) : validate('fraction', v, { expected: q.a }).ok; else ok = validate('number', v, { expected: Q.parse(q.a.replace(',', '.')).toString() }).ok;
      state.autos[idx] = { ok, theme: q.theme, s: Math.round((Date.now() - start) / 1000) };
      tutoMark('auto'); app.log('auto', { theme: q.theme, ok });
      if (ok) { fb.className = 'feedback ok'; fb.textContent = 'Bravo ! ' + (q.unit ? q.a + ' ' + q.unit : ''); app.sound('ok'); }
      else { fb.className = 'feedback ko'; fb.textContent = `La réponse était ${q.a}${q.unit ? ' ' + q.unit : ''}. Ce n’est pas grave : c’est un défi bonus !`; }
      game?.setInteractableHidden(it.id, true); unlockAccessories(); app.persist(); refreshTuto();
      setTimeout(() => modal.close(), ok ? 1200 : 3200);
    };
    const modal = openModal(h('div', {}, h('p', { class: 'tag' }, '⚡ Défi éclair — ' + q.theme), h('p', { style: { fontSize: '1.4rem' } }, q.q), choices || inp.el, h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { onclick: go }, 'Valider')), fb, h('p', { class: 'muted' }, 'Récompense cosmétique uniquement.')), { title: it.label, onClose: () => app.setTyping(false) });
    app.setTyping(true);
  }

  // ------------------------------------------------------------ zones secrètes
  function secret(id) {
    const s = manifest.map.secrets.find(x => x.id === id);
    if (id === 'secret-lab' && !state.secrets.includes('secret-lab')) { say([[state.companion.kind, 'La porte est scellée par un cadenas de carrés parfaits… Il doit y avoir un coffre au laboratoire de Pistache !']]); return; }
    if (!state.secrets.includes(id)) { state.secrets.push(id); toast('Zone secrète découverte : ' + s.name); unlockAccessories(); app.persist(); }
    const content = {
      grotte: () => say([[state.companion.kind, 'Des cristaux violets partout… et des petites empreintes ! Quelqu’un vit ici.'], [state.companion.kind, 'Il y a des défis éclair cachés dans les coffres du village : essaie les clochettes !']]),
      sentier: () => { say([[state.companion.kind, 'Ce sentier enchanté est un raccourci ! Il mène directement à la place de l’Étoile.']], () => game?.teleport(0, 10)); },
      'secret-lab': () => say([['pistache', 'Mon labo secret ! Regarde ce schéma : l’amplificateur réagit à toute énergie d’étoile… même minuscule.'], ['pistache', 'Si quelqu’un d’autre a versé de l’énergie dedans… boum. Ce n’est pas forcément moi !']]),
      bonshommes: () => say([[state.companion.kind, 'Les bonshommes de neige racontent des blagues :'], ['givrou', '« Pourquoi les bonshommes de neige adorent les maths ? Parce qu’ils ont toujours la tête froide pour calculer ! »']]),
    };
    content[id]?.();
  }

  // ------------------------------------------------------------ attractions
  function trainStop(stop) {
    if (!(cfg.attractions.enabled && cfg.attractions.train)) return;
    const names = ['Est', 'Sud', 'Ouest', 'Nord'];
    const modal = openModal(h('div', { class: 'col' }, h('p', {}, 'Tchou-tchou ! Où veux-tu descendre ?'), ...names.map((n, i) => i === stop ? null : h('button', { class: 'secondary', onclick: () => { modal.close(); game.startTrainRide(stop, i); } }, 'Gare ' + n))), { title: '🚂 Petit train', onClose: () => app.setTyping(false) });
    app.setTyping(true);
  }
  function wheel() {
    if (!game.world.attractions.wheel.running) { say([[state.companion.kind, 'La grande roue est arrêtée… Il lui faudrait l’énergie de la fabrique de jouets !']]); return; }
    toast('Vue panoramique ! (12 s)'); game.startWheelRide();
  }

  // ------------------------------------------------------------ hangar & finale
  const hangarOpen = () => mandatory.every(m => state.inventory.crystals.includes(m.id));
  function hangar() {
    if (!hangarOpen()) { const miss = mandatory.filter(m => !state.inventory.crystals.includes(m.id)).map(m => app.missionDef(m.id).building); say([[state.companion.kind, `Le hangar est fermé. Il manque encore ${miss.length} cristal(aux) : ${miss.join(', ')}.`]]); return; }
    if (state.final.done) { say([['perenoel', 'Le traîneau est prêt pour l’an prochain. Merci, apprenti !']], () => openReport(app)); return; }
    say(manifest.dialogues.final, () => openFinal());
  }
  function openFinal() {
    const F = instance.final; const root = h('div');
    const step = state.final.step || 0;
    const render = () => {
      root.innerHTML = '';
      const s = state.final.step || 0;
      root.append(h('div', { class: 'row' }, ...['Indices', 'Chronologie', 'Coupable', 'Cristaux', 'Traîneau'].map((l, i) => h('span', { class: 'tag', style: { background: i === s ? '#F6D77B' : i < s ? '#cdeccf' : null } }, `${i + 1}. ${l}`))));
      const fb = h('div', { class: 'feedback' });
      if (s === 0) {
        const clues = manifest.missions.filter(d => d.clue && state.clues.includes(d.clue.id)).map(d => d.clue);
        root.append(h('h3', {}, 'Les indices réunis'), ...clues.map(c => h('div', { class: 'journal-doc' }, h('b', {}, c.title + ' : '), c.text)), h('button', { class: 'gold', onclick: () => { state.final.step = 1; app.persist(); render(); } }, 'Reconstituer les événements ▸'));
      } else if (s === 1) {
        const evs = F.events.length >= 2 ? F.events : manifest.finale.events;
        const order = []; const pool = h('div', { class: 'cards' }); const seqZ = h('div', { class: 'col puzzle-zone', style: { minHeight: '90px' } });
        const redraw = () => { seqZ.innerHTML = ''; order.forEach((e, i) => seqZ.append(h('button', { class: 'card sel', onclick: () => { order.splice(i, 1); redraw(); } }, `${i + 1}. ${e.text}`))); if (!order.length) seqZ.append(h('span', { class: 'muted' }, 'Touche les événements dans l’ordre chronologique.')); pool.innerHTML = ''; evs.filter(e => !order.includes(e)).forEach(e => pool.append(h('button', { class: 'card', onclick: () => { order.push(e); redraw(); } }, e.text))); };
        redraw();
        const go = () => {
          const pos = Object.fromEntries(order.map((e, i) => [e.id, i]));
          const ok = order.length === evs.length && manifest.finale.constraints.every(([a, b]) => !(a in pos) || !(b in pos) || pos[a] < pos[b]);
          fb.className = 'feedback ' + (ok ? 'ok' : 'ko'); fb.textContent = ok ? 'Tout s’explique !' : 'Cet enchaînement n’est pas cohérent avec les indices. Que s’est-il passé juste avant l’explosion ?';
          app.log('final-chrono', { ok }); if (ok) { state.final.step = 2; app.persist(); setTimeout(render, 800); }
        };
        root.append(h('h3', {}, 'Dans quel ordre les événements se sont-ils produits ?'), pool, seqZ, h('button', { onclick: go }, 'Valider'), fb, h('p', { class: 'muted' }, 'Plusieurs ordres cohérents peuvent être acceptés.'));
      } else if (s === 2) {
        let c = null; const bar = h('div', { class: 'col' }, ...manifest.finale.culprits.map(x => { const b = h('button', { class: 'choice', style: { textAlign: 'left' }, onclick: () => { c = x.id; bar.querySelectorAll('button').forEach(y => y.classList.toggle('sel', y === b)); } }, x.text); return b; }));
        root.append(h('h3', {}, 'Alors… qui a provoqué l’explosion ?'), bar, h('button', { onclick: () => { const ok = c === manifest.finale.culprit; fb.className = 'feedback ' + (ok ? 'ok' : 'ko'); fb.textContent = ok ? 'Exactement : personne n’était malveillant !' : 'Relis les indices : la petite empreinte violette, la note signée « É. »…'; if (ok) { state.final.step = 3; app.persist(); say(manifest.dialogues.reveal, render); } } }, 'Valider'), fb);
      } else if (s === 3) {
        const seq = []; const pool = h('div', { class: 'cards' }); const seqZ = h('div', { class: 'cards puzzle-zone', style: { minHeight: '70px' } });
        const runeEl = (r) => { const d = app.missionDef(r.mission); return h('span', { class: 'row', style: { gap: '.3rem' } }, h('span', { class: 'crystal-slot got', style: { background: d.crystal.color } }), r.value.includes('/') ? frac(...r.value.split('/')) : h('span', { class: 'math' }, r.value)); };
        const redraw = () => { seqZ.innerHTML = ''; seq.forEach((r, i) => { if (i) seqZ.append(h('span', { style: { alignSelf: 'center', fontSize: '1.4rem' } }, '<')); seqZ.append(h('button', { class: 'card sel', onclick: () => { seq.splice(i, 1); redraw(); } }, runeEl(r))); }); pool.innerHTML = ''; F.runes.filter(r => !seq.includes(r)).forEach(r => pool.append(h('button', { class: 'card', onclick: () => { seq.push(r); redraw(); } }, runeEl(r)))); };
        redraw();
        const go = () => { const ok = seq.length === F.runes.length && seq.every((r, i) => r.mission === F.solutionOrder[i]); fb.className = 'feedback ' + (ok ? 'ok' : 'ko'); fb.textContent = ok ? 'Les cristaux s’emboîtent dans l’étoile !' : 'L’étoile n’accepte les cristaux que dans l’ordre croissant de leurs nombres. Astuce : écris chaque nombre sous forme décimale.'; app.log('final-runes', { ok }); if (ok) { state.final.step = 4; app.persist(); app.sound('crystal'); setTimeout(render, 900); } };
        root.append(h('h3', {}, 'Chaque cristal porte un nombre. Place-les dans l’étoile du plus petit au plus grand.'), pool, seqZ, h('button', { onclick: go }, 'Placer les cristaux'), fb);
      } else {
        root.append(h('h3', {}, 'L’étoile est réparée !'), h('p', {}, 'Il ne reste plus qu’à activer le mécanisme du traîneau.'), h('button', { class: 'gold', onclick: () => { modal.close(); finale(); } }, '🛷 Activer le traîneau'));
      }
    };
    render();
    const modal = openModal(root, { title: '⭐ L’étoile magique', cls: 'parchment', wide: true, onClose: () => app.setTyping(false) });
    app.setTyping(true);
  }
  function finale() {
    state.final.done = true; app.log('final-done', {}); app.persist(); app.sound('fanfare');
    applyWorld();
    const after = () => { cinema?.remove(); say([['perenoel', 'Ho ho ho ! Le village brille, le traîneau vole, et Étincelle fait partie de la fête !'], [state.companion.kind, 'On a réussi ! Et regarde : tous les compagnons sont venus avec leurs accessoires !']], () => openReport(app)); };
    let cinema = null;
    if (game) {
      cinema = h('div', { class: 'cinema' }, h('div', { class: 'bar', style: { top: 0 } }), h('div', { class: 'bar', style: { bottom: 0 } }), h('button', { class: 'skip gold', onclick: () => game.skipCinema() }, 'Passer ⏭'));
      document.body.append(cinema); hud.classList.add('hidden');
      game.playFinale(() => { hud.classList.remove('hidden'); after(); });
    } else after();
  }

  // ------------------------------------------------------------ carte, journal, inventaire, aide, gestes, options
  const statusColor = (id) => { const s = ms(id).status; return s === 'done' ? '#6CC28A' : s === 'progress' ? '#F6D77B' : '#c9c3cf'; };
  function drawMap(c, big, pos) {
    const g = c.getContext('2d'); const W = c.width; const k = W / 84; const X = (x) => W / 2 + x * k, Y = (z) => W / 2 + z * k;
    g.clearRect(0, 0, W, W); g.fillStyle = '#EEF4FA'; g.beginPath(); g.arc(W / 2, W / 2, 40 * k, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#E2D6C1'; g.beginPath(); g.arc(X(0), Y(0), 10 * k, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#355D48'; g.beginPath(); g.arc(X(0), Y(0), 3 * k, 0, Math.PI * 2); g.fill();
    for (const d of manifest.missions) {
      const active = instance.missions.find(m => m.id === d.id);
      g.fillStyle = active ? statusColor(d.id) : '#e6e1ea'; g.strokeStyle = '#2b2433'; g.lineWidth = big ? 2 : 1;
      g.fillRect(X(d.x) - 4 * k, Y(d.z) - 3.5 * k, 8 * k, 7 * k); g.strokeRect(X(d.x) - 4 * k, Y(d.z) - 3.5 * k, 8 * k, 7 * k);
      g.fillStyle = '#2b2433'; g.font = `${big ? 15 : 9}px Concert One, sans-serif`; g.textAlign = 'center'; g.fillText(d.id, X(d.x), Y(d.z) + (big ? 5 : 3));
      if (big) { g.font = '13px Open Sans'; g.fillText(d.building, X(d.x), Y(d.z) + 6 * k); }
    }
    g.fillStyle = hangarOpen() ? '#F6D77B' : '#8a7a6a'; g.fillRect(X(0) - 6.5 * k, Y(-34) - 4 * k, 13 * k, 8 * k); g.fillStyle = '#fff'; g.font = `${big ? 14 : 8}px Concert One`; g.fillText(hangarOpen() ? 'Hangar' : '🔒', X(0), Y(-34) + 4);
    for (const s of manifest.map.secrets) if (state.secrets.includes(s.id)) { g.fillStyle = '#8059AB'; g.beginPath(); g.arc(X(s.x), Y(s.z), 2.2 * k, 0, Math.PI * 2); g.fill(); if (big) { g.fillStyle = '#40335C'; g.font = '12px Open Sans'; g.fillText(s.name, X(s.x), Y(s.z) - 3 * k); } }
    if (pos) { g.save(); g.translate(X(pos.x), Y(pos.z)); g.rotate(-pos.ry + Math.PI); g.fillStyle = '#A94043'; g.beginPath(); g.moveTo(0, -2.6 * k); g.lineTo(1.8 * k, 1.8 * k); g.lineTo(-1.8 * k, 1.8 * k); g.closePath(); g.fill(); g.restore(); }
  }
  let lastPos = { x: state.position.x, z: state.position.z, ry: state.position.ry };
  function openMap() {
    tutoMark('map');
    const c = h('canvas', { width: 620, height: 620, style: { width: 'min(620px, 100%)', height: 'auto', borderRadius: '16px' } }); drawMap(c, true, game ? lastPos : null);
    const legend = h('div', { class: 'row' }, h('span', { class: 'tag', style: { background: '#c9c3cf' } }, 'non commencée'), h('span', { class: 'tag', style: { background: '#F6D77B' } }, 'en cours'), h('span', { class: 'tag', style: { background: '#6CC28A' } }, 'terminée'), h('span', { class: 'tag', style: { background: '#e6e1ea' } }, 'désactivée'), h('span', { class: 'tag', style: { background: '#C5A3ED' } }, 'zone secrète découverte'), h('span', { class: 'tag' }, '▲ toi'));
    const modal = openModal(h('div', { class: 'col', style: { alignItems: 'center' } }, c, legend, game ? h('button', { class: 'gold', onclick: () => { if (game.currentRoom()) leaveRoom(); game.teleport(0, 10); modal.close(); toast('Retour à la place de l’Étoile'); } }, '✨ Retour rapide à la place de l’Étoile') : ''), { title: '🗺 Carte du village', onClose: () => app.setTyping(false) });
    app.setTyping(true);
    refreshTuto();
  }
  function openJournal() {
    tutoMark('journal');
    const quests = h('div', { class: 'col' }, ...instance.missions.map(m => { const d = app.missionDef(m.id); const s = ms(m.id).status; return h('div', { class: 'row' }, h('span', { class: 'crystal-slot' + (s === 'done' ? ' got' : ''), style: { background: s === 'done' ? d.crystal.color : null } }), h('b', {}, d.building), h('span', { class: 'muted' }, `${d.chapter} · ${m.mandatory ? 'obligatoire' : 'facultative'} · ${{ new: 'à découvrir', progress: 'en cours', done: 'terminée ✔' }[s]}`), game ? h('button', { class: 'small secondary', onclick: () => { modal.close(); game.lookAtBuilding(m.id); toast('La caméra se tourne vers ' + d.building); } }, 'Voir') : h('button', { class: 'small', onclick: () => { modal.close(); enterMission(m.id); } }, 'Entrer')); }));
    const goal = h('p', { class: 'hint-box' }, hangarOpen() ? (state.final.done ? 'Aventure terminée ! Consulte ton bilan.' : 'Objectif : rejoindre le hangar du traîneau au nord.') : `Objectif : retrouver les ${mandatory.length} cristaux obligatoires (${state.inventory.crystals.filter(c => mandatory.find(m => m.id === c)).length} obtenus).`);
    const docs = h('div', {}, ...(state.inventory.documents.length ? state.inventory.documents.map(k => h('div', { class: 'journal-doc' }, h('b', {}, manifest.documents[k]?.title), h('p', { style: { whiteSpace: 'pre-wrap', margin: '.2rem 0 0' } }, docText(k)))) : [h('p', { class: 'muted' }, 'Aucun document pour l’instant.')]));
    const clues = h('div', {}, ...(state.clues.length ? manifest.missions.filter(d => d.clue && state.clues.includes(d.clue.id)).map(d => h('div', { class: 'journal-doc' }, h('b', {}, '🔎 ' + d.clue.title), h('p', { style: { margin: '.2rem 0 0' } }, d.clue.text))) : [h('p', { class: 'muted' }, 'Aucun indice sur la catastrophe pour l’instant.')]));
    const modal = openModal(h('div', {}, goal, h('h3', {}, 'Quêtes'), quests, h('h3', {}, 'Indices de l’enquête'), clues, h('h3', {}, 'Documents'), docs, h('div', { class: 'row' }, h('button', { class: 'secondary', onclick: () => openReport(app) }, '📜 Voir mon bilan'))), { title: '📖 Grimoire des quêtes', cls: 'parchment', wide: true, onClose: () => app.setTyping(false) });
    app.setTyping(true);
    refreshTuto();
  }
  function openInventory() {
    const items = state.inventory.items.length ? state.inventory.items.map(i => h('div', { class: 'card col', style: { alignItems: 'center' } }, h('span', { style: { fontSize: '2rem' } }, ICONS[i]), ITEM_NAMES[i], h('button', { class: 'small secondary', onclick: () => inspect(i) }, 'Inspecter'))) : [h('p', { class: 'muted' }, 'Ton sac est vide.')];
    const canCombine = state.inventory.items.includes('gear-gold') && state.inventory.items.includes('wrench');
    const crystals = state.inventory.crystals.map(c => { const d = app.missionDef(c); return h('div', { class: 'card row' }, h('span', { class: 'crystal-slot got', style: { background: d.crystal.color } }), d.crystal.name); });
    const acc = h('div', { class: 'row' }, h('button', { class: 'small ' + (!state.companion.accessory ? 'gold' : 'secondary'), onclick: () => { state.companion.accessory = null; game?.setCompanionAccessory(null); app.persist(); modal.close(); openInventory(); } }, 'Aucun'), ...ACCESSORIES.map(a => { const has = state.inventory.accessories.includes(a.id); return h('button', { class: 'small ' + (state.companion.accessory === a.id ? 'gold' : 'secondary'), disabled: !has, title: has ? '' : `Débloqué après ${a.need} réussites (cristaux, défis éclair, zones secrètes)`, onclick: () => { state.companion.accessory = a.id; game?.setCompanionAccessory(a.id); app.persist(); modal.close(); openInventory(); } }, (has ? '' : '🔒 ') + a.name); }));
    const modal = openModal(h('div', {}, h('h3', {}, 'Objets de quête'), h('div', { class: 'cards' }, ...items), canCombine ? h('button', { class: 'violet', onclick: () => { combineKit(); modal.close(); openInventory(); } }, 'Combiner ⚙️ + 🔧') : '', h('h3', {}, 'Cristaux'), h('div', { class: 'cards' }, ...(crystals.length ? crystals : [h('p', { class: 'muted' }, 'Aucun cristal pour l’instant.')])), h('h3', {}, `Accessoires de ${app.companionName()} (cosmétiques)`), acc, h('p', { class: 'muted' }, `Documents trouvés : ${state.inventory.documents.length} (consultables dans le journal). Aucun objet indispensable ne peut être perdu.`)), { title: '🎒 Sac magique', wide: true, onClose: () => app.setTyping(false) });
    app.setTyping(true);
  }
  function inspect(item) {
    const cleanups = [];
    const v = viewer3d({ onClose: (f) => cleanups.push(f) }, { height: 260 });
    const m = new THREE.MeshLambertMaterial({ color: item === 'wrench' ? '#9aa3ad' : '#D5AC68' });
    if (item === 'gear-gold' || item === 'generator-kit') { const t = new THREE.Mesh(new THREE.TorusGeometry(2, 0.6, 8, 12), m); v.pivot.add(t); for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9, 1), m); const a = i / 12 * Math.PI * 2; b.position.set(Math.cos(a) * 2.8, Math.sin(a) * 2.8, 0); b.rotation.z = a; v.pivot.add(b); } const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.6), new THREE.MeshLambertMaterial({ color: '#8059AB' })); v.pivot.add(star); }
    if (item === 'wrench' || item === 'generator-kit') { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.7, 5, 0.4), m)); const head = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.35, 6, 12, Math.PI * 1.5), m); head.position.y = 2.8; g.add(head); g.position.x = item === 'generator-kit' ? 4 : 0; v.pivot.add(g); }
    openModal(h('div', {}, v.el, h('p', { class: 'muted' }, 'Fais glisser pour faire pivoter l’objet.')), { title: ITEM_NAMES[item], onClose: () => cleanups.forEach(f => f()) });
  }
  function openHelp() {
    const keys = [['ZQSD / WASD / flèches', 'se déplacer'], ['Clic ou toucher au sol', 'aller à un endroit (contourne les obstacles)'], ['Maj', 'courir'], ['Espace', 'sauter'], ['E', 'interagir'], ['M / J / I', 'carte / journal / sac'], ['H', 'aide'], ['Échap', 'fermer ou pause'], ['Glisser / molette / pincement', 'tourner la caméra / zoomer'], ['1 à 6', 'gestes : salut, danse, câlin, boule de neige, ange, clochettes']];
    const modal = openModal(h('div', {}, h('p', {}, `Dans une énigme, demande un indice à ${app.companionName()} avec le bouton 💡 : il existe 4 niveaux d’aide. Après plusieurs validations fausses d’affilée, la validation est mise en pause quelques secondes : profites-en pour relire ou demander un indice.`), h('table', { class: 'report' }, ...keys.map(([k, v]) => h('tr', {}, h('td', {}, h('b', {}, k)), h('td', {}, v)))), h('div', { class: 'row', style: { marginTop: '.6rem' } }, !state.tutorial.done ? h('button', { class: 'secondary', onclick: () => { finishTutorial(true); modal.close(); } }, 'Passer le tutoriel') : '', h('button', { class: 'secondary', onclick: () => openReport(app) }, '📜 Bilan'))), { title: '💡 Aide', onClose: () => app.setTyping(false) });
    app.setTyping(true);
  }
  const EMOTES = [['wave', '👋 Salut'], ['dance', '💃 Danse'], ['hug', '🤗 Câlin au compagnon'], ['snowball', '❄ Boule de neige'], ['angel', '😇 Ange dans la neige'], ['bells', '🔔 Clochettes']];
  const doEmote = (k) => { if (!game) return; if (k === 'bells') { app.sound('bell'); companionSay('Ding ding ! 🔔'); return; } game.emote(k); if (k === 'hug') companionSay('Moi aussi je t’aime bien !'); };
  function openEmotes() { const modal = openModal(h('div', { class: 'row' }, ...EMOTES.map(([k, l]) => h('button', { class: 'secondary', onclick: () => { modal.close(); doEmote(k); } }, l))), { title: 'Gestes et expressions', onClose: () => app.setTyping(false) }); app.setTyping(true); }
  ['emote1', 'emote2', 'emote3', 'emote4', 'emote5', 'emote6'].forEach((e, i) => input.on(e, () => { if (!typing && !anyModal()) doEmote(EMOTES[i][0]); }));
  function openPause() {
    const chk = (label, val, on) => { const i = h('input', { type: 'checkbox', checked: val, onchange: () => on(i.checked) }); return h('label', { class: 'row' }, i, label); };
    const qsel = h('select', { onchange: () => { prefs.quality = qsel.value; savePrefs(prefs); toast('Qualité modifiée : elle s’appliquera au prochain chargement.'); } }, ...[['auto', 'Automatique'], ['economique', 'Économique'], ['standard', 'Standard'], ['eleve', 'Élevé']].map(([v, l]) => h('option', { value: v, selected: prefs.quality === v }, l)));
    const modal = openModal(h('div', { class: 'col' },
      chk('Son et musique', audio.isEnabled(), v => { audio.setEnabled(v); prefs.sound = v; savePrefs(prefs); }),
      chk('Réduire les animations et mouvements de caméra', prefs.reducedMotion, v => { prefs.reducedMotion = v; savePrefs(prefs); }),
      chk('Texte agrandi', prefs.largeText, v => { prefs.largeText = v; document.body.classList.toggle('large-text', v); savePrefs(prefs); }),
      h('label', { class: 'row' }, 'Qualité graphique : ', qsel),
      h('p', { class: 'muted' }, `Configuration ${instance.configId} · graine « ${instance.seed} » · profil ${cfg.profile}`),
      h('div', { class: 'row' }, h('button', { onclick: () => { saveGame(manifest.id, state); toast('Partie sauvegardée.'); } }, '💾 Sauvegarder'), h('button', { class: 'secondary', onclick: () => openReport(app) }, '📜 Bilan'), h('button', { class: 'secondary', onclick: () => openTeacher(app) }, '🎓 Espace professeur'), h('button', { class: 'red', onclick: () => { saveGame(manifest.id, state); location.hash = ''; location.reload(); } }, 'Quitter vers l’accueil'))), { title: '⏸ Pause et options', onClose: () => app.setTyping(false) });
    app.setTyping(true);
  }
  input.on('map', () => { if (!typing && !anyModal()) openMap(); });
  input.on('journal', () => { if (!typing && !anyModal()) openJournal(); });
  input.on('inventory', () => { if (!typing && !anyModal()) openInventory(); });
  input.on('help', () => { if (!typing && !anyModal()) openHelp(); });
  input.on('escape', () => { if (game?.inCinema()) { game.skipCinema(); return; } if (closeTopModal()) { if (!anyModal()) app.setTyping(false); return; } if (dlg) return; openPause(); });

  // ------------------------------------------------------------ tutoriel
  const TUTO = [['talk', 'Rejoindre Cannelle sur la place'], ['move', 'Te déplacer (clavier, souris ou joystick)'], ['interact', 'Interagir avec un personnage ou un objet'], ['auto', 'Ramasser la clochette et réussir son défi éclair'], ['map', 'Ouvrir la carte (M)'], ['journal', 'Découvrir les missions dans le journal (J)']];
  function tutoMark(k) { if (state.tutorial.done || state.tutorial.steps[k]) return; state.tutorial.steps[k] = true; app.persist(); refreshTuto(); }
  function refreshTuto() {
    if (state.tutorial.done) { tutoBox.classList.add('hidden'); return; }
    tutoBox.classList.remove('hidden'); tutoBox.innerHTML = '';
    tutoBox.append(h('b', {}, '🎓 Tutoriel (2-3 min)'), ...TUTO.map(([k, l]) => h('div', { class: state.tutorial.steps[k] ? 'ok' : '' }, (state.tutorial.steps[k] ? '✔ ' : '○ ') + l)), h('button', { class: 'small secondary', style: { marginTop: '.3rem' }, onclick: () => finishTutorial(true) }, 'Passer le tutoriel'));
    if (TUTO.every(([k]) => state.tutorial.steps[k])) finishTutorial(false);
  }
  function finishTutorial(skipped) { if (state.tutorial.done) return; state.tutorial.done = true; state.tutorial.steps.talk = true; app.log('tutorial', { skipped }); app.persist(); refreshTuto(); say(manifest.dialogues.tutorialDone); }
  if (!game) state.tutorial.done = true;
  refreshTuto();

  // ------------------------------------------------------------ boucle d'interface (minimap, chronomètre, compagnon)
  let mmT = 0, moved = 0, secretHintT = 0;
  app.onTick = (dt, pos) => {
    if (Math.hypot(pos.x - lastPos.x, pos.z - lastPos.z) > 0.01) { moved += Math.hypot(pos.x - lastPos.x, pos.z - lastPos.z); if (moved > 4) tutoMark('move'); }
    lastPos = pos;
    mmT += dt; if (mmT > 0.2) { mmT = 0; drawMap(minimap, false, pos); }
    secretHintT -= dt;
    if (secretHintT <= 0) for (const s of manifest.map.secrets) if (!state.secrets.includes(s.id) && Math.hypot(pos.x - s.x, pos.z - s.z) < 11) { companionSay(`J’ai senti quelque chose par là… (${s.name} ?)`); secretHintT = 25; break; }
  };
  const fmtT = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  setInterval(() => {
    if (!document.hidden && !game?.inCinema()) state.elapsed += 1;
    const limit = cfg.timer.enabled ? cfg.timer.minutes * 60 : 0;
    const text = limit ? fmtT(Math.max(0, limit - state.elapsed)) : fmtT(state.elapsed);
    timerEl.textContent = limit ? text : '';
    timerEl.parentElement.classList.toggle('hidden', !limit);
    if (game && limit && cfg.timer.showOnClock) game.clockText(text);
    if (limit && state.elapsed >= limit && !state.timerEndedNotified) {
      state.timerEndedNotified = true; app.persist();
      openModal(h('div', {}, h('p', {}, 'Le temps prévu pour la séance est écoulé. Ta progression est conservée : rien n’est perdu !'), h('div', { class: 'row' }, h('button', { onclick: () => topModalClose() }, 'Continuer à jouer'), h('button', { class: 'violet', onclick: () => { cfg.hints.enabled = true; cfg.hints.maxLevel = 4; toast('Mode fin de séance : tous les indices sont disponibles.'); topModalClose(); } }, 'Mode fin de séance (indices complets)'), h('button', { class: 'secondary', onclick: () => { topModalClose(); openReport(app); } }, 'Voir mon bilan'))), { title: '⏰ Temps écoulé' });
    }
    if (state.elapsed % 15 === 0) app.persist();
  }, 1000);
  const topModalClose = () => closeTopModal();

  // ------------------------------------------------------------ outils professeur
  app.resetSave = () => { clearSave(manifest.id); };
  app.applyTeacherConfig = (c) => { clearSave(manifest.id); location.hash = 'cfg=' + btoa(unescape(encodeURIComponent(JSON.stringify(c)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); location.reload(); };
  app.teacherUnlock = (p) => { const ps = app.puzzleState(p); ps.status = 'done'; state.unlockedByTeacher.push(p.id); app.log('teacher-unlock', { puzzle: p.id }); const m = instance.missions.find(x => x.id === p.mission); onPuzzleSolved(m, p); app.persist(); };
  app.testPuzzle = (p) => {
    const sandbox = { status: 'new', attempts: 0, wrong: 0, wrongStreak: 0, hints: 0, data: {} };
    const proxy = { ...app, puzzleState: () => sandbox, persist: () => { }, log: () => { }, hasDoc: () => true };
    openPuzzle(p, proxy, {});
  };
  app.enterMission = enterMission;
  app.openPuzzleById = (id) => { for (const m of instance.missions) { const p = m.puzzles.find(x => x.id === id); if (p) return openPuzzle(p, app, { onSolved: () => onPuzzleSolved(m, p) }); } };
  app.openFinal = openFinal;
  app.start = () => {
    if (game) {
      if (!state.dialoguesSeen.intro) { state.dialoguesSeen.intro = true; say(manifest.dialogues.intro, () => { refreshTuto(); companionSay('Cannelle nous attend juste devant !'); }); }
    } else {
      // mode 2D de secours : accès direct aux missions
      openJournal();
    }
  };
  return app;
}
