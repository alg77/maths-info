// Panneaux du tableau des activités et du journal de bord. Tout texte saisi ailleurs passe par des nœuds texte.
import { el, dialogue } from '../noyau/ui.js';
import { profils, EDITION } from '../noyau/stockage.js';
import * as session from '../identite/session.js';
import { resume, resumeLocal } from '../avancee/suivi.js';
import { ACTIVITES, DOMAINES, FESTIVALS, PALIERS, activite, convient, palierDomaine } from './activites.js';
import * as journal from './journal.js';
import { RECOMPENSES, estGagnee } from './recompenses.js';

const fr = (j) => (j ? j.split('-').reverse().join('/') : '');
const ETATS = { attente: 'en attente de validation', correction: 'correction demandée', validee: 'validée', exposee: 'exposée', archivee: 'archivée', refusee: 'non retenue' };
const retour = () => (EDITION === 'eleves' ? 'index.html' : 'famille.html');
export const lienActivite = (a, detail) => { const p = a.page + (detail ? `${a.page.includes('?') ? '&' : '?'}partie=${detail}` : ''); if (/^(escape\/|sql\.html|poo\.html)/.test(p)) return p + (p.includes('?') ? '&' : '?') + 'retour=' + retour(); return p.startsWith('atelier.html') ? `${p}&retour=${retour()}` : p.startsWith('ateliers/') ? `${p}${p.includes('?') ? '&' : '?'}retour=../../${retour()}` : p; };
const lancer = (a, texte, detail, fort) => el('a', { class: 'imc-b ' + (fort ? 'fort' : ''), href: lienActivite(a, detail), 'data-activite': a.id }, texte);

export function journalCourant() { return journal.lire(session.eleve() ? resume() : resumeLocal()); }
const faite = (m, j) => (j[m.activite]?.palier || 0) >= 2;

/** Tableau des activités : distingue obligatoire, facultatif et loisir. actifs : événements en cours ; conduire(lieu) : guidage 3D. */
export async function tableau({ actifs = [], conduire } = {}) {
  const e = session.eleve(), corps = el('div', {}, 'Chargement…'), d = dialogue({ titre: 'Tableau des activités', sousTitre: '掲示板 · Hall d’accueil', largeur: 760 }, corps);
  let a = null, souci = ''; try { a = await journal.accueil(); } catch (x) { souci = x.message; }
  const j = journalCourant(), ligne = (x, extra, detail, fort) => el('div', { class: 'imc-ligne' }, el('span', { class: 'imc-ico' }, x.icone), el('div', {}, el('b', {}, x.titre), el('small', {}, extra)), j[x.id] ? el('span', { class: 'imc-palier' }, PALIERS[j[x.id].palier]) : null, conduire && x.lieu ? el('button', { class: 'imc-b leger', onclick: () => { d.fermer(); conduire(x.lieu); } }, 'M’y conduire') : null, lancer(x, 'Ouvrir', detail, fort));
  const mission = (m) => { const x = activite(m.activite); if (!x) return null; const det = x.details?.find((y) => y[0] === m.detail)?.[1]; return ligne(x, [det, m.consigne, m.echeance ? `pour le ${fr(m.echeance)}` : '', faite(m, j) ? 'déjà réussie' : ''].filter(Boolean).join(' · ') || x.domaine, m.detail, m.prioritaire); };
  // Hors connexion, le personnage connaît le cycle mais pas la classe précise.
  const collegeLocal = !e && EDITION === 'eleves' && profils.lire('settings', {})?.niveau === 'college';
  const pourProfil = (x) => collegeLocal && x.niveaux
    ? x.niveaux.some((n) => ['6e', '5e', '4e', '3e'].includes(n))
    : convient(x, e?.niveau);
  const miss = a?.missions || [], prio = miss.find((m) => m.prioritaire), de = (t) => miss.filter((m) => m.type === t && m !== prio).map(mission).filter(Boolean), pris = new Set(miss.map((m) => m.activite)), visible = (x) => pourProfil(x) && (!x.evenement || actifs.includes(x.evenement));
  const bloc = (t, l, vide) => (l.length ? el('section', {}, el('h3', {}, t), l) : vide ? el('section', {}, el('h3', {}, t), el('p', { class: 'imc-note' }, vide)) : null);
  corps.replaceChildren(...[
    prio ? el('section', { class: 'imc-prio' }, el('h3', {}, 'À faire maintenant'), mission(prio)) : null,
    bloc('Obligatoire', de('obligatoire'), e ? (prio?.type === 'obligatoire' ? '' : 'Aucune mission obligatoire en ce moment.') : ''), bloc('Facultatif, proposé par Mme Le Guern', de('facultative')),
    bloc('Pour apprendre', ACTIVITES.filter((x) => x.nature === 'apprentissage' && visible(x) && !pris.has(x.id)).map((x) => ligne(x, x.domaine))), bloc('Pour le plaisir', ACTIVITES.filter((x) => x.nature === 'loisir' && visible(x) && !pris.has(x.id)).map((x) => ligne(x, x.domaine))),
    a?.expositions.length ? el('section', {}, el('h3', {}, 'Nouveau au musée'), el('ul', {}, a.expositions.map((o) => el('li', {}, o.titre)))) : null,
    a?.annonces.length ? el('section', {}, el('h3', {}, 'Annonces et clubs'), el('ul', {}, a.annonces.map((x) => el('li', {}, x.genre === 'club' ? 'Club : ' : '', x.texte)))) : null,
    el('section', {}, el('h3', {}, 'Calendrier des festivals'), el('ul', {}, FESTIVALS.map((f) => el('li', {}, `${f.icone} ${f.titre}, ${f.quand}`, actifs.includes(f.id) ? el('b', {}, ' · en ce moment') : '')))),
    souci ? el('p', { class: 'imc-err' }, `Missions indisponibles : ${souci}`) : null, !e && session.estActif() ? el('p', { class: 'imc-note' }, 'Entre avec ta carte élève pour voir les missions de ta classe.') : null].filter(Boolean));
}

