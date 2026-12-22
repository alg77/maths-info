// Tracer une route sur une ou plusieurs cartes : toucher les routeurs un par un. Le total se calcule tout seul.
// Réponse : { carte: 'labo-jardin-cafe' }. Les liaisons possibles sont aussi écrites en texte, pour le clavier et la lecture à voix haute.
import { el } from '../../noyau/ui.js';
const NS = 'http://www.w3.org/2000/svg';
export function routage({ etape, reponse, changer, fige }) {
  const d = etape.donnees, r = { ...(reponse || {}) }, blocs = new Map(), noeud = (id) => d.noeuds.find((n) => n.id === id);
  const carte = (c) => {
    const coupee = (a, b) => !!c.coupe && c.coupe.includes(a) && c.coupe.includes(b), temps = (a, b) => d.liens.find((l) => l.includes(a) && l.includes(b))?.[2], voisins = (id) => d.liens.filter((l) => l.includes(id) && !coupee(l[0], l[1])).map((l) => (l[0] === id ? l[1] : l[0]));
    let route = String(r[c.id] || '').split('-'); if (route[0] !== d.depart || route.some((n, i) => !noeud(n) || route.indexOf(n) !== i || (i && !voisins(route[i - 1]).includes(n)))) route = [d.depart];
    const traits = document.createElementNS(NS, 'svg'), lignes = []; traits.setAttribute('viewBox', '0 0 100 100'); traits.setAttribute('preserveAspectRatio', 'none'); traits.setAttribute('aria-hidden', 'true'); const poser = (e, x, y) => { e.style.setProperty('--x', x + '%'); e.style.top = y + '%'; return e; };
    const etiquettes = d.liens.map(([a, b, t]) => { const A = noeud(a), B = noeud(b), l = document.createElementNS(NS, 'line'); for (const [k, v] of Object.entries({ x1: A.x, y1: A.y, x2: B.x, y2: B.y, 'vector-effect': 'non-scaling-stroke' })) l.setAttribute(k, v); lignes.push([l, a, b]); traits.append(l); return poser(el('span', { class: 'cyb-ms' + (coupee(a, b) ? ' coupee' : ''), 'aria-hidden': 'true' }, coupee(a, b) ? '✂️' : t), (A.x + B.x) / 2, (A.y + B.y) / 2); });
    const boutons = d.noeuds.map((n) => poser(el('button', { type: 'button', class: 'cyb-noeud source', 'data-noeud': n.id, onclick: () => aller(n.id) }, el('span', { 'aria-hidden': 'true' }, n.icone), el('b', {}, n.nom)), n.x, n.y));
    const dit = el('p', { class: 'cyb-compte', role: 'status' }), reculer = el('button', { type: 'button', class: 'b', onclick: () => { route.pop(); noter(); } }, '↩ Reculer'), refaire = el('button', { type: 'button', class: 'b leger', onclick: () => { route = [d.depart]; noter(); } }, 'Recommencer cette carte');
    function noter() { r[c.id] = route.join('-'); bloc.classList.remove('ok', 'non'); changer({ ...r }); maj(); }
    function aller(id) { const ici = route.at(-1); if (fige || id === ici) return; if (route.includes(id)) { route = route.slice(0, route.indexOf(id) + 1); noter(); return; } if (ici === d.arrivee || !voisins(ici).includes(id)) { dit.textContent = ici === d.arrivee ? 'Le paquet est déjà arrivé. Recule pour essayer une autre route.' : `Pas de liaison directe entre ${noeud(ici).nom} et ${noeud(id).nom}${coupee(ici, id) ? ' : elle est coupée' : ''}.`; return; } route.push(id); noter(); }
    function maj() {
      const ici = route.at(-1), total = route.slice(1).reduce((s, n, i) => s + temps(route[i], n), 0), fini = ici === d.arrivee;
      for (const [l, a, b] of lignes) { const i = route.indexOf(a), j = route.indexOf(b); l.setAttribute('class', coupee(a, b) ? 'dehors' : i >= 0 && j >= 0 && Math.abs(i - j) === 1 ? 'prise' : ''); }
      boutons.forEach((b) => { const id = b.dataset.noeud; b.classList.toggle('vue', route.includes(id)); b.classList.toggle('loin', !route.includes(id) && (fini || !voisins(ici).includes(id))); b.setAttribute('aria-pressed', String(id === ici)); b.disabled = fige; });
      const suite = voisins(ici).filter((v) => !route.includes(v)); dit.textContent = fini ? `Arrivé ! ${route.map((n) => noeud(n).nom).join(' → ')} : ${total} ms.` : `${total} ms. Depuis ${noeud(ici).nom}, tu peux aller vers : ${suite.map((v) => `${noeud(v).nom} (${temps(ici, v)} ms)`).join(', ') || 'aucun nouveau routeur, recule'}.`;
      reculer.disabled = refaire.disabled = fige || route.length < 2;
    }
    const bloc = el('div', { class: 'cyb-carte', 'data-carte': c.id }, el('h3', {}, c.titre), el('div', { class: 'cyb-reseau', role: 'group', 'aria-label': c.titre }, traits, etiquettes, boutons), dit, fige ? null : el('div', { class: 'rang' }, reculer, refaire)); blocs.set(c.id, bloc); maj(); return bloc;
  };
  return { noeud: el('div', {}, d.cartes.map(carte), el('p', { class: 'note' }, 'Sur les cartes, chaque nombre est un temps en millisecondes (ms).')), montrer(details) { for (const x of details) { const b = blocs.get(x.cle); b.classList.toggle('ok', x.juste); b.classList.toggle('non', !x.juste); } } };
}
