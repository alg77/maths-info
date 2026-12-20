// Avancée de l'élève connecté : lit ce que les activités enregistrent déjà sur l'appareil (elles ne sont pas modifiées)
// et en envoie un résumé à la collecte. Ni les réponses, ni le code, ni les requêtes ne sont transmis.
import * as session from '../identite/session.js';
import * as journal from '../parcours/journal.js';
import { local, onglet, profils } from '../noyau/stockage.js';

export const TOTAUX = { sql: 64, poo: 45 };
export const MISSIONS = { 'christmas-maths-5e': 'Mission Noël 5e', 'christmas-maths-4e': 'Mission Noël 4e', 'christmas-nsi-premiere': 'Mission Noël 1re NSI', 'christmas-nsi-terminale': 'Mission Noël Terminale NSI' };

const reduit = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Les deux labos gèrent déjà plusieurs élèves par appareil, chacun avec sa propre écriture.
const LABOS = {
  sql: { prefixe: 'imagine-sql.v1.', qui: 'who', espace: (nom) => `u.${reduit(nom)}.`, commun: (k) => !/^(u\.|who|whoList|zoom|theme|base|vuProf|aide|entrOuvert)/.test(k) },
  poo: { prefixe: 'imagine-poo.v1.', qui: 'user', espace: (nom) => `u:${nom}:`, commun: (k) => !/^(u:|user|zoom)/.test(k) },
};
const nomLabo = (e) => `${e.prenom} ${e.classe}`;

/** À la connexion : ouvre chaque labo au nom de l'élève. */
export function ouvrirLabos(e, { longue }) {
  for (const l of Object.values(LABOS)) {
    const actuel = local.lire(l.prefixe + l.qui, '');
    if (longue && actuel) continue;                       // son iPad : il garde le nom et le travail déjà en place
    if (longue) {                                         // son iPad, sans nom : son travail « commun » lui est rattaché
      const p = l.prefixe + l.espace(nomLabo(e));
      for (const k of local.cles()) {
        if (!k.startsWith(l.prefixe)) continue; const court = k.slice(l.prefixe.length);
        if (l.commun(court) && local.lire(p + court) == null) local.ecrire(p + court, local.lire(k));
      }
    }
    local.ecrire(l.prefixe + l.qui, nomLabo(e));
  }
}
export function fermerLabos(e) { for (const l of Object.values(LABOS)) if (local.lire(l.prefixe + l.qui) === nomLabo(e)) local.ecrire(l.prefixe + l.qui, ''); }

function reussisLabo(nom, e, longue) {
  const l = LABOS[nom], qui = local.lire(l.prefixe + l.qui, '');
  if (!qui || (!longue && qui !== nomLabo(e))) return [];  // PC partagé : jamais le travail d'un autre
  const d = local.lire(l.prefixe + l.espace(qui) + 'done', []); return Array.isArray(d) ? d.map(String) : [];
}
function partie(scenario, { longue, depuis }) {
  const s = local.lire(`sakura-escape:${scenario}:save`); if (!s?.missions) return null;
  if (!longue && !(Date.parse(s.createdAt) >= depuis - 1000)) return null; // partie commencée avant sa connexion
  const enigmes = Object.values(s.missions).flatMap((m) => Object.values(m?.puzzles || {})), prevues = Object.values(s.config?.missions || {}).filter((m) => m.enabled && m.mandatory).length;
  const r = { cristaux: s.inventory?.crystals?.length || 0, total: prevues || 7, enigmes: enigmes.filter((p) => p.status === 'done').length, essais: enigmes.reduce((t, p) => t + (p.attempts || 0), 0), indices: enigmes.reduce((t, p) => t + (p.hints || 0), 0), minutes: Math.round((s.elapsed || 0) / 60), finale: !!s.final?.done };
  return r.essais || r.cristaux || r.enigmes ? r : null;
}

