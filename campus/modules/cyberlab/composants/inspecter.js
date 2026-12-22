// Regarder une image à la loupe et garder n détails. Une pastille par détail : au doigt comme au clavier.
// L'image est un dessin SVG fourni par la mission (donnees.image), jamais un fichier de l'élève.
import { el } from '../../noyau/ui.js';
const dessin = (code, vue) => { const s = new DOMParser().parseFromString(code, 'image/svg+xml').documentElement; if (vue) s.setAttribute('viewBox', vue.join(' ')); return document.importNode(s, true); };
export function inspecter({ etape, reponse, changer, fige }) {
  const d = etape.donnees, n = d.nombre, gardes = (Array.isArray(reponse) ? reponse : []).filter((i) => d.zones.some((z) => z.id === i)), pastilles = new Map(), zone = (id) => d.zones.find((z) => z.id === id); let ouverte = null, marques = {};
  const compte = el('p', { class: 'cyb-compte', role: 'status' }), loupe = el('div', { class: 'cyb-loupe', 'aria-live': 'polite' }), liste = el('ul', { class: 'cyb-gardes', 'aria-label': 'Détails gardés' });
  function basculer(id) { const i = gardes.indexOf(id); marques = {}; if (i >= 0) gardes.splice(i, 1); else if (gardes.length < n) gardes.push(id); changer([...gardes]); maj(); loupe.querySelector('button')?.focus({ preventScroll: true }); }
  function maj() {
    compte.textContent = `Détails gardés : ${gardes.length} sur ${n}`;
    for (const [id, b] of pastilles) { b.setAttribute('aria-pressed', String(id === ouverte)); b.classList.toggle('garde', gardes.includes(id)); b.classList.toggle('ok', marques[id] === true); b.classList.toggle('non', marques[id] === false); b.setAttribute('aria-label', `${zone(id).nom}${gardes.includes(id) ? ', détail gardé' : ''}`); b.textContent = gardes.includes(id) ? '★' : '+'; }
    liste.replaceChildren(...gardes.map((id) => el('li', { class: marques[id] == null ? '' : marques[id] ? 'ok' : 'non' }, `★ ${zone(id).nom}`)));
    if (!ouverte) { loupe.replaceChildren(el('p', { class: 'note' }, 'Touche une pastille + pour regarder un détail.')); return; }
    const z = zone(ouverte), pris = gardes.includes(ouverte), plein = !pris && gardes.length >= n;
    loupe.replaceChildren(el('div', { class: 'cyb-verre' }, dessin(d.image, z.vue)), el('h3', {}, z.nom), el('p', {}, z.vu), fige ? '' : el('button', { type: 'button', class: 'b', disabled: plein, onclick: () => basculer(z.id) }, pris ? 'Enlever ce détail' : plein ? `Tu as déjà ${n} détails : enlèves-en un` : '★ Garder ce détail'));
  }
  const points = d.zones.map((z) => { const b = el('button', { type: 'button', class: 'cyb-pastille', 'data-zone': z.id, onclick: () => { ouverte = z.id; maj(); loupe.scrollIntoView({ block: 'nearest' }); } }); b.style.left = z.x + '%'; b.style.top = z.y + '%'; pastilles.set(z.id, b); return b; });
  maj();
  return { noeud: el('div', {}, el('div', { class: 'cyb-legende' }, el('small', {}, d.legende.qui), el('b', {}, d.legende.texte)), el('div', { class: 'cyb-inspecter' }, el('div', {}, el('div', { class: 'cyb-photo', role: 'group', 'aria-label': d.description }, dessin(d.image), points), compte, liste), loupe)), montrer(details) { marques = Object.fromEntries(details.map((x) => [x.cle, x.juste])); maj(); } };
}
