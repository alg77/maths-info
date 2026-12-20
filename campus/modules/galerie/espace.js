// Page « Mon espace » : ateliers ouverts, créations de l'élève, galerie de la classe, galerie du campus.
import {profils} from '../noyau/stockage.js';
import * as session from '../identite/session.js';
import { formulaire } from '../identite/panneau.js';
import { el, dialogue } from '../noyau/ui.js';
import { resume, suivre, envoyer, TOTAUX, MISSIONS } from '../avancee/suivi.js';
import { activite } from '../parcours/activites.js';
import * as journal from '../parcours/journal.js';
import { lienActivite, carnet } from '../parcours/panneaux.js';
import ateliers, { ateliersOuverts } from '../ateliers/registre.js';

const $ = (id) => document.getElementById(id), contenu = $('contenu');
const ETATS = { attente: 'en attente de validation', correction: 'correction demandée', validee: 'validée, visible par toi seul', exposee: 'exposée', archivee: 'archivée', refusee: 'non retenue' };
const nomAtelier = (id) => ateliers.find((a) => a.id === id)?.titre || id;
const date = (d) => { const x = new Date(d); return isNaN(x) ? '' : x.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }); };
// retour : uniquement vers une page voisine du campus, jamais vers une autre adresse
const retour = new URLSearchParams(location.search).get('retour'); if (/^[a-z0-9-]+\.html$/.test(retour || '')) $('retour').href = retour;
$('sortir').onclick = () => session.deconnecter();
session.surChangement(() => dessiner());
let vue = 'miennes', tour = 0;

function dessiner() {
  const e = session.eleve(); tour++;
  $('sortir').hidden = !e; $('qui').textContent = e ? `${e.prenom} · ${e.nomClasse}` : 'Imagine Campus';
  if (!session.estActif()) { contenu.replaceChildren(el('div', { class: 'vide' }, 'Espace local · les créations restent sur cet appareil.',el('p',{},profils.liste().some(p=>p.id===profils.actif())?el('a',{class:'imc-b fort',href:lienActivite(activite('imagine-create'))},'Mes ateliers et mon musée privé'):el('a',{class:'imc-b',href:$('retour').href},'Choisir mon personnage')))); return; }
  if (!e) { contenu.replaceChildren(el('div', { class: 'carte' }, formulaire(async () => {}))); return; }
  const zone = el('div', { id: 'zone', role: 'tabpanel', 'aria-live': 'polite' });
  contenu.replaceChildren(el('div', { class: 'onglets', role: 'tablist' }, [['miennes', 'Mes créations'], ['classe', 'Galerie de ma classe'], ['campus', 'Galerie du campus']].map(([id, t]) =>
    el('button', { class: 'imc-b', type: 'button', role: 'tab', 'aria-selected': String(vue === id), onclick: () => { vue = id; dessiner(); } }, t))), zone);
  const n = tour;
  if (vue === 'miennes') missions(zone, n);
  if (vue === 'miennes') zone.before(avancee());
  if (vue === 'miennes') session.reglagesPublics().then((r) => {
    const l = ateliersOuverts(ateliers, r.ateliers, e.classe); if (n !== tour || !l.length) return;
    zone.before(el('div', { class: 'onglets' }, l.map((a) => el('a', { class: 'imc-b fort', href: a.page + (a.page.includes('?') ? '&' : '?') + (a.page.startsWith('atelier.html') ? 'retour=espace.html' : 'retour=../../espace.html') }, `${a.icone} ${a.titre}`))));
  }).catch(() => {});
  page(zone, 0, n);
}

/** Mode séance : l'activité prioritaire d'abord, puis les missions obligatoires et facultatives. */
async function missions(zone, n) {
  let a; try { a = await journal.accueil(); } catch { return; } if (n !== tour) return;
  const bloc = el('section', { class: 'missions' }), j = journal.lire(resume()), carte = (m) => { const x = activite(m.activite); if (!x) return null; const det = x.details?.find((d) => d[0] === m.detail)?.[1], lien = lienActivite(x, m.detail).replace(/retour=[^&]*/, 'retour=../../espace.html'); return el('a', { class: 'mission' + (m.prioritaire ? ' prio' : ''), href: lien }, el('span', {}, x.icone), el('div', {}, el('b', {}, m.prioritaire ? `À faire maintenant : ${x.titre}` : x.titre), el('small', {}, [m.type, det, m.consigne, m.echeance && `pour le ${m.echeance.split('-').reverse().join('/')}`, j[x.id]?.palier >= 2 && 'déjà réussie'].filter(Boolean).join(' · ')))); };
  bloc.append(...[...a.missions].sort((x, y) => Number(!!y.prioritaire) - Number(!!x.prioritaire) || (x.type === 'obligatoire' ? -1 : 1)).map(carte).filter(Boolean), ...a.annonces.map((x) => el('p', { class: 'annonce' }, x.genre === 'club' ? 'Club : ' : '', x.texte)), el('button', { class: 'imc-b', type: 'button', onclick: () => carnet() }, '📖 Mon journal de bord')); contenu.prepend(bloc);
}

