// Boîte mail : ouvrir chaque message et le classer.
import { el } from '../../noyau/ui.js';
import { lettre } from './message.js';
export function trier({ etape, reponse, changer, fige }) {
  const { messages, choix } = etape.donnees, r = { ...(reponse || {}) }; let ouvert = messages.find((m) => !r[m.id])?.id || messages[0].id, marques = {};
  const liste = el('div', { class: 'cyb-liste', role: 'group', 'aria-label': 'Boîte de réception' }), lecture = el('div', { class: 'cyb-lecture' });
  const nom = (id) => choix.find((c) => c[0] === id)?.[1];
  const boutons = messages.map((m) => {
    const etat = el('span', { class: 'cyb-etat' }), b = el('button', { type: 'button', class: 'cyb-courrier', 'data-message': m.id, onclick: () => { ouvert = m.id; dessiner(); } }, el('small', {}, m.heure), el('b', {}, m.nom), el('span', {}, m.objet), etat);
    liste.append(b); return [m, b, etat];
  });
  function dessiner(focus) {
    for (const [m, b, etat] of boutons) { b.setAttribute('aria-pressed', String(m.id === ouvert)); const v = marques[m.id]; etat.textContent = v == null ? (r[m.id] ? '✎ ' + nom(r[m.id]) : 'à classer') : v ? '✓ ' + nom(r[m.id]) : '↻ à revoir'; etat.className = 'cyb-etat' + (v == null ? '' : v ? ' ok' : ' non'); }
    const m = messages.find((x) => x.id === ouvert);
    const rang = el('div', { class: 'rang', role: 'group', 'aria-label': `Classer « ${m.objet} »` }, choix.map(([id, t]) => el('button', { type: 'button', class: 'b', 'data-choix': id, disabled: fige, 'aria-pressed': String(r[m.id] === id), onclick: () => { r[m.id] = id; delete marques[m.id]; changer({ ...r }); dessiner(id); } }, t)));
    lecture.replaceChildren(lettre(m), rang); if (focus) rang.querySelector(`[data-choix="${focus}"]`)?.focus();
  }
  dessiner();
  return { noeud: el('div', { class: 'cyb-boite' }, liste, lecture), montrer(details) { marques = Object.fromEntries(details.map((d) => [d.cle, d.juste])); const f = details.find((d) => !d.juste); if (f) ouvert = f.cle; dessiner(); } };
}
