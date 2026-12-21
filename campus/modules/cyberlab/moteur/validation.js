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
  /** Mot ou nombre à écrire. solution : { texte }, sans accents ni espaces. */
  texte: (e, r) => seule(r?.texte, r?.texte === e.solution.texte, e, 'Écris ta réponse avant de vérifier.'),
  /** Roue de César. solution : { texte } ou, pour casser le code, { cle }. */
  cesar: (e, r) => ('cle' in e.solution ? seule(r?.cle, r?.cle === e.solution.cle, e, 'Tourne la roue avant de vérifier.') : seule(r?.texte, r?.texte === e.solution.texte, e, 'Écris ta réponse avant de vérifier.')),
  /** Barre qui cache le E. solution : { lettre }. */
  frequences: (e, r) => seule(r?.lettre, r?.lettre === e.solution.lettre, e, 'Touche une barre avant de vérifier.'),
  /** Lampes. solution : { cible: '00101010' }. */
  octet(e, r) {
    const cles = Object.keys(e.solution), complet = cles.every((k) => /1/.test(r?.[k] || ''));
    return { complet, details: complet ? cles.map((k) => ({ cle: k, juste: r[k] === e.solution[k], retour: r[k] === e.solution[k] ? e.retours[k] : 'Le total ne donne pas encore ce nombre.' })) : [], message: 'Allume au moins une lampe pour chaque nombre.' };
  },
};
/** Une seule réponse attendue. */
function seule(valeur, juste, e, message) { return { complet: !!valeur, details: valeur ? [{ cle: 'reponse', juste, retour: juste ? e.retours.juste : e.retours.faux }] : [], message }; }
export const TYPES_VALIDES = Object.keys(REGLES);

export function valider(etape, reponse) {
  const regle = REGLES[etape.type]; if (!regle) throw new Error(`Type d'étape inconnu : ${etape.type}`);
  const r = regle(etape, reponse);
  return { ...r, juste: r.complet && r.details.length > 0 && r.details.every((d) => d.juste) };
}
/** Le code du poste est la suite des fragments gagnés. On ne le devine pas : il est écrit dans le carnet. */
export const codeAttendu = (mission) => mission.etapes.map((e) => e.fragment).join('');
export const estBonCode = (mission, saisie) => String(saisie || '').replace(/\D/g, '') === codeAttendu(mission);
