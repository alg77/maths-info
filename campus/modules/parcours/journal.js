// Journal de bord : ce que l'élève a fait, en quatre paliers distincts.
//   1 participation : il a réellement commencé (une visite ne compte pas)
//   2 réussite      : le critère annoncé de l'activité est atteint
//   3 maîtrise      : critère plus exigeant, mesuré par l'activité, quand elle en propose un
//   validé          : décision de l'enseignante, lue sur le serveur, jamais écrite par la page
import * as session from '../identite/session.js';
import { local, profils } from '../noyau/stockage.js';

const cle = () => `imc.journal.${session.eleve()?.id || profils.joueur()}`;
const jour = () => new Date().toISOString().slice(0, 10);
export const brut = () => local.lire(cle(), {});

/** Ajoute ou améliore une entrée. Un palier atteint ne redescend jamais. Retourne true si quelque chose a changé. */
export function noter(id, palier) {
  const j = brut(); if (!(palier >= 1 && palier <= 3) || j[id]?.palier >= palier) return false;
  j[id] = { palier, date: jour() }; local.ecrire(cle(), j);
  if (session.eleve()) import('../avancee/suivi.js').then((a) => a.envoyer());
  return true;
}
/** Journal complet : entrées notées et paliers déduits des activités qui enregistrent déjà leur progression. */
export function lire(resume) {
  const j = { ...brut() }, mieux = (id, p) => { if (p && !(j[id]?.palier >= p)) j[id] = { palier: p, date: j[id]?.date || '' }; };
  const r = resume || {};
  for (const l of ['sql', 'poo']) mieux(l, r[l]?.length >= 10 ? 2 : r[l]?.length ? 1 : 0);
  const p = Object.values(r.escape || {}); mieux('mission-noel', p.some((x) => x.finale) ? 2 : p.length ? 1 : 0);
  for (const [k, a] of Object.entries(r.ateliers || {})) mieux(k, a.fait >= a.total ? 2 : 1);
  return j;
}

// ---- informations du serveur (missions, annonces, validations, œuvres), gardées 2 minutes
let cache = null, qui = null;
export async function accueil(frais = false) {
  const e = session.eleve(); if (!e || !session.estActif()) return null;
  if (!frais && cache && qui === e.id && Date.now() - cache.t < 12e4) return cache.r;
  const r = await session.requete('accueil'); cache = { t: Date.now(), r }; qui = e.id; return r;
}
export const dernierAccueil = () => (cache && qui === session.eleve()?.id ? cache.r : null);
