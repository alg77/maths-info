// Dialogue avec la tâche Python : démarrage à la demande, délai de garde, messages d'erreur en français.
let ouvrier = null, n = 0; const attente = new Map();
function lancer() { ouvrier = new Worker(new URL('./python-ouvrier.js', import.meta.url)); ouvrier.onmessage = ({ data }) => { if (data.fatal) { arreter(data.fatal); return; } const a = attente.get(data.id); if (!a) return; if (data.commence) { clearTimeout(a.charge); a.garde = setTimeout(() => arreter('delai'), 6000); return; } clearTimeout(a.garde); clearTimeout(a.charge); attente.delete(data.id); a.ok(data); }; ouvrier.onerror = () => arreter('panne'); }
function arreter(raison) { ouvrier?.terminate(); ouvrier = null; for (const a of attente.values()) { clearTimeout(a.garde); clearTimeout(a.charge); a.ok(raison === 'delai' ? { resultat: { erreur: 'delai', trace: [], pas: 0 } } : { panne: raison }); } attente.clear(); }
// Chargement : au-delà de 90 secondes, on abandonne et on propose un diagnostic.
export const ATTENTE = { ms: 90000 };
const demander = (x) => new Promise((ok) => { try { if (!ouvrier) lancer(); } catch (e) { ok({ panne: String(e?.message || e) }); return; } const id = ++n, charge = setTimeout(() => arreter('trop long'), ATTENTE.ms); attente.set(id, { ok, charge }); ouvrier.postMessage({ id, ...x }); });
export const preparer = () => demander({});
/** Fichiers de Python, avec leur poids approximatif en Mo. Les télécharger une fois les garde dans le navigateur. */
export const FICHIERS = [['pyodide.js', 0.1], ['pyodide.asm.js', 1.3], ['python_stdlib.js', 3.1], ['pyodide.asm.wasm', 10.1]];
const adresse = (f) => new URL('../../escape/pyodide/' + f, import.meta.url);
/** Télécharge les fichiers en suivant l'avancement (0 à 1). */
export async function telecharger(avance) { const total = FICHIERS.reduce((s, f) => s + f[1], 0); let fait = 0; for (const [f, poids] of FICHIERS) { const r = await fetch(adresse(f)); if (!r.ok || !r.body) throw new Error(f); const l = r.body.getReader(); let recu = 0; for (;;) { const { done, value } = await l.read(); if (done) break; recu += value.length; avance(Math.min(1, (fait + Math.min(poids, recu / 1048576)) / total)); } fait += poids; } avance(1); }
/** Cherche pourquoi Python ne démarre pas. Rend une liste { nom, ok, aide }. */
export async function diagnostic() {
  const l = [{ nom: 'Connexion', ok: navigator.onLine !== false, aide: 'Vérifie le Wi-Fi, puis réessaie.' }, { nom: 'Navigateur', ok: typeof WebAssembly === 'object' && typeof Worker === 'function', aide: 'Mets le navigateur à jour, ou change d’appareil.' }]; let bon = true;
  for (const [f] of FICHIERS) try { const r = await fetch(adresse(f), { method: 'HEAD', cache: 'no-store' }); if (!r.ok) bon = false; } catch { bon = false; }
  l.push({ nom: 'Fichiers de Python', ok: bon, aide: 'Le téléchargement est bloqué ou coupé. Réessaie dans un moment.' }); if (l.every((x) => x.ok)) l.push({ nom: 'Démarrage', ok: false, aide: 'Tout est là, mais Python n’a pas fini de démarrer. Ferme les autres onglets, puis réessaie.' }); return l;
}
const TYPES = { NameError: 'Un nom est inconnu. Vérifie l’orthographe et les majuscules', IndentationError: 'Le décalage des lignes n’est pas bon', TabError: 'Le décalage mélange espaces et tabulations', SyntaxError: 'Python ne comprend pas cette ligne. Vérifie les deux-points, les parenthèses et les guillemets', TypeError: 'Une valeur n’a pas le type attendu, ou il manque quelque chose entre les parenthèses', IndexError: 'Tu demandes un élément qui n’existe pas dans la liste', ZeroDivisionError: 'Division par zéro', RecursionError: 'La fonction s’appelle elle-même sans s’arrêter', UnboundLocalError: 'Une variable est utilisée avant d’avoir une valeur', ValueError: 'Une valeur ne convient pas', ModuleNotFoundError: 'Ce module n’est pas disponible ici', AttributeError: 'Cette opération n’existe pas pour cette valeur' };
/** Même forme de réponse que jouer() dans monde.js, avec en plus instructions et sortie. */
export async function jouerPython(code, grille) {
  const d = await demander({ code, grille }); if (d.panne) return { panne: d.panne }; const r = d.resultat;
  if (!r.erreur) return { ...r.verdict, erreur: null, trace: r.trace, pas: r.pas, instructions: r.instructions, sortie: r.sortie };
  const t = r.erreur === 'robot' ? r.texte : r.erreur === 'delai' ? 'Ton programme ne s’arrête pas. Vérifie la condition de ta boucle.' : `${r.ligne ? `Ligne ${r.ligne} : ` : ''}${TYPES[r.type] || 'Erreur'}. (${r.type}${r.texte ? ` : ${r.texte}` : ''})`;
  return { ok: false, messages: [t], erreur: t, ligne: r.ligne || null, trace: r.trace, pas: r.pas, sortie: r.sortie || '' };
}