function avancee() {
  const r = resume() || {}, l = [];
  for (const [k, p] of Object.entries(r.escape || {})) l.push(`${MISSIONS[k]}, cristaux : ${p.cristaux} sur ${p.total}${p.finale ? ', mission accomplie ⭐' : ''}`);
  if (r.sql?.length) l.push(`Laboratoire SQL, exercices réussis : ${r.sql.length} sur ${TOTAUX.sql}`);
  if (r.poo?.length) l.push(`Laboratoire POO, exercices réussis : ${r.poo.length} sur ${TOTAUX.poo}`);
  for (const [k, p] of Object.entries(r.ateliers || {})) l.push(`${nomAtelier(k)} : étape ${p.fait} sur ${p.total}`);
  if (r.enigmes) l.push(`Énigmes de maths : ${r.enigmes}`);
  if (r.salles?.length) l.push(`Salles visitées : ${r.salles.length}`);
  return l.length ? el('div', { class: 'vide avancee' }, el('b', {}, 'Mon avancée sur cet appareil'), el('ul', {}, l.map((t) => el('li', {}, t)))) : '';
}

async function page(zone, p, n) {
  const attente = el('p', {}, 'Chargement…'); zone.append(attente);
  try {
    const r = await (vue === 'miennes' ? session.requete('oeuvres.miennes', { page: p }) : session.requete('galerie', { portee: vue, page: p }));
    if (n !== tour) return;
    attente.remove();
    if (!r.total) { zone.append(el('div', { class: 'vide' }, vue === 'miennes' ? 'Tes créations apparaîtront ici dès que tu en déposeras une depuis un atelier.' : 'Aucune création n’est encore exposée ici.')); return; }
    const grille = zone.querySelector('.oeuvres') || zone.appendChild(el('div', { class: 'oeuvres' }));
    for (const o of r.oeuvres) grille.append(cadre(o));
    if (r.suite) { const b = el('button', { class: 'imc-b plus', type: 'button', onclick: () => { b.remove(); page(zone, p + 1, n); } }, 'Voir la suite'); zone.append(b); }
  } catch (x) {
    if (n !== tour || x.code === 'session') return;
    attente.replaceWith(el('div', { class: 'vide' }, x.message, el('div', { class: 'imc-rang' }, el('button', { class: 'imc-b', type: 'button', onclick: dessiner }, 'Réessayer'))));
  }
}

const estImageSure = (c) => /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(c || '');
function cadre(o) {
  const src = estImageSure(o.contenu) ? o.contenu : '', image = () => el('img', { src, alt: o.titre, loading: 'lazy' });
  const f = el('figure', {}, el('button', { class: 'img', type: 'button', 'aria-label': `Agrandir : ${o.titre}`, onclick: () => dialogue({ titre: o.titre, sousTitre: o.auteur || nomAtelier(o.atelier), largeur: 820 }, el('img', { class: 'grand', src, alt: o.titre })) }, image()),
    el('figcaption', {}, el('b', {}, o.titre), o.statut ? [el('span', { class: 'etat ' + o.statut }, ETATS[o.statut]), o.mot ? el('p', { class: 'mot' }, `Mme Le Guern : ${o.mot}`) : null] : el('span', {}, [o.auteur, o.classe].filter(Boolean).join(' · ')), el('span', {}, ` ${nomAtelier(o.atelier)}, ${date(o.creee)}`)));
  if (o.statut) f.lastChild.append(el('div', {}, el('button', { class: 'imc-b leger', type: 'button', style: { marginTop: '8px' }, onclick: () => {
    const err = el('div', { class: 'imc-err', role: 'alert' });
    const d = dialogue({ titre: 'Supprimer cette création ?', largeur: 420 }, el('p', {}, `« ${o.titre} » sera effacée de ton espace et des galeries. On ne peut pas revenir en arrière.`), err,
      el('div', { class: 'imc-rang' }, el('button', { class: 'imc-b leger', onclick: () => d.fermer() }, 'Garder'), el('button', { class: 'imc-b fort', onclick: async () => { try { await session.requete('oeuvre.supprimer', { id: o.id }); d.fermer(); dessiner(); } catch (x) { err.textContent = x.message; } } }, 'Supprimer')));
  } }, 'Supprimer')));
  return f;
}
dessiner(); envoyer(); suivre();
