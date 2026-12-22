// Logique de validation : fonctions pures, sans affichage ni stockage.
// valider(etape, reponse) => { complet, juste, details: [{ cle, juste, retour }], message }
// Ajouter un type d'activité : une fonction ici, un composant du même nom dans composants/index.js.

import { empreinte } from './codages.js';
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
  /** Garder n détails d'une image. solution : { nombre, pertinents }, comme pour surligner. */
  inspecter: (e, r) => ({ ...REGLES.surligner(e, r), message: `Garde ${e.solution.nombre} détails avant de vérifier.` }),
  /** Plusieurs questions à choix unique. solution : { question: reponse }. */
  choisir(e, r) {
    const cles = Object.keys(e.solution), complet = cles.every((k) => r?.[k]);
    return { complet, details: complet ? cles.map((k) => ({ cle: k, juste: r[k] === e.solution[k], retour: e.retours[k]?.[r[k]] })) : [], message: 'Réponds à chaque question avant de vérifier.' };
  },
  /** Carte du réseau : ouvrir toutes les sources, puis répondre. solution : { question: reponse }. */
  'carte-reseau'(e, r) {
    if (Object.keys(e.donnees.sources).some((s) => !r?.['vu-' + s])) return { complet: false, details: [], message: 'Ouvre les trois sources avant de répondre.' };
    return REGLES.choisir(e, r);
  },
  /** Ordre exact. solution : [ids]. */
  chronologie(e, r) {
    const l = Array.isArray(r) ? r : [], complet = l.length === e.solution.length;
    return { complet, details: complet ? e.solution.map((k, i) => ({ cle: k, juste: l[i] === k, retour: e.retours[k] })) : [], message: 'Déplace les événements avant de vérifier.' };
  },
  /** Ranger des phrases. solution : { phrase: categorie }. */
  classer: (e, r) => ({ ...REGLES.trier(e, r), message: 'Range toutes les phrases avant de vérifier.' }),
  /** Plan d'action : bon nombre, aucune action exclue, contraintes d'ordre. solution : { exclues, avant: [[a, b]] }. */
  prioriser(e, r) {
    const l = Array.isArray(r) ? r : [], n = e.donnees.nombre, complet = l.length === n; if (!complet) return { complet, details: [], message: `Choisis ${n} actions pour ton plan.` };
    const mauvaises = e.solution.exclues.filter((k) => l.includes(k)), ordre = mauvaises.length ? [] : e.solution.avant.filter(([a, b]) => l.indexOf(a) > l.indexOf(b)).map((x) => x.join('-')), k = [...mauvaises, ...ordre];
    return { complet, details: k.length ? k.map((c) => ({ cle: c, juste: false, retour: e.retours[c] })) : [{ cle: 'plan', juste: true, retour: e.retours.juste }] };
  },
  /** Routes à tracer. solution : { carte: 'a-b-c' }, la plus rapide ; retours : { carte: [juste, faux] }. */
  routage(e, r) {
    const cles = Object.keys(e.solution), complet = cles.every((k) => String(r?.[k] || '').split('-').at(-1) === e.donnees.arrivee && r[k] !== e.donnees.arrivee);
    return { complet, details: complet ? cles.map((k) => ({ cle: k, juste: r[k] === e.solution[k], retour: e.retours[k][r[k] === e.solution[k] ? 0 : 1] })) : [], message: 'Amène le paquet jusqu’à l’arrivée sur chaque carte.' };
  },
  /** Mot ou nombre à écrire. solution : { texte }, sans accents ni espaces. */
  texte: (e, r) => seule(r?.texte, r?.texte === e.solution.texte, e, 'Écris ta réponse avant de vérifier.'),
  /** Roue de César. solution : { texte } ou, pour casser le code, { cle }. */
  cesar: (e, r) => ('cle' in e.solution ? seule(r?.cle, r?.cle === e.solution.cle, e, 'Tourne la roue avant de vérifier.') : seule(r?.texte, r?.texte === e.solution.texte, e, 'Écris ta réponse avant de vérifier.')),
  /** Barre qui cache le E. solution : { lettre }. */
  frequences: (e, r) => seule(r?.lettre, r?.lettre === e.solution.lettre, e, 'Touche une barre avant de vérifier.'),
  /** Réponse écrite. solution : { texte }, une liste { textes }, ou { empreinte } quand la réponse ne doit pas se lire dans le code. */
  saisie: (e, r) => seule(r?.texte, 'empreinte' in e.solution ? empreinte(r?.texte || '') === e.solution.empreinte : (e.solution.textes || [e.solution.texte]).includes(r?.texte), e, 'Écris ta réponse avant de vérifier.'),
  calques: (e, r) => REGLES.saisie(e, r),
  /** Table de correspondance. solution : { clair }. Seules les lettres présentes dans le message comptent. */
  substituer(e, r) {
    const table = (r?.table || '').toUpperCase(), aides = e.donnees.aides || {}, lu = [...e.donnees.message].map((c) => aides[c] || (/[A-Z]/.test(c) ? table[c.charCodeAt(0) - 65] || '-' : c)).join('');
    return seule(!lu.includes('-'), lu === e.solution.clair, e, 'Il reste des lettres à trouver.');
  },
  /** Lignes d'un code source. solution : { nombre, pertinents }. */
  source: (e, r) => ({ ...REGLES.surligner(e, r), message: e.solution.nombre > 1 ? `Choisis ${e.solution.nombre} lignes avant de vérifier.` : 'Choisis une ligne avant de vérifier.' }),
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
