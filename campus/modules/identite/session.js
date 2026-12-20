// Session de l'élève. Par défaut elle s'arrête avec l'onglet (PC partagés du lycée) ;
// « Rester connecté » la garde 120 jours sur un iPad personnel. Le code lui-même n'est jamais enregistré.
import config from '../config.js';
import { demander, ErreurServeur } from './transport.js';
import { local, onglet } from '../noyau/stockage.js';

const CLE = 'imc.session';
const boite = () => (onglet.lire(CLE) ? onglet : local);
const lue = () => config.serveur ? onglet.lire(CLE) || local.lire(CLE) : null;
const ecoute = new Set();
const prevenir = () => ecoute.forEach((f) => { try { f(eleve()); } catch (e) { console.warn(e); } });

export const estActif = () => !!config.serveur;
/** { id, prenom, classe, nomClasse, niveau } ou null */
export const eleve = () => lue()?.eleve || null;
/** { eleve, longue, depuis } ou null */
export const details = () => { const s = lue(); return s ? { eleve: s.eleve, longue: !!s.longue, depuis: s.depuis || 0 } : null; };
export const surChangement = (f) => { ecoute.add(f); return () => ecoute.delete(f); };

export async function connecter(code, { longue = false } = {}) {
  const d = await demander(config.serveur, { action: 'connexion', code, longue });
  onglet.effacer(CLE); local.effacer(CLE);
  (longue ? local : onglet).ecrire(CLE, { ...d, longue, depuis: Date.now() });
  const { ouvrirLabos } = await import('../avancee/suivi.js'); ouvrirLabos(d.eleve, { longue }); prevenir(); return d.eleve;
}
export async function deconnecter() {
  const e = eleve();
  if (e) { const a = await import('../avancee/suivi.js'); await a.envoyer(); a.fermerLabos(e); onglet.effacer('imc.avancee.' + e.id); }
  if (e) for (const k of local.cles()) if (/^imc\.(progres|journal|depot)\./.test(k) && k.endsWith('.' + e.id)) local.effacer(k);
  if (e) for (const k of local.cles()) { // sur un PC partagé, rien ne doit rester… sauf un travail qui n'a pas pu partir
    if (!k.startsWith('imc.atelier.') || !k.endsWith('.' + e.id)) continue;
    const s = local.lire(k);
    if (s?.aEnvoyer) { try { await requete('espace.ecrire', { atelier: k.split('.')[2], donnees: { schema: s.schema, date: s.date, donnees: s.donnees } }); } catch { continue; } }
    local.effacer(k);
  }
  onglet.effacer(CLE); local.effacer(CLE); prevenir();
}
/** Requête au nom de l'élève connecté. Une session refusée est refermée. */
export async function requete(action, donnees = {}) {
  const s = lue(); if (!s) throw new ErreurServeur('session', 'Connecte-toi avec ton code.');
  try { return await demander(config.serveur, { ...donnees, action, jeton: s.jeton }); }
  catch (e) { if (e.code === 'session') { boite().effacer(CLE); prevenir(); } throw e; }
}
/** Réglages publics (événements, ateliers ouverts), gardés 10 minutes. */
export async function reglagesPublics() {
  if (!config.serveur) return { evenements: {}, ateliers: {} };
  const g = onglet.lire('imc.reglages');
  if (g && Date.now() - g.t < 6e5) return g.r;
  const r = await demander(config.serveur, { action: 'reglages' }, { delai: 12000, essais: 2 }); onglet.ecrire('imc.reglages', { t: Date.now(), r }); return r;
}
