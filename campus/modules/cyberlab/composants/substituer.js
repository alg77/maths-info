// Substitution : l'élève associe chaque lettre secrète à une lettre claire, et le texte se dévoile au fur et à mesure.
import { el } from '../../noyau/ui.js';
import { ALPHABET, compter } from '../moteur/cesar.js';
export function substituer({ etape, reponse, changer, fige }) {
  const { message, aides = {}, frequences } = etape.donnees, n = compter(message), utiles = [...ALPHABET].filter((c) => n[c]);
  const table = [...(/^[a-z-]{26}$/.test(reponse?.table || '') ? reponse.table : '-'.repeat(26))]; for (const [k, v] of Object.entries(aides)) table[ALPHABET.indexOf(k)] = v.toLowerCase();
  const clair = el('p', { class: 'cyb-message clair cyb-devoile', 'aria-live': 'off' }), dit = el('p', { class: 'cyb-compte', role: 'status' }), cases = new Map();
  const dessiner = () => {
    clair.replaceChildren(...message.split(' ').map((mot) => el('span', { class: 'cyb-mot' }, [...mot].map((c) => { const i = ALPHABET.indexOf(c), v = i < 0 ? c : table[i]; return el('span', { class: v === '-' ? 'trou' : '' }, v === '-' ? '·' : v.toUpperCase(), el('small', {}, c)); }))));
    const doubles = utiles.map((c) => table[ALPHABET.indexOf(c)]).filter((v, i, l) => v !== '-' && l.indexOf(v) !== i); dit.textContent = doubles.length ? `La lettre ${doubles[0].toUpperCase()} est utilisée deux fois : l’une des deux est à changer.` : `Lettres trouvées : ${utiles.filter((c) => table[ALPHABET.indexOf(c)] !== '-').length} sur ${utiles.length}`;
  };
  const grille = el('div', { class: 'cyb-grille-lettres', role: 'group', 'aria-label': 'Table de correspondance' }, (frequences ? [...utiles].sort((a, b) => n[b] - n[a]) : utiles).map((c) => {
    const i = ALPHABET.indexOf(c), x = el('input', { type: 'text', maxlength: 1, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', disabled: fige || c in aides, value: table[i] === '-' ? '' : table[i].toUpperCase(), 'aria-label': `Lettre claire pour ${c}, vue ${n[c]} fois`, onfocus: () => x.select(), oninput: () => { const v = x.value.normalize('NFD').replace(/[^a-z]/gi, '').slice(0, 1).toLowerCase(); x.value = v.toUpperCase(); table[i] = v || '-'; clair.classList.remove('ok', 'non'); changer({ table: table.join('') }); dessiner(); } });
    const l = el('label', { class: c in aides ? 'aide' : '' }, el('b', {}, c), x, el('small', {}, `${n[c]}×`)); cases.set(c, l); return l;
  })); dessiner();
  return {
    noeud: el('div', {}, el('h3', {}, 'Message secret'), el('p', { class: 'cyb-message' }, message), el('h3', {}, 'Ce que tu as trouvé'), clair, dit, el('h3', {}, frequences ? 'Table de correspondance, de la lettre la plus fréquente à la plus rare' : 'Table de correspondance'), el('p', { class: 'note' }, 'En haut, la lettre secrète. Dans la case, écris la lettre claire.'), grille),
    montrer(d) { clair.classList.toggle('ok', !!d[0]?.juste); clair.classList.toggle('non', !d[0]?.juste); },
  };
}
