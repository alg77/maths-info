// Mode professeur : configuration complète, carnets/corrigés, solutions, tests de missions, lien élève, imports.
// Ce mode local n'est PAS une authentification sécurisée : un élève averti peut y accéder.
import { h, openModal, download, toast, confirmModal } from '../ui/dom.js';
import { mergeConfig, validateConfig, buildInstance, configId, checkInstance } from '../quests/instance.js';
import { buildCarnetHtml, printHtml } from '../documents/carnet.js';
import { CARNET_FONTS } from '../documents/fonts.js';
import { classSummary } from '../ui/report.js';
import { teacherConfigStore } from '../storage/save.js';

export const encodeConfig = (cfg) => btoa(unescape(encodeURIComponent(JSON.stringify(cfg)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const decodeConfig = (s) => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));

export function openTeacher(app) {
  const { manifest } = app;
  const store = teacherConfigStore();
  let cfg = mergeConfig(manifest, store.get() || app.state?.config);
  const root = h('div');
  const save = () => { store.set(cfg); refreshId(); };
  const idEl = h('b');
  const refreshId = () => { idEl.textContent = configId(cfg); };
  const field = (label, input, help) => h('label', { class: 'col', style: { gap: '.2rem' } }, h('span', {}, label), input, help ? h('span', { class: 'muted' }, help) : '');
  const check = (val, on, label) => { const i = h('input', { type: 'checkbox', checked: !!val, onchange: () => { on(i.checked); save(); } }); return h('label', { class: 'row', style: { gap: '.4rem' } }, i, label); };
  const num = (val, on, min, max) => { const i = h('input', { type: 'number', value: val, min, max, style: { width: '6em' }, onchange: () => { on(Math.max(min, Math.min(max, +i.value || 0))); save(); } }); return i; };

  const render = () => {
    root.innerHTML = '';
    const profileSel = h('select', { onchange: () => { cfg.profile = profileSel.value; cfg.timer.minutes = manifest.durationProfiles[cfg.profile].timer || cfg.timer.minutes; save(); render(); } }, ...Object.entries(manifest.durationProfiles).map(([k, v]) => h('option', { value: k, selected: cfg.profile === k }, v.label)));
    const seed = h('input', { type: 'text', value: cfg.seed, onchange: () => { cfg.seed = seed.value.trim() || 'classe'; save(); } });
    const missions = h('div', { class: 'col' }, ...manifest.missions.map(m => {
      const mc = cfg.missions[m.id];
      return h('div', { class: 'row', style: { gap: '1rem' } }, check(mc.enabled, v => { mc.enabled = v; if (!v) mc.mandatory = false; render(); }, h('b', {}, m.chapter)), mc.enabled ? check(mc.mandatory, v => { mc.mandatory = v; }, 'obligatoire (cristal requis)') : '',
        h('button', { class: 'small secondary', onclick: () => testMission(m.id) }, 'Tester'));
    }));
    const g3 = manifest.missions.find(m => m.id === 'G3');
    const sub = g3 ? h('div', { class: 'row' }, h('span', {}, 'Sous-compétences G3 :'), ...Object.entries(g3.subskills).map(([k, l]) => check(cfg.subskills.G3[k], v => { cfg.subskills.G3[k] = v; }, l))) : '';
    const team = h('input', { type: 'text', placeholder: 'nom d’équipe (variante par équipe)' });
    const link = location.href.split('#')[0] + '#cfg=' + encodeConfig(cfg);
    const nMand = Object.values(cfg.missions).filter(x => x.enabled && x.mandatory).length;
    root.append(
      h('p', { class: 'hint-box' }, '🔓 Ce mode professeur local n’est pas une authentification sécurisée : il sert à configurer et préparer la séance. Toutes les données restent dans ce navigateur.'),
      h('div', { class: 'grid2' },
        field('Niveau / scénario', h('select', { disabled: true }, h('option', {}, `${manifest.level} — ${manifest.title}`)), 'Les scénarios 4e et NSI sont prévus par l’architecture (exemples de configuration fournis).'),
        field('Profil de durée', profileSel, 'Réduit le nombre de sous-énigmes obligatoires ; la banque complète reste disponible.'),
        field('Graine pédagogique (commune à la classe)', seed, 'Même graine + même configuration = mêmes exercices dans le jeu, le carnet et le corrigé.'),
        h('div', { class: 'col' }, check(cfg.teamVariant, v => { cfg.teamVariant = v; }, 'Variantes par équipe (graine + nom d’équipe)'), check(cfg.timer.enabled, v => { cfg.timer.enabled = v; }, 'Chronomètre'), h('div', { class: 'row' }, 'Durée :', num(cfg.timer.minutes, v => { cfg.timer.minutes = v; }, 5, 120), 'min'), check(cfg.timer.showOnClock, v => { cfg.timer.showOnClock = v; }, 'Afficher sur l’horloge du village'))),
      h('h3', {}, `Missions (${nMand} cristal(aux) obligatoire(s) pour ouvrir le hangar)`), missions, sub,
      h('h3', {}, 'Indices, temporisation et attractions'),
      h('div', { class: 'grid2' },
        h('div', { class: 'col' }, check(cfg.hints.enabled, v => { cfg.hints.enabled = v; }, 'Indices autorisés'), h('div', { class: 'row' }, 'Niveau maximal :', num(cfg.hints.maxLevel, v => { cfg.hints.maxLevel = v; }, 0, 4))),
        h('div', { class: 'col' }, h('div', { class: 'row' }, 'Après', num(cfg.cooldown.afterWrong, v => { cfg.cooldown.afterWrong = v; }, 1, 10), 'erreurs consécutives,'), h('div', { class: 'row' }, 'attendre', num(cfg.cooldown.seconds, v => { cfg.cooldown.seconds = v; }, 0, 60), 's avant de revalider')),
        h('div', { class: 'col' }, check(cfg.attractions.enabled, v => { cfg.attractions.enabled = v; }, 'Attractions activées'), check(cfg.attractions.skating, v => { cfg.attractions.skating = v; }, 'Patinoire'), check(cfg.attractions.train, v => { cfg.attractions.train = v; }, 'Petit train'), check(cfg.attractions.wheel, v => { cfg.attractions.wheel = v; }, 'Grande roue'))),
      h('h3', {}, 'Identifiant de configuration : ', idEl),
      h('div', { class: 'row' },
        h('button', { onclick: () => { printHtml(buildCarnetHtml({ manifest, instance: buildInstance(manifest, cfg, team.value), config: cfg, team: team.value, teacher: false, fonts: CARNET_FONTS })); } }, '🖨 Carnet élève'),
        h('button', { class: 'red', onclick: () => { printHtml(buildCarnetHtml({ manifest, instance: buildInstance(manifest, cfg, team.value), config: cfg, team: team.value, teacher: true, fonts: CARNET_FONTS })); } }, '🖨 Corrigé professeur'),
        team, h('span', { class: 'muted' }, 'Astuce : dans la fenêtre d’impression, choisis « Enregistrer au format PDF ».')),
      h('div', { class: 'row', style: { marginTop: '.6rem' } },
        h('button', { class: 'secondary', onclick: () => showSolutions(app, cfg, team.value) }, '🔑 Consulter les solutions'),
        h('button', { class: 'secondary', onclick: () => { const inst = buildInstance(manifest, cfg); const pb = checkInstance(inst); toast(pb.length ? 'Problèmes : ' + pb.join(' ; ') : '✔ Données vérifiées : solutions existantes, codes cohérents, dimensions valides.', 4500); } }, '✔ Vérifier les données'),
        h('button', { class: 'secondary', onclick: () => download(`config-${configId(cfg)}.json`, JSON.stringify(cfg, null, 2), 'application/json') }, '⬇ Exporter la configuration'),
        fileButton('⬆ Importer une configuration', (txt) => { try { const c = mergeConfig(manifest, JSON.parse(txt)); const err = validateConfig(c, manifest); if (err.length) { toast('Configuration refusée : ' + err[0], 4000); return; } cfg = c; save(); render(); toast('Configuration importée.'); } catch { toast('Fichier illisible.'); } })),
      h('div', { class: 'col', style: { marginTop: '.6rem' } }, h('b', {}, 'Lien élève (même configuration) :'), h('input', { type: 'text', readonly: true, value: link, onclick: (e) => e.target.select(), style: { width: '100%' } }), h('div', { class: 'row' }, h('button', { class: 'small', onclick: () => { navigator.clipboard?.writeText(link).then(() => toast('Lien copié !'), () => toast('Copie impossible : sélectionne le lien manuellement.')); } }, 'Copier le lien'), h('span', { class: 'muted' }, 'Code de configuration à saisir sur l’écran d’accueil : '), h('code', { style: { wordBreak: 'break-all', fontSize: '.75rem' } }, encodeConfig(cfg)))),
      h('h3', {}, 'Partie en cours sur cet appareil'),
      h('div', { class: 'row' },
        h('button', { class: 'secondary', disabled: !app.state, onclick: () => unlockStep(app) }, '🔓 Débloquer exceptionnellement une étape'),
        h('button', { class: 'red', onclick: () => confirmModal('Réinitialiser la partie enregistrée sur cet appareil ? La progression sera perdue.', () => { app.resetSave(); toast('Partie réinitialisée.'); }, { yes: 'Réinitialiser' }) }, '♻ Réinitialiser la partie'),
        h('button', { class: 'gold', onclick: () => { app.applyTeacherConfig(cfg); } }, '▶ Lancer une nouvelle partie avec cette configuration')),
      h('h3', {}, 'Récapitulatif de classe'),
      h('div', { class: 'row' }, fileButton('⬆ Importer des bilans JSON (plusieurs fichiers)', null, (texts) => { const reps = texts.map(t => { try { return JSON.parse(t); } catch { return null; } }).filter(r => r && r.format === 'sakura-escape-report/1'); if (!reps.length) { toast('Aucun bilan valide.'); return; } openModal(classSummary(reps), { title: `Récapitulatif (${reps.length} bilans)`, wide: true }); }, true)),
    );
    refreshId();
  };
  function testMission(id) {
    const inst = buildInstance(manifest, cfg);
    const m = inst.missions.find(x => x.id === id);
    if (!m) { toast('Active d’abord cette mission.'); return; }
    openModal(h('div', { class: 'col' }, h('p', {}, 'Mode test : les réponses ne sont pas enregistrées dans la partie des élèves.'), ...m.puzzles.map(p => h('button', { class: 'secondary', onclick: () => app.testPuzzle(p, cfg) }, `${p.id} — ${p.title}`))), { title: 'Tester la mission ' + id });
  }
  render();
  openModal(root, { title: '🎓 Espace professeur', wide: true });
}

function fileButton(label, onText, onTexts, multiple) {
  const inp = h('input', { type: 'file', accept: '.json,application/json', multiple: !!multiple, class: 'hidden', onchange: async () => { const files = [...inp.files]; const texts = await Promise.all(files.map(f => f.text())); if (onTexts) onTexts(texts); else onText(texts[0]); inp.value = ''; } });
  return h('span', {}, inp, h('button', { class: 'secondary', onclick: () => inp.click() }, label));
}

function showSolutions(app, cfg, team) {
  const inst = buildInstance(app.manifest, cfg, team);
  const box = h('div');
  inst.missions.forEach(m => {
    box.append(h('h3', {}, m.id + (m.mandatory ? '' : ' (facultative)')));
    m.puzzles.forEach(p => { box.append(h('p', {}, h('b', {}, p.title))); (p.carnet || []).forEach(c => box.append(h('div', { class: 'muted' }, typeof c.a === 'object' && c.a?.steps ? `${c.q} → ${c.a.start} = … = ${c.a.valueFr}` : c.grid || c.seal ? c.q + ' (voir corrigé imprimable)' : `${c.q} → ${c.a}`))); if (p.mechanic === 'translateLock') box.append(h('div', { class: 'muted' }, 'Code : ' + p.data.code)); });
  });
  box.append(h('h3', {}, 'Finale'), h('p', {}, inst.final.runes.map(r => `${r.mission} = ${r.value}`).join(' ; ') + ' → ordre : ' + inst.final.solutionOrder.join(' < ')));
  openModal(box, { title: '🔑 Solutions — ' + inst.configId, wide: true });
}

function unlockStep(app) {
  const list = h('div', { class: 'col' });
  app.instance.missions.forEach(m => m.puzzles.filter(p => !p.bonus).forEach(p => { const st = app.puzzleState(p); if (st.status !== 'done') list.append(h('button', { class: 'secondary', onclick: () => { app.teacherUnlock(p); toast(p.id + ' débloquée (notée dans le bilan).'); modal.close(); } }, `${p.id} — ${p.title}`)); }));
  if (!list.children.length) list.append(h('p', {}, 'Toutes les étapes obligatoires sont déjà réussies.'));
  const modal = openModal(list, { title: 'Débloquer une étape (sera indiqué dans le bilan)' });
}
