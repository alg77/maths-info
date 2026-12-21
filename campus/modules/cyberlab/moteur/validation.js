// Logique de validation : fonctions pures, sans affichage ni stockage.
// valider(etape, reponse) => { complet, juste, details: [{ cle, juste, retour }], message }
// Ajouter un type d'activité : une fonction ici, un composant du même nom dans composants/index.js.

const REGLES = {
  /** Classer des éléments. solution : { element: choix }. */
  trier(e, r) {
    const cles = Object.keys(e.solution), complet = cles.every((k) => r?.[k]);
    return { complet, details: complet ? cles.map((k) => ({ cle: k, juste: r[k] === e.solution[k], retour: e.retours[k] })) : [], message: 'Classe tous les messages avant de vérifier.' };
  },
  /** Surligner n passages pertinents. solution : { nombre, pertinents: [ids] } ; tout choix parmi les pertinents convient. */
  surligner(e, r) {
    const l = Array.isArray(r) ? r : [], n = e.solution.nombre;
    return { complet: l.length === n, details: l.length === n ? l.map((k) => ({ cle: k, juste: e.solution.pertinents.includes(k), retour: e.retours[k] })) : [], message: `Surligne exactement ${n} passages.` };
  },
  /** Plusieurs questions à choix unique. solution : { question: reponse }. */
  choisir(e, r) {
    const cles = Object.keys(e.solution), complet = cles.every((k) => r?.[k]);
    return { complet, details: complet ? cles.map((k) => ({ cle: k, juste: r[k] === e.solution[k], retour: e.retours[k]?.[r[k]] })) : [], message: 'Réponds à chaque question avant de vérifier.' };
  },
};
export const TYPES_VALIDES = Object.keys(REGLES);

export function valider(etape, reponse) {
  const regle = REGLES[etape.type]; if (!regle) throw new Error(`Type d'étape inconnu : ${etape.type}`);
  const r = regle(etape, reponse);
  return { ...r, juste: r.complet && r.details.length > 0 && r.details.every((d) => d.juste) };
}
/** Le code du poste est la suite des fragments gagnés. On ne le devine pas : il est écrit dans le carnet. */
export const codeAttendu = (mission) => mission.etapes.map((e) => e.fragment).join('');
export const estBonCode = (mission, saisie) => String(saisie || '').replace(/\D/g, '') === codeAttendu(mission);