/** Résumé de l'avancée de l'élève connecté, ou null. */
export function resume() {
  const s = session.details(); if (!s) return null;
  const e = s.eleve, escape = {};
  for (const k of Object.keys(MISSIONS)) { const p = partie(k, s); if (p) escape[k] = p; }
  const profil = local.lire('campusE.profiles', []).find((p) => p.eleve === e.id), lire = (n, d) => (profil ? local.lire(`campusE.p.${profil.id}.${n}`, d) : d);
  const ateliers = {}; for (const k of local.cles()) if (k.startsWith('imc.progres.') && k.endsWith('.' + e.id)) ateliers[k.split('.')[2]] = local.lire(k);
  const base = { ateliers, sql: reussisLabo('sql', e, s.longue), poo: reussisLabo('poo', e, s.longue), escape, salles: Object.keys(lire('stamps', {}) || {}), tresors: (lire('treasures', []) || []).length, enigmes: (lire('enigmes', []) || []).length, python: (lire('py', []) || []).length };
  return { ...base, journal: journal.lire(base) };
}

/** Même résumé pour un personnage sans connexion. Rien n'est envoyé. Les labos et Sakura Escape, communs à l'appareil, ne comptent que s'ils sont bien à lui. */
export function resumeLocal() {
  const liste = profils.liste(), p = liste.find((x) => x.id === profils.actif()); if (!p) return null; const seul = liste.length === 1, qui = profils.joueur(), ateliers = {}, escape = {};
  for (const k of local.cles()) if (k.startsWith('imc.progres.') && k.endsWith('.' + qui)) ateliers[k.split('.')[2]] = local.lire(k);
  if (seul) for (const k of Object.keys(MISSIONS)) { const x = partie(k, { longue: false, depuis: p.created || 0 }); if (x) escape[k] = x; }
  const labo = (n) => { const l = LABOS[n], nom = local.lire(l.prefixe + l.qui, ''); return seul || (nom && reduit(nom) === reduit(p.name)) ? reussisLabo(n, null, true) : []; };
  return { ateliers, escape, sql: labo('sql'), poo: labo('poo') };
}
/** Travail des labos gardé sur l'appareil : { sql: { qui, donnees }, poo }. nom : seulement si le labo est à ce nom. */
export function lireLabos(nom) {
  const r = {}; for (const [n, l] of Object.entries(LABOS)) { const qui = local.lire(l.prefixe + l.qui, ''); if (!qui || (nom != null && reduit(qui) !== reduit(nom))) continue; const p = l.prefixe + l.espace(qui), donnees = {}; for (const k of local.cles()) if (k.startsWith(p)) donnees[k.slice(p.length)] = local.lire(k); if (Object.keys(donnees).length) r[n] = { qui, donnees }; } return r;
}
/** Remet le travail des labos en place sans rien effacer : les exercices réussis s'additionnent. */
export function remettreLabos(labos) {
  for (const [n, l] of Object.entries(LABOS)) { const x = labos?.[n]; if (!x) continue; const p = l.prefixe + l.espace(x.qui); for (const [k, v] of Object.entries(x.donnees)) { const ici = local.lire(p + k); if (ici == null) local.ecrire(p + k, v); else if (k === 'done' && Array.isArray(ici) && Array.isArray(v)) local.ecrire(p + k, [...new Set([...ici, ...v])]); } if (!local.lire(l.prefixe + l.qui, '')) local.ecrire(l.prefixe + l.qui, x.qui); }
}

let enCours = null;
/** Envoie le résumé s'il a changé. Sans réseau, rien n'est perdu : l'envoi suivant contient tout. */
export function envoyer() {
  if (enCours) return enCours;
  const s = session.details(), r = s && resume(); if (!r) return Promise.resolve(false);
  const texte = JSON.stringify(r), cle = 'imc.avancee.' + s.eleve.id; if (onglet.lire(cle) === texte) return Promise.resolve(false);
  if (!r.sql.length && !r.poo.length && !Object.keys(r.escape).length && !r.salles.length && !Object.keys(r.ateliers).length && !Object.keys(r.journal).length) return Promise.resolve(false);
  return (enCours = session.requete('avancee.ecrire', { resume: r }).then(() => { onglet.ecrire(cle, texte); return true; }).catch(() => false).finally(() => { enCours = null; }));
}
let lance = false;
export function suivre() {
  if (lance || !session.estActif()) return; lance = true;
  // décalage au hasard : toute une classe n'écrit pas à la même seconde
  setTimeout(() => { envoyer(); setInterval(() => { if (!document.hidden) envoyer(); }, 60000); }, 3000 + Math.random() * 12000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) envoyer(); });
}
