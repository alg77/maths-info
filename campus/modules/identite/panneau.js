// Interface élève dans le campus 3D : connexion sur l'écran d'accueil, bouton « Mon espace » en jeu.
import { el, dialogue, poserStyle } from '../noyau/ui.js';
import { profils } from '../noyau/stockage.js';
import * as session from './session.js';
import { creerMonde } from '../noyau/monde.js';
import { activite } from '../parcours/activites.js';
import * as journal from '../parcours/journal.js';
import { lienActivite } from '../parcours/panneaux.js';

/** Formulaire de connexion réutilisable (campus et espace.html). */
export function formulaire(surReussite) {
  const champ = el('input', { class: 'imc-champ', type: 'text', id: 'imcCode', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: '4C-XXX-XXX', maxlength: 24, 'aria-describedby': 'imcErr' });
  const rester = el('input', { type: 'checkbox', id: 'imcRester' });
  const err = el('div', { class: 'imc-err', id: 'imcErr', role: 'alert' });
  const bouton = el('button', { class: 'imc-b fort', type: 'submit' }, 'Entrer');
  return el('form', { onsubmit: async (e) => {
    e.preventDefault(); if (bouton.disabled) return;
    if (champ.value.replace(/[^a-z0-9]/gi, '').length < 7) { err.textContent = 'Recopie le code complet de ta carte.'; champ.focus(); return; }
    bouton.disabled = true; bouton.textContent = 'Un instant…'; err.textContent = '';
    try { await surReussite(await session.connecter(champ.value, { longue: rester.checked })); }
    catch (x) { err.textContent = x.message; champ.select(); }
    finally { bouton.disabled = false; bouton.textContent = 'Entrer'; }
  } },
  el('label', { for: 'imcCode' }, 'Le code de ta carte élève'), champ, err,
  el('label', { style: { display: 'flex', gap: '8px', alignItems: 'center', minHeight: '44px' } }, rester, 'Rester connecté sur cet appareil (seulement si c’est ton iPad)'),
  el('div', { class: 'imc-rang', style: { justifyContent: 'flex-end' } }, bouton),
  el('p', { class: 'imc-note' }, 'Une fois connecté, Mme Le Guern voit ton avancée : exercices réussis, missions et salles visitées.'),
  el('p', { class: 'imc-note' }, 'Garde ton code pour toi. Perdu ? Demande une nouvelle carte à Mme Le Guern.'));
}

/** Le code suffit à reconnaître l'élève ; il vérifie ensuite que la carte est bien la sienne. */
function confirmerEleve(e) { const d = dialogue({ titre: `Bonjour ${e.prenom} !`, sousTitre: e.nomClasse, largeur: 420 }, el('p', {}, `Tu es ${e.prenom}, en ${e.nomClasse} ?`), el('div', { class: 'imc-rang' }, el('button', { class: 'imc-b leger', type: 'button', onclick: () => { d.fermer(); session.deconnecter(); } }, 'Ce n’est pas moi'), el('button', { class: 'imc-b fort', type: 'button', onclick: () => { d.fermer(); ouvrirJoueur(e); } }, 'Oui, c’est moi'))); }
/** Mode séance : l'activité prioritaire s'ouvre sans attendre le campus 3D. */
export async function accesSeance(zone) {
  try { const m = (await journal.accueil()).missions.find((x) => x.prioritaire), a = m && activite(m.activite); if (a) zone.append(el('a', { class: 'imc-b seance', style: { width: '100%', marginTop: '8px' }, href: lienActivite(a, m.detail) }, `${a.icone} Séance : ${a.titre}`, el('small', {}, m.consigne || 'accès direct, sans passer par le campus'))); } catch { /* hors ligne */ }
}
function ouvrirJoueur(e) { const p = profils.pourEleve(e); profils.choisir(p.id); location.reload(); }

export function installerAccueil() {
  poserStyle();
  const etape = document.getElementById('wStep1'); if (!etape) return;
  const bloc = el('div', { id: 'imcAccueil', style: { margin: '0 0 12px' } });
  const dessiner = () => {
    const e = session.eleve();
    bloc.replaceChildren(e
      ? el('div', { class: 'imc-rang', style: { marginTop: 0 } }, el('button', { class: 'imc-b fort', type: 'button', onclick: () => ouvrirJoueur(e) }, `Entrer : ${e.prenom}`, el('small', {}, e.nomClasse)), el('button', { class: 'imc-b leger', type: 'button', onclick: session.deconnecter }, 'Ce n’est pas moi'))
      : el('button', { class: 'imc-b', type: 'button', style: { width: '100%' }, onclick: () => { const d = dialogue({ titre: 'Ma carte élève', sousTitre: '学生証 · Connexion', largeur: 440 }); d.corps.append(formulaire(async (x) => { d.fermer(); confirmerEleve(x); })); d.corps.querySelector('input').focus(); } }, '🎓 J’ai une carte élève', el('small', {}, 'retrouver mon espace et mes créations')));
    if (e) accesSeance(bloc);
  };
  etape.prepend(bloc); session.surChangement(dessiner); dessiner();
}

export function installerCampus(C) {
  const monde = creerMonde(C, 'espace'), barre = document.getElementById(C.ctx.isTouch ? 'topbtns' : 'sidebtns'); // la barre latérale est masquée au doigt
  if (!barre) return;
  const b = el('button', { class: 'hbtn', id: 'imcEspace', type: 'button', title: 'Mon espace et les galeries', onclick: () => { location.href = 'espace.html?retour=eleves.html'; } }, el('span', {}, '🎓'), el('span', { class: 'lbl' }, 'Mon espace'));
  C.ctx.isTouch ? barre.prepend(b) : barre.append(b); monde.quandRanger(() => b.remove());
}
