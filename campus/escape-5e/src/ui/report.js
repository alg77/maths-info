// Bilan pédagogique : lisible, imprimable, export CSV / JSON, import de plusieurs bilans (récapitulatif de classe).
import { h, download, openModal } from './dom.js';
import { printHtml } from '../documents/carnet.js';

export function computeReport(app) {
  const { state, manifest, instance } = app;
  const missions = instance.missions.map(m => {
    const def = manifest.missions.find(x => x.id === m.id);
    const ms = state.missions[m.id] || { puzzles: {} };
    const puzzles = m.puzzles.map(p => { const ps = ms.puzzles?.[p.id] || {}; return { id: p.id, title: p.title, mandatory: !p.bonus, status: ps.status || 'new', attempts: ps.attempts || 0, wrong: ps.wrong || 0, hints: ps.hints || 0 }; });
    const done = ms.status === 'done';
    const hints = puzzles.reduce((a, p) => a + p.hints, 0);
    const unlocked = puzzles.some(p => (state.unlockedByTeacher || []).includes(p.id));
    const autonomy = !done ? 'non terminée' : unlocked ? 'étape(s) débloquée(s) par le professeur' : hints === 0 ? 'réussie sans indice' : hints <= 2 ? 'réussie avec un peu d’aide' : 'réussie avec accompagnement';
    return { id: m.id, chapter: def.chapter, mandatory: m.mandatory, status: ms.status || 'new', autonomy, skills: def.skills, puzzles, hints, attempts: puzzles.reduce((a, p) => a + p.attempts, 0) };
  });
  const autos = Object.values(state.autos || {});
  return {
    format: 'sakura-escape-report/1', team: state.team, scenario: manifest.id, scenarioVersion: manifest.version, configId: instance.configId, seed: instance.seed, profile: state.config.profile,
    config: state.config, date: new Date().toISOString(), timeMinutes: Math.round(state.elapsed / 6) / 10,
    missions, finalDone: !!state.final.done, crystals: state.inventory.crystals.slice(), secrets: state.secrets.slice(),
    automatismes: { tried: autos.length, solved: autos.filter(a => a.ok).length },
    unfinished: missions.filter(m => m.mandatory && m.status !== 'done').map(m => m.id),
    teacherUnlocks: state.unlockedByTeacher.slice(),
  };
}

export function reportToCsv(r) {
  const rows = [['equipe', 'scenario', 'version', 'configuration', 'graine', 'profil', 'temps_min', 'mission', 'obligatoire', 'statut', 'autonomie', 'enigme', 'statut_enigme', 'tentatives', 'erreurs', 'indices']];
  r.missions.forEach(m => m.puzzles.forEach(p => rows.push([r.team, r.scenario, r.scenarioVersion, r.configId, r.seed, r.profile, r.timeMinutes, m.id, m.mandatory ? 'oui' : 'non', m.status, m.autonomy, p.id, p.status, p.attempts, p.wrong, p.hints])));
  return '﻿' + rows.map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n');
}

export function reportView(r, { onPrint } = {}) {
  const statusFr = { new: 'non commencée', progress: 'en cours', done: 'terminée' };
  const el = h('div', {},
    h('p', {}, h('b', {}, r.team), ` · ${r.configId} · graine « ${r.seed} » · profil ${r.profile} · temps de jeu : ${r.timeMinutes} min`),
    h('table', { class: 'report' }, h('tr', {}, h('th', {}, 'Mission'), h('th', {}, 'Statut'), h('th', {}, 'Autonomie'), h('th', {}, 'Tentatives'), h('th', {}, 'Indices'), h('th', {}, 'Compétences mobilisées')),
      ...r.missions.map(m => h('tr', {}, h('td', {}, m.chapter + (m.mandatory ? '' : ' (facultative)')), h('td', {}, statusFr[m.status] || m.status), h('td', {}, m.autonomy), h('td', {}, String(m.attempts)), h('td', {}, String(m.hints)), h('td', { class: 'muted' }, m.skills.join(', '))))),
    h('p', {}, `Énigme finale : ${r.finalDone ? 'réussie ✨' : 'non terminée'} · Défis éclair : ${r.automatismes.solved}/${r.automatismes.tried} · Zones secrètes : ${r.secrets.length}`),
    r.unfinished.length ? h('p', { class: 'ko' }, 'Missions obligatoires inachevées : ' + r.unfinished.join(', ')) : '',
    h('p', { class: 'muted' }, 'Une mission réussie avec aide n’équivaut pas à une maîtrise autonome de la compétence. Le carnet papier est vérifié par le professeur : le jeu ne l’a pas contrôlé. Aucun classement entre élèves n’est établi.'));
  return el;
}

export function openReport(app) {
  const r = computeReport(app);
  const view = reportView(r);
  openModal(h('div', {}, view, h('div', { class: 'row', style: { marginTop: '.8rem' } },
    h('button', { onclick: () => download(`bilan-${slug(r.team)}-${r.configId}.json`, JSON.stringify(r, null, 2), 'application/json') }, 'Exporter JSON'),
    h('button', { onclick: () => download(`bilan-${slug(r.team)}-${r.configId}.csv`, reportToCsv(r), 'text/csv') }, 'Exporter CSV'),
    h('button', { class: 'secondary', onclick: () => printHtml(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Bilan</title><style>body{font-family:Arial;font-size:11pt}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #ccc;padding:4px;text-align:left}.muted{color:#666;font-size:9pt}.ko{color:#A94043}</style></head><body><h1>Bilan — ${escapeHtml(app.manifest.title)}</h1>${view.outerHTML}</body></html>`) }, 'Imprimer'))), { title: '📜 Bilan pédagogique', cls: 'parchment', wide: true });
}
const slug = (s) => String(s || 'equipe').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase();
const escapeHtml = (s) => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

// Récapitulatif local de classe à partir de plusieurs bilans JSON
export function classSummary(reports) {
  const ids = [...new Set(reports.flatMap(r => r.missions.map(m => m.id)))];
  const table = h('table', { class: 'report' }, h('tr', {}, h('th', {}, 'Équipe'), h('th', {}, 'Config.'), h('th', {}, 'Temps'), ...ids.map(id => h('th', {}, id)), h('th', {}, 'Finale')),
    ...reports.map(r => h('tr', {}, h('td', {}, r.team), h('td', {}, r.configId), h('td', {}, r.timeMinutes + ' min'), ...ids.map(id => { const m = r.missions.find(x => x.id === id); return h('td', { title: m ? m.autonomy : '' }, !m ? '—' : m.status === 'done' ? (m.hints ? `✔ (${m.hints} ind.)` : '✔') : m.status === 'progress' ? '…' : '✗'); }), h('td', {}, r.finalDone ? '✔' : '✗'))));
  const stats = ids.map(id => { const ms = reports.map(r => r.missions.find(x => x.id === id)).filter(Boolean); const done = ms.filter(m => m.status === 'done').length; const avgH = ms.length ? (ms.reduce((a, m) => a + m.hints, 0) / ms.length).toFixed(1) : '0'; return h('li', {}, `${id} : ${done}/${ms.length} équipes ont terminé · ${avgH} indice(s) en moyenne`); });
  const configs = new Set(reports.map(r => r.configId));
  return h('div', {}, configs.size > 1 ? h('p', { class: 'ko' }, `Attention : ${configs.size} configurations différentes dans ces bilans.`) : '', table, h('ul', {}, ...stats), h('p', { class: 'muted' }, 'Récapitulatif calculé localement, sans serveur : il ne contient que les bilans importés.'));
}