/** Journal de bord : huit rubriques. ouvrirOriginal : passeport d'origine (tampons, amitiés, photos). */
export async function carnet({ ouvrirOriginal, ouvrirAtelier } = {}) {
  const e = session.eleve(); let a = null; try { a = await journal.accueil(); } catch { /* hors ligne : partie locale seulement */ }
  const j = journalCourant(), valides = new Map((a?.validations || []).map((v) => [v.activite, v.date])), oeuvres = a?.oeuvres || [], r = session.eleve() ? resume() : null, faits = ACTIVITES.filter((x) => j[x.id]);
  const niveau = (x) => { const p = j[x.id]?.palier || 0; return el('div', { class: 'imc-paliers' }, PALIERS.slice(1).map((t, i) => (i === 2 && !x.maitrise ? null : el('span', { class: p > i ? 'ok' : '' }, t))), session.estActif() ? el('span', { class: valides.has(x.id) ? 'ok prof' : 'prof' }, 'Validé par Mme Le Guern') : null); };
  const vide = (t) => el('p', { class: 'imc-note' }, t), stamps = profils.lire('stamps', {}) || {}, souvenirs = profils.lire('souvenirs', []) || [];
  // Domaines informatiques commencés, déduits des activités
  const domaines = () => { const l = DOMAINES.map((x) => [x, palierDomaine(x.id, j)]).filter(([, p]) => p); return l.length ? el('section', { 'data-domaines': '' }, el('h3', {}, 'Mes domaines informatiques'), l.map(([x, p]) => el('div', { class: 'imc-fiche' }, el('b', {}, `${x.icone} ${x.titre}`), el('div', { class: 'imc-paliers' }, PALIERS.slice(1).map((t, i) => el('span', { class: p > i ? 'ok' : '' }, t))), el('small', {}, x.detail)))) : null; };
  const RUBRIQUES = {
    'Mes apprentissages': () => (faits.length ? faits.map((x) => el('div', { class: 'imc-fiche' }, el('b', {}, `${x.icone} ${x.titre}`), niveau(x), el('small', {}, `Réussite : ${x.reussite}.${x.maitrise ? ` Maîtrise : ${x.maitrise}.` : ''}`))) : vide('Ta première activité apparaîtra ici. Le tableau du hall t’en propose plusieurs.')),
    'Mes compétences': () => { const l = ACTIVITES.filter((x) => x.competence && (j[x.id]?.palier === 3 || valides.has(x.id))); return [vide('Une compétence s’inscrit ici quand elle est maîtrisée ou validée, pas après une simple visite.'), l.map((x) => el('div', { class: 'imc-fiche' }, el('b', {}, x.competence), el('small', {}, valides.has(x.id) ? `Validée par Mme Le Guern le ${fr(valides.get(x.id))}` : `Maîtrisée : ${x.maitrise}`))), domaines()]; },
    'Mes missions': () => (a?.missions.length ? a.missions.map((m) => { const x = activite(m.activite); return x && el('div', { class: 'imc-fiche' }, el('b', {}, `${x.icone} ${x.titre}`), el('small', {}, [m.type, m.consigne, m.echeance && `pour le ${fr(m.echeance)}`, faite(m, j) ? 'réussie' : 'à faire'].filter(Boolean).join(' · ')), lancer(x, 'Ouvrir', m.detail)); }) : vide(e ? 'Aucune mission en ce moment.' : 'Les missions de ta classe demandent une carte élève.')),
    'Mes créations': () => (oeuvres.length ? [oeuvres.map((o) => el('div', { class: 'imc-fiche' }, el('b', {}, o.titre), el('small', {}, `${ETATS[o.statut]}${o.mot ? ` : ${o.mot}` : ''}`))), el('a', { class: 'imc-b', href: 'espace.html?retour=' + retour() }, 'Voir les images')] : vide('Tes lanternes, pixel art et cartes déposés apparaîtront ici.')),
    'Mes festivals': () => { const l = FESTIVALS.filter((f) => j['festival-' + f.id]); return l.length ? l.map((f) => el('div', { class: 'imc-fiche' }, el('b', {}, `${f.icone} ${f.titre}`), el('small', {}, `Participation : ${fr(j['festival-' + f.id].date)} · ${f.origine}`))) : vide('Les festivals auxquels tu participes restent inscrits ici, même une fois terminés.'); },
    'Mes récompenses': () => el('div', { class: 'imc-recomp' }, RECOMPENSES.map((x) => { const ok = estGagnee(x, j, oeuvres); return el('div', { class: ok ? 'ok' : '' }, el('span', {}, x.icone), el('b', {}, x.nom), el('small', {}, ok ? 'gagnée' : x.condition)); })),
    'Mes découvertes': () => [el('p', {}, `Salles visitées : ${Object.keys(stamps).length}. Trésors trouvés : ${(profils.lire('treasures', []) || []).length} sur 6. Mots japonais et coréens : ${(profils.lire('words', []) || []).length}.`), ouvrirOriginal ? el('button', { class: 'imc-b', onclick: () => { d.fermer(); ouvrirOriginal(); } }, 'Ouvrir mes tampons') : null],
    'Mes souvenirs': () => [el('p', {}, souvenirs.length ? `${souvenirs.length} souvenir${souvenirs.length > 1 ? 's' : ''} avec les habitants du campus.` : 'Discute avec les habitants pour créer des souvenirs.'), ouvrirOriginal ? el('button', { class: 'imc-b', onclick: () => { d.fermer(); ouvrirOriginal(); } }, 'Ouvrir mon passeport d’origine') : null],
  };
  if (!session.estActif()) { delete RUBRIQUES['Mes missions']; delete RUBRIQUES['Mes créations']; } // sans compte, elles resteraient vides
  const derniere = profils.lire('sauvegarde', null), zone = el('div', { role: 'tabpanel' }), onglets = el('div', { class: 'imc-onglets', role: 'tablist' });
  const aller = (n) => { [...onglets.children].forEach((b) => b.setAttribute('aria-selected', String(b.textContent === n))); zone.replaceChildren(...[RUBRIQUES[n]()].flat(Infinity).filter(Boolean)); };
  onglets.append(...Object.keys(RUBRIQUES).map((n) => el('button', { type: 'button', role: 'tab', onclick: () => aller(n) }, n)));
  const d = dialogue({ id: 'imcCarnet', titre: e ? `Journal de ${e.prenom}` : 'Mon journal de bord', sousTitre: 'パスポート · Passeport du campus', largeur: 780 }, onglets, zone, window.ouvrirFestival?el('button',{class:'imc-b',onclick:()=>{d.fermer();window.ouvrirFestival()}},'🏮 Festival Matsuri'):null,window.alleeHoshi?el('button',{class:'imc-b',onclick:()=>{d.fermer();window.alleeHoshi()}},'Allée des lanternes'):null,lancer(activite('imagine-create'),'Autres ateliers',null,true), ouvrirAtelier ? el('div', { class: 'imc-rang' }, el('button', { class: 'imc-b', onclick: () => { d.fermer(); ouvrirAtelier(); } }, '🚪 Mon atelier personnel'), window.campusSauvegarde ? el('button', { class: 'imc-b fort', onclick: () => { d.fermer(); import('../identite/passeport.js').then((p) => p.sauvegarder()); } }, '💾 Sauvegarder mon passeport') : null) : null,
    window.campusSauvegarde ? el('p', { class: 'imc-note' }, derniere ? `Dernière sauvegarde : ${fr(derniere)}.` : 'Ton passeport est gardé sur cet appareil seulement. Pense à le sauvegarder.') : null);
  aller('Mes apprentissages');
}
