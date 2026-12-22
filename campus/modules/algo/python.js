// Dialogue avec la tâche Python : démarrage à la demande, délai de garde, messages d'erreur en français.
let ouvrier = null, n = 0; const attente = new Map();
function lancer() { ouvrier = new Worker(new URL('./python-ouvrier.js', import.meta.url)); ouvrier.onmessage = ({ data }) => { const a = attente.get(data.id); if (!a) return; if (data.commence) { a.garde = setTimeout(() => arreter('delai'), 6000); return; } clearTimeout(a.garde); attente.delete(data.id); a.ok(data); }; ouvrier.onerror = () => arreter('panne'); }
function arreter(raison) { ouvrier?.terminate(); ouvrier = null; for (const a of attente.values()) { clearTimeout(a.garde); a.ok(raison === 'delai' ? { resultat: { erreur: 'delai', trace: [], pas: 0 } } : { panne: raison }); } attente.clear(); }
const demander = (x) => new Promise((ok) => { if (!ouvrier) lancer(); const id = ++n; attente.set(id, { ok }); ouvrier.postMessage({ id, ...x }); });
export const preparer = () => demander({});
const TYPES = { NameError: 'Un nom est inconnu. Vérifie l’orthographe et les majuscules', IndentationError: 'Le décalage des lignes n’est pas bon', TabError: 'Le décalage mélange espaces et tabulations', SyntaxError: 'Python ne comprend pas cette ligne. Vérifie les deux-points, les parenthèses et les guillemets', TypeError: 'Une valeur n’a pas le type attendu, ou il manque quelque chose entre les parenthèses', IndexError: 'Tu demandes un élément qui n’existe pas dans la liste', ZeroDivisionError: 'Division par zéro', RecursionError: 'La fonction s’appelle elle-même sans s’arrêter', UnboundLocalError: 'Une variable est utilisée avant d’avoir une valeur', ValueError: 'Une valeur ne convient pas', ModuleNotFoundError: 'Ce module n’est pas disponible ici', AttributeError: 'Cette opération n’existe pas pour cette valeur' };
/** Même forme de réponse que jouer() dans monde.js, avec en plus instructions et sortie. */
export async function jouerPython(code, grille) {
  const d = await demander({ code, grille }); if (d.panne) return { panne: d.panne }; const r = d.resultat;
  if (!r.erreur) return { ...r.verdict, erreur: null, trace: r.trace, pas: r.pas, instructions: r.instructions, sortie: r.sortie };
  const t = r.erreur === 'robot' ? r.texte : r.erreur === 'delai' ? 'Ton programme ne s’arrête pas. Vérifie la condition de ta boucle.' : `${r.ligne ? `Ligne ${r.ligne} : ` : ''}${TYPES[r.type] || 'Erreur'}. (${r.type}${r.texte ? ` : ${r.texte}` : ''})`;
  return { ok: false, messages: [t], erreur: t, ligne: r.ligne || null, trace: r.trace, pas: r.pas, sortie: r.sortie || '' };
}
