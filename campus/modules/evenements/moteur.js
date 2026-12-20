// Moteur des saisons et événements : installe ce qui doit être visible, retire ce qui ne l'est plus.
// Réévalué toutes les 5 minutes : un campus resté ouvert le soir du 6 janvier range Noël tout seul à minuit.
import config from '../config.js';
import registre from './registre.js';
import { evenementsActifs, jourParis } from '../noyau/calendrier.js';
import { creerMonde } from '../noyau/monde.js';
import { EDITION } from '../noyau/stockage.js';

const FORMAT_JOUR = /^\d{4}-\d{2}-\d{2}$/;

/** Aperçu par l'adresse : ?evenement=noel (ou ?noel, l'ancienne écriture) et ?date=2026-12-24 */
export function lireApercu(recherche) {
  const p = new URLSearchParams(recherche);
  const forces = (p.get('evenement') || '').split(',').map((x) => x.trim()).filter(Boolean);
  if (p.has('noel')) forces.push('noel');
  return { forces, jour: FORMAT_JOUR.test(p.get('date') || '') ? p.get('date') : null };
}

export function demarrerEvenements(C, outils) {
  const installes = new Map(), apercu = lireApercu(location.search);
  const site = config.evenements || {};
  let reglages = site, dates = {};

  async function installer(evenement) {
    const monde = creerMonde(C, evenement.id), fiche = { monde, demonter: null, annule: false };
    installes.set(evenement.id, fiche);
    try {
      const module = await evenement.charger();
      if (fiche.annule) return;
      fiche.demonter = (await module.installer({ ...outils, evenement, monde, edition: EDITION })) || null;
      if (fiche.annule) ranger(fiche);
    } catch (e) { console.warn(`[campus:${evenement.id}] événement non installé`, e); ranger(fiche); }
  }
  function ranger(fiche) { fiche.annule = true; try { fiche.demonter?.(); } catch (e) { console.warn('[campus] démontage', e); } fiche.demonter = null; fiche.monde.ranger(); }

  function evaluer() {
    const actifs = evenementsActifs(registre, { jour: apercu.jour || jourParis(), edition: EDITION, forces: apercu.forces, reglages, dates });
    const ids = new Set(actifs.map((e) => e.id));
    for (const [id, fiche] of installes) if (!ids.has(id)) { installes.delete(id); ranger(fiche); }
    for (const e of actifs) if (!installes.has(e.id)) installer(e);
  }
  evaluer(); setInterval(evaluer, 5 * 60 * 1000);
  return { evaluer, reglerDepuisProf(r, d) { dates = d || {}; reglages = { ...site, ...Object.fromEntries(Object.entries(r || {}).filter(([, v]) => v !== 'auto')) }; evaluer(); }, get actifs() { return [...installes.keys()]; } };
}
