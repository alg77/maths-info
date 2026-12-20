// En-tête commun des ateliers : retour, titre, état de la sauvegarde. Le reste de la page appartient à l'atelier.
import { ouvrirAtelier } from './atelier-sdk.js';
import { el } from './noyau/ui.js';
export { el };
const ETATS = { local: 'Gardé sur cet appareil', 'a-jour': 'Enregistré', 'en-attente': 'Enregistrement…', envoi: 'Enregistrement…', 'hors-ligne': 'Hors ligne, gardé ici', deconnecte: 'Déconnecté, gardé ici' };
export async function cadre({ id, schema = 1, titre, sousTitre }) {
  const campus = await ouvrirAtelier({ id, schema }), etat = el('span', { class: 'etat', role: 'status' }, ETATS[campus.etat]), main = el('main', {});
  campus.surEtat((e) => { etat.textContent = ETATS[e] || ''; });
  document.body.append(el('header', {}, el('button', { class: 'b leger', type: 'button', onclick: () => campus.quitter() }, '← Campus'), el('h1', {}, titre, el('small', {}, sousTitre)), campus.eleve ? el('b', {}, campus.eleve.prenom) : null, etat), main);
  return { campus, main, partie: new URLSearchParams(location.search).get('partie'), dire: (zone, t, c = '') => { zone.className = 'dit ' + c; zone.textContent = t; } };
}
/** Tirage reproductible : même graine, mêmes questions. */
export function hasard(graine) { let a = graine >>> 0; const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.entier = (n, m) => n + Math.floor(f() * (m - n + 1)); f.choix = (l) => l[Math.floor(f() * l.length)]; f.melange = (l) => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }; return f; }
