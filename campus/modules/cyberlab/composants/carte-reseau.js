// Carte du réseau : trois sources à ouvrir, puis des questions. Tout est du texte : aucun réseau réel n'est consulté.
import { el } from '../../noyau/ui.js';
import { choisir } from './choisir.js';
const NS = 'http://www.w3.org/2000/svg';
export function carteReseau({ etape, reponse, changer, fige }) {
  const d = etape.donnees, r = { ...(reponse || {}) }, ids = Object.keys(d.sources); let ouverte = null;
  const lieu = (id) => d.noeuds.find((n) => n.id === id), traits = document.createElementNS(NS, 'svg'); traits.setAttribute('viewBox', '0 0 100 100'); traits.setAttribute('preserveAspectRatio', 'none'); traits.setAttribute('aria-hidden', 'true');
  for (const [a, b] of d.liens) { const l = document.createElementNS(NS, 'line'), A = lieu(a), B = lieu(b); for (const [k, v] of Object.entries({ x1: A.x, y1: A.y, x2: B.x, y2: B.y, 'vector-effect': 'non-scaling-stroke' })) l.setAttribute(k, v); if (a === 'exterieur') l.setAttribute('class', 'dehors'); traits.append(l); }
  const panneau = el('div', { class: 'cyb-source', 'aria-live': 'polite' }), compte = el('p', { class: 'cyb-compte', role: 'status' }), boutons = new Map();
  const noeuds = d.noeuds.map((n) => { const poser = (e) => { e.style.setProperty('--x', n.x + '%'); e.style.top = n.y + '%'; return e; }, dedans = [el('span', { 'aria-hidden': 'true' }, n.icone), el('b', {}, n.nom)]; if (!n.source) return poser(el('div', { class: 'cyb-noeud' }, dedans)); const b = poser(el('button', { type: 'button', class: 'cyb-noeud source', 'data-source': n.id, onclick: () => ouvrir(n.id) }, dedans)); boutons.set(n.id, b); return b; });
  function maj() { const vues = ids.filter((i) => r['vu-' + i]); compte.textContent = vues.length === ids.length ? 'Les trois sources sont ouvertes. Tu peux relire chacune quand tu veux.' : `Sources ouvertes : ${vues.length} sur ${ids.length}`; for (const [i, b] of boutons) { b.setAttribute('aria-pressed', String(i === ouverte)); b.classList.toggle('vue', !!r['vu-' + i]); } }
  function ouvrir(id) {
    ouverte = id; const s = d.sources[id]; if (!r['vu-' + id] && !fige) { r['vu-' + id] = 'oui'; changer({ ...r }); }
    panneau.replaceChildren(el('table', {}, el('caption', {}, lieu(id).nom), el('thead', {}, el('tr', {}, s.entete.map((t) => el('th', { scope: 'col' }, t)))), el('tbody', {}, s.lignes.map((l) => el('tr', {}, l.map((t, i) => el('td', { 'data-titre': s.entete[i] }, t))))))); maj();
  }
  const Q = choisir({ etape, reponse: r, fige, changer: (x) => { Object.assign(r, x); changer({ ...r }); } });
  maj(); if (ids.some((i) => r['vu-' + i])) ouvrir(ids.find((i) => r['vu-' + i])); else panneau.append(el('p', { class: 'note' }, 'Touche une source de la carte pour la lire.'));
  return { noeud: el('div', {}, compte, el('div', { class: 'cyb-reseau', role: 'group', 'aria-label': 'Carte du réseau du campus' }, traits, noeuds), panneau, Q.noeud), montrer: Q.montrer };
}
