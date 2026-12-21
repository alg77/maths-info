// Composer la nouvelle annonce du grand écran. Uniquement des phrases prévues : rien de blessant, aucun nom à saisir.
import { el } from '../../noyau/ui.js';
import { siteFictif } from '../graphismes.js';
/** Choix enregistrés -> textes à afficher. Toute valeur inconnue redevient le premier choix. */
export function lireAnnonce(final, choix) {
  const de = (k) => final.blocs[k].find((x) => x.id === choix?.[k]) || final.blocs[k][0], t = de('titre'), d = de('detail'), s = de('source'), m = de('decor');
  return { titre: t.fr, texte: d.fr, titreEn: t.en, texteEn: d.en, heure: s.fr, decor: m.fr, relue: true };
}
export function composerAnnonce(final, choix, changer) {
  const c = { ...(choix || {}) }, apercu = el('div', { 'aria-live': 'polite' }), dessiner = () => apercu.replaceChildren(siteFictif(lireAnnonce(final, c)));
  const noeud = el('div', { class: 'cyb-accueil' }, el('div', {}, Object.entries(final.blocs).map(([k, l]) => el('fieldset', { class: 'cyb-bloc' }, el('legend', {}, final.noms[k]), l.map((x, i) => el('label', { class: 'cyb-choix' }, el('input', { type: 'radio', name: 'annonce-' + k, value: x.id, checked: c[k] ? c[k] === x.id : !i, onchange: () => { c[k] = x.id; dessiner(); changer({ ...c }); } }), el('span', {}, x.fr)))))), el('div', { class: 'cyb-collant' }, el('h3', {}, 'Aperçu du grand écran'), apercu));
  for (const [k, l] of Object.entries(final.blocs)) if (!l.some((x) => x.id === c[k])) c[k] = l[0].id; dessiner(); return { noeud, valeur: () => ({ ...c }) };
}
