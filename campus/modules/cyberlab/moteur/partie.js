// État d'une partie. Aucun nom, aucun texte libre : seulement des identifiants prévus par la mission et des compteurs.
import { MODES } from './schema.js';
const entier = (x, max = 9999) => Math.max(0, Math.min(max, Math.floor(Number(x) || 0)));
const objet = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const majeure = (v) => String(v || '').split('.')[0];
export const hasardId = () => 'anonyme-' + [...crypto.getRandomValues(new Uint8Array(6))].map((b) => b.toString(16).padStart(2, '0')).join('');

export const nouvellePartie = (mission, { mode = 'entrainement', chrono = false, equipe = 1, reussites = 0 } = {}) => ({
  version: mission.version, mode, chrono, equipe, ecran: mission.libre ? 'tableau' : 'etape', etape: 0, reponses: {}, valides: [], essais: {}, indices: {}, codeEssais: 0,
  debut: new Date().toISOString(), fin: null, secondes: 0, reussites,
});

/** Remet au propre une partie lue dans une sauvegarde ou un passeport : seul ce que la mission connaît est gardé. */
export function relire(mission, x) {
  const p = objet(x); if (!p.version) return null;
  const reussites = entier(p.reussites, 999);
  // Une nouvelle version majeure de la mission repart du début, sans perdre la réussite.
  if (majeure(p.version) !== majeure(mission.version)) return { ...nouvellePartie(mission, { reussites }), ecran: 'accueil' };
  const ids = mission.etapes.map((e) => e.id), parEtape = (o, f) => Object.fromEntries(ids.filter((i) => objet(o)[i] != null).map((i) => [i, f(objet(o)[i])]));
  const valides = []; for (const i of ids) { if (!Array.isArray(p.valides) || !p.valides.includes(i)) { if (mission.libre) continue; break; } valides.push(i); } // étapes dans l'ordre, sans trou, sauf pour un CTF
  const tout = valides.length >= (mission.libre ? mission.seuil : ids.length), fini = tout && !!p.fin, iso = (d) => (typeof d === 'string' && !Number.isNaN(Date.parse(d)) ? new Date(d).toISOString() : null);
  const ecran = fini && ['bilan', 'final'].includes(p.ecran) ? p.ecran : mission.libre ? (['accueil', 'etape'].includes(p.ecran) ? p.ecran : 'tableau') : tout ? 'code' : p.ecran === 'accueil' ? 'accueil' : 'etape';
  const reponse = (r) => (Array.isArray(r) ? r.filter((k) => /^[a-z0-9.-]{1,40}$/.test(k)).slice(0, 12) : Object.fromEntries(Object.entries(objet(r)).filter(([k, v]) => /^[a-z0-9-]{1,40}$/.test(k) && /^[a-z0-9-]{1,40}$/.test(v)).slice(0, 12)));
  return {
    version: mission.version, mode: MODES.includes(p.mode) ? p.mode : 'entrainement', chrono: p.chrono === true, equipe: Math.max(1, entier(p.equipe, 6)), ecran,
    etape: Math.min(entier(p.etape), mission.libre ? ids.length : valides.length, ids.length - 1), reponses: parEtape(p.reponses, reponse), valides, essais: parEtape(p.essais, (n) => entier(n)), indices: parEtape(p.indices, (n) => entier(n, 4)),
    codeEssais: entier(p.codeEssais), ...(p.annonce ? { annonce: reponse(objet(p.annonce)) } : {}), debut: iso(p.debut) || new Date().toISOString(), fin: fini ? iso(p.fin) : null, secondes: entier(p.secondes, 86400), reussites,
  };
}
/** Équipier (1 à n) qui tient le rôle r à l'étape k : chacun change de rôle à chaque étape. */
export const equipier = (r, k, n) => ((r + k) % Math.max(1, n)) + 1;
export const somme = (o) => Object.values(o || {}).reduce((t, x) => t + x, 0);
