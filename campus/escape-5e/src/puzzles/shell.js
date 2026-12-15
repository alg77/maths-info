// Coquille commune à toutes les énigmes : consigne, indices (via le compagnon), comptage des
// validations explicites, temporisation après erreurs consécutives, correction et récompense.
import { h, openModal } from '../ui/dom.js';
import { MECHANICS } from './index.js';

export function openPuzzle(p, app, { onSolved, onClose } = {}) {
  const st = app.puzzleState(p);
  const cfg = app.state.config;
  const root = h('div', { class: 'puzzle' });
  const fbGlobal = h('div', { class: 'feedback', 'aria-live': 'polite' });
  const hintsZone = h('div', { class: 'col' });
  const cooldownEl = h('span', { class: 'cooldown', 'aria-live': 'polite' });
  const companionName = app.companionName();
  let cooldownUntil = 0, timerId = null;

  const showHints = () => {
    hintsZone.innerHTML = '';
    for (let i = 0; i < st.hints; i++) hintsZone.append(h('div', { class: 'hint-box' }, h('b', {}, `${companionName} – indice ${i + 1} (${['orientation', 'rappel du cours', 'aide intermédiaire', 'accompagnement détaillé'][i]}) : `), p.hints[i]));
  };
  const hintBtn = h('button', { class: 'violet small', onclick: () => {
    const max = cfg.hints.enabled ? cfg.hints.maxLevel : 0;
    if (st.hints >= Math.min(4, max)) { hintBtn.disabled = true; return; }
    st.hints++; app.log('hint', { puzzle: p.id, level: st.hints }); app.persist(); showHints();
    if (st.hints >= Math.min(4, max)) hintBtn.disabled = true;
    app.sound('hint');
  } }, `💡 Indice de ${companionName}`);
  if (!cfg.hints.enabled || cfg.hints.maxLevel === 0) hintBtn.disabled = true;
  if (st.hints >= Math.min(4, cfg.hints.maxLevel)) hintBtn.disabled = true;

  const setCooldown = () => {
    cooldownUntil = Date.now() + cfg.cooldown.seconds * 1000;
    const tick = () => {
      const left = Math.ceil((cooldownUntil - Date.now()) / 1000);
      root.querySelectorAll('button.validate').forEach(b => b.disabled = left > 0);
      cooldownEl.textContent = left > 0 ? `⏳ Validation possible dans ${left} s — tu peux relire les documents, demander un indice ou modifier ta réponse.` : '';
      if (left > 0) timerId = setTimeout(tick, 250); else timerId = null;
    };
    tick();
  };

  const cleanups = [];
  const ctx = {
    p, app, saved: st.data,
    onClose: (fn) => cleanups.push(fn),
    persist: () => app.persist(),
    cooling: () => Date.now() < cooldownUntil,
    // Enregistre une validation explicite. Renvoie true si correcte.
    submit(res, fbEl = fbGlobal) {
      if (Date.now() < cooldownUntil) return false;
      st.attempts++;
      if (res.ok) { st.wrongStreak = 0; show(fbEl, res.feedback || 'Bravo !', 'ok'); app.sound('ok'); }
      else {
        st.wrongStreak++; st.wrong++;
        show(fbEl, res.feedback || 'Ce n’est pas encore ça. Vérifie ton calcul ou demande un indice.', 'ko'); app.sound('ko');
        if (cfg.cooldown.seconds > 0 && st.wrongStreak >= cfg.cooldown.afterWrong) { st.wrongStreak = 0; setCooldown(); }
      }
      app.log('attempt', { puzzle: p.id, ok: !!res.ok }); app.persist();
      return !!res.ok;
    },
    info(msg, fbEl = fbGlobal) { show(fbEl, msg, 'info'); },
    solved(correction) {
      if (st.status !== 'done') { st.status = 'done'; app.log('solved', { puzzle: p.id, attempts: st.attempts, hints: st.hints }); }
      app.persist();
      const box = h('div', { class: 'panel', style: { background: '#e6f6e9', marginTop: '.6rem' } }, h('h3', {}, '✨ Énigme réussie !'), correction || '', h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'gold', onclick: () => modal.close() }, 'Continuer')));
      body.append(box); box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      root.querySelectorAll('button.validate').forEach(b => b.disabled = true);
      onSolved && onSolved(p);
    },
    isSolved: () => st.status === 'done',
  };
  function show(el, msg, kind) { el.className = 'feedback ' + kind; el.textContent = msg; }

  const mech = MECHANICS[p.mechanic];
  const body = h('div', {});
  if (st.status !== 'done') st.status = 'progress';
  root.append(
    h('div', { class: 'puzzle-head' },
      h('div', { style: { flex: '1 1 420px' } }, h('p', { style: { fontSize: '1.08rem', margin: '0 0 .3rem' } }, p.prompt),
        p.trace ? h('p', { class: 'muted' }, '📓 Carnet de mission : ' + p.trace) : '',
        app.missionDef(p.mission)?.calculator === false ? h('p', { class: 'muted' }, '🚫 Calculatrice non autorisée pour cette mission.') : ''),
      h('div', { class: 'col', style: { alignItems: 'flex-end' } }, hintBtn, h('span', { class: 'muted' }, `Tentatives : `, h('b', { 'data-attempts': '' }, String(st.attempts))))),
    hintsZone, cooldownEl, body, fbGlobal);
  showHints();
  try { body.append(mech ? mech(ctx) : h('p', {}, 'Mécanique non disponible : ' + p.mechanic)); }
  catch (e) { console.error(e); body.append(h('p', { class: 'ko' }, 'Erreur lors de l’affichage de l’énigme : ' + e.message)); }
  if (st.status === 'done') body.prepend(h('p', { class: 'ok' }, '✔ Énigme déjà réussie — tu peux la refaire pour t’entraîner.'));
  app.setTyping(true);
  const modal = openModal(root, { title: p.title + (p.bonus ? ' ✦ bonus' : ''), cls: 'parchment', wide: true, onClose: () => { if (timerId) clearTimeout(timerId); cleanups.forEach(f => { try { f(); } catch (e) { console.warn(e); } }); app.setTyping(false); root.dispatchEvent(new Event('puzzle-close')); onClose && onClose(); } });
  const obs = setInterval(() => { const a = root.querySelector('[data-attempts]'); if (a) a.textContent = String(st.attempts); if (!document.body.contains(root)) clearInterval(obs); }, 400);
  return modal;
}
