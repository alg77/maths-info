// Surligneur : chaque passage est un bouton, utilisable au doigt comme au clavier.
import { el } from '../../noyau/ui.js';
import { lettre } from './message.js';
export function surligner({ etape, reponse, changer, fige }) {
  const { messages } = etape.donnees, n = etape.solution.nombre, choisis = [...(reponse || [])], boutons = new Map(), compte = el('p', { class: 'cyb-compte', role: 'status' });
  const maj = () => { for (const [id, b] of boutons) b.setAttribute('aria-pressed', String(choisis.includes(id))); compte.textContent = `Passages surlignés : ${choisis.length} sur ${n}`; };
  const passage = (id, texte) => {
    const b = el('button', { type: 'button', class: 'cyb-passage', 'data-passage': id, disabled: fige, onclick: () => {
      const i = choisis.indexOf(id); if (i >= 0) choisis.splice(i, 1); else if (choisis.length < n) choisis.push(id); else { compte.textContent = `Tu as déjà ${n} passages. Touche un passage surligné pour l’enlever.`; return; }
      b.classList.remove('ok', 'non'); changer([...choisis]); maj();
    } }, texte); boutons.set(id, b); return b;
  };
  const noeud = el('div', {}, compte, el('div', { class: 'cyb-paire' }, messages.map((m) => lettre(m, passage)))); maj();
  return { noeud, montrer(details) { for (const b of boutons.values()) b.classList.remove('ok', 'non'); for (const d of details) boutons.get(d.cle)?.classList.add(d.juste ? 'ok' : 'non'); } };
}
