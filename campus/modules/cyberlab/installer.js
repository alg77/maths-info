// Cyber Lab dans le campus : portes, salles 3D, Nagi, bouton de la carte et borne des concours.
// Tout passe par la façade « monde » : ranger() retire l'ensemble. Le moteur du campus n'est pas modifié.
import { el, dialogue, poserStyle } from '../noyau/ui.js';
import { local, profils, EDITION } from '../noyau/stockage.js';
import * as session from '../identite/session.js';
import { outillage } from '../lieux/formes.js';
import { sallesOuvertes } from './salles.js';
import { CONCOURS } from './concours.js';

const L = 6, P = 4.6, H = 3.2, HALL = { x: -2.5, z: -7.6 }; // demi-largeur, demi-profondeur, hauteur ; place de Nagi dans le hall
const RETOUR = EDITION === 'eleves' ? 'eleves.html' : 'index.html';

export function installer(campus, { guide } = {}) {
  poserStyle(); const lieux = sallesOuvertes().map((s) => batirSalle(campus, s, guide)); if (!lieux.length) return null;
  surCarte(campus, lieux, guide); campus.quandRanger(() => lieux.forEach((l) => l.fermer()));
  return { salles: lieux };
}

function batirSalle(campus, salle, guide) {
  const { x: X, z: Z } = salle.centre, monde = campus.decale(X, Z), { T } = monde, lieu = campus.ajouter(new T.Group()); lieu.position.set(X, 0, Z);
  const O = outillage(monde, lieu), OC = outillage(campus), bois = monde.matiere('#8a5a3c'), creme = monde.matiere('#fbf6ec'), sauge = monde.matiere('#466955'), clair = monde.matiere('#dfe8d9'), encre = monde.matiere('#3d3934'), bloc = (...a) => O.ajouter(monde.forme(...a));
  const foret = campus.clairiere(X - L - 6, X + L + 6, Z - P - 6, Z + P + 12, lieu); let dedans = false, fenetre = null;

  // ---- porte dans le campus
  const p = salle.porte; OC.poser(p.x, 0, p.z, p.angle, campus.forme('Box', [0.16, 2.5, 0.3], bois, [-0.95, 1.25, 0]), campus.forme('Box', [0.16, 2.5, 0.3], bois, [0.95, 1.25, 0]), campus.forme('Box', [2.3, 0.18, 0.4], bois, [0, 2.55, 0]), ...[-0.44, 0.44].flatMap((x) => [campus.forme('Box', [0.86, 2.3, 0.06], clair, [x, 1.2, 0]), ...[0.6, 1.2, 1.8].map((y) => campus.forme('Box', [0.86, 0.04, 0.08], sauge, [x, y, 0.01]))]), OC.tableau(OC.enseigne(salle.titre, salle.jp, '#466955'), 2, 0.62, [0, 2.98, 0.1]));
  campus.interaction({ id: 'porte-' + salle.id, x: p.x, z: p.z - 1.1, rayon: 1.6, texte: salle.titre, icone: salle.icone, salle: 'fablab', action: () => entrer() });

  // ---- pièce : façade basse, comme « Mon atelier »
  const murs = monde.matiere('#e9efe3'); O.sol(-L, L, -P, P, monde.matiere('#d9c29a'), 0.02); O.mur(-L - 0.2, L + 0.2, -P - 0.2, -P, 0, H, murs); O.mur(-L - 0.2, -L, -P, P, 0, H, murs); O.mur(L, L + 0.2, -P, P, 0, H, murs); O.mur(-L - 0.2, -0.9, P, P + 0.2, 0, 0.7, murs); O.mur(0.9, L + 0.2, P, P + 0.2, 0, 0.7, murs);
  O.sol(-L - 3, L + 3, P + 0.2, P + 9, monde.matiere('#e8dcc2'), 0.015); monde.bloc(-0.9, 0.9, P + 0.3, P + 0.5); bloc('Box', [1.8, 0.06, 0.5], bois, [0, 0.06, P + 0.1]);
  for (const x of [-L + 0.09, -2, 2, L - 0.09]) bloc('Box', [0.16, H, 0.12], bois, [x, H / 2, -P + 0.05]); bloc('Box', [2 * L, 0.14, 0.16], bois, [0, H - 0.05, -P + 0.06]);

  // grand écran : le site fictif et son annonce
  const peindreSite = (x) => { x.fillStyle = '#fffdf8'; x.fillRect(0, 0, 720, 420); x.fillStyle = '#f0e2c8'; x.fillRect(0, 0, 720, 58); O.ecrire(x, 'imagine-campus.example', 360, 40, 26, 660, '#5f4526', "'JetBrains Mono'"); x.fillStyle = '#7e2f3c'; x.fillRect(40, 100, 14, 190); O.ecrire(x, 'La fête du campus', 370, 168, 54, 560, '#7e2f3c'); O.ecrire(x, 'est annulée !', 370, 232, 54, 560, '#7e2f3c'); O.ecrire(x, 'publiée à 12 h 42', 370, 280, 28, 560); x.fillStyle = '#f7e1df'; x.fillRect(40, 322, 640, 66); O.ecrire(x, 'Relecture : aucune', 360, 366, 34, 600, '#7e2f3c'); };
  bloc('Box', [3.5, 2.12, 0.08], encre, [0, 2.02, -P + 0.16]); O.ajouter(O.tableau(O.toile(720, 420, peindreSite), 3.36, 1.96, [0, 2.02, -P + 0.22]));

  // poste 1 : son écran change quand l'enquête est réussie
  const etatPoste = O.toile(320, 200, () => {}), ecranPoste = O.tableau(etatPoste, 1.15, 0.72, [0, 1.42, -1.99]);
  function reussi() { const s = local.lire(`imc.atelier.${salle.id}.${session.eleve()?.id || profils.joueur()}`)?.donnees?.missions; return Object.values(s || {}).some((m) => m?.reussites > 0); }
  function peindrePoste() { const ok = reussi(), x = etatPoste.getContext('2d'); x.fillStyle = ok ? '#466955' : '#3d3934'; x.fillRect(0, 0, 320, 200); O.ecrire(x, 'Poste 1', 160, 84, 48, 290, '#fff8ea'); O.ecrire(x, ok ? 'déverrouillé' : '3 messages', 160, 138, 34, 290, ok ? '#dfe8d9' : '#ffda9b'); ecranPoste.material.map.needsUpdate = true; }
  bloc('Box', [2.6, 0.09, 1], bois, [0, 0.8, -2]); for (const x of [-1.15, 1.15]) bloc('Box', [0.1, 0.78, 0.85], bois, [x, 0.39, -2]); bloc('Box', [1.25, 0.82, 0.07], encre, [0, 1.42, -2.04]); bloc('Box', [0.12, 0.3, 0.1], encre, [0, 0.95, -2.08]); bloc('Box', [0.8, 0.03, 0.26], clair, [0, 0.86, -1.68]); O.ajouter(ecranPoste); monde.bloc(-1.35, 1.35, -2.55, -1.45);
  bloc('Cylinder', [0.3, 0.3, 0.09, 20], sauge, [0, 0.5, -0.85]); bloc('Cylinder', [0.05, 0.05, 0.48, 10], bois, [0, 0.24, -0.85]);
  // armoire réseau : décor, lumières douces
  const voyants = []; bloc('Box', [1.3, 2.2, 0.7], encre, [-4.4, 1.1, -P + 0.5]); for (let k = 0; k < 6; k++) { bloc('Box', [1.1, 0.2, 0.04], monde.matiere('#5c5650'), [-4.4, 0.4 + k * 0.32, -P + 0.87]); for (let i = 0; i < 4; i++) { const m = monde.matiere('#9ccf9f', { lueur: '#7fc48a', force: 0.8 }), v = monde.forme('Box', [0.06, 0.06, 0.02], m, [-4.8 + i * 0.16, 0.4 + k * 0.32, -P + 0.9]); v.castShadow = false; O.ajouter(v); voyants.push(m); } } monde.bloc(-5.1, -3.7, -P, -P + 0.95);
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches; monde.animer((dt, t) => { if (dedans && !calme) voyants.forEach((m, i) => { m.emissiveIntensity = 0.55 + 0.35 * Math.sin(t * 0.9 + i * 1.7); }); });
  for (const [x, z] of [[-5.2, 3.4], [5.2, 3.4]]) { bloc('Cylinder', [0.3, 0.22, 0.5, 14], monde.matiere('#7e2f3c'), [x, 0.27, z]); bloc('Sphere', [0.44, 12, 10], monde.matiere('#7f9d78'), [x, 0.88, z]); monde.mur(x, z, 0.4); }

  // ---- borne des concours, à l'écart de l'enquête
  const fiches = CONCOURS.filter((c) => c.visible);
  if (fiches.length) {
    O.poser(4.5, 0, 0.4, -Math.PI / 2, monde.forme('Box', [1.2, 1, 0.5], bois, [0, 0.5, 0]), monde.forme('Box', [1.5, 1.05, 0.08], bois, [0, 1.62, 0]), O.tableau(O.enseigne('Concours', '大会', '#80603a'), 1.36, 0.43, [0, 1.62, 0.06])); monde.bloc(4.15, 4.9, -0.4, 1.2);
    monde.interaction({ id: 'concours', x: 3.4, z: 0.4, rayon: 1.5, texte: 'Borne des concours', icone: '🏆', salle: 'jardin', action: () => ouvrirConcours(fiches) });
  }

  // ---- Nagi : elle appelle dans le hall, puis accueille dans la salle
  const nagi = campus.personnage({ kind: 'animal', species: 'chat', fur: 0, markings: 'aucune', eyes: 1, expr: 'joyeux', outfit: 'happi', outfitColor: '#466955', hat: 'aucun', extra: 'aucun', tails: 1 });
  const placer = () => { if (nagi) { nagi.root.position.set(...(dedans ? [X + 2.3, 0, Z - 1.4] : [HALL.x, 0, HALL.z])); nagi.root.rotation.y = dedans ? -0.35 : 0.2; } }; placer(); if (nagi) campus.animer((dt) => { nagi.root.visible = dedans || campus.distance(HALL.x, HALL.z) < 24; if (nagi.root.visible) nagi.update?.(dt); }); // cachée au loin : rien à dessiner campus.mur(HALL.x, HALL.z, 0.32); monde.mur(2.3, -1.4, 0.32);
  const bulleHall = campus.bulle(HALL.x, 2.1, HALL.z, () => alerte()), bulleSalle = campus.bulle(X + 2.3, 2.1, Z - 1.4, () => ouvrir());
  campus.interaction({ id: 'nagi', x: HALL.x, z: HALL.z + 1, rayon: 1.5, texte: 'Écouter l’alerte de Nagi', icone: '📣', action: () => alerte() });
  monde.interaction({ id: 'nagi-salle', x: 2.6, z: -0.5, rayon: 1.2, texte: 'Parler à Nagi', icone: '💬', salle: 'jardin', action: () => (reussi() ? bulleSalle.dire('Beau travail ! Je garde les messages pour la suite.', 7) : bulleSalle.dire('Installe-toi au poste 1. Trois messages t’attendent.', 7)) });
  function alerte() {
    const fait = reussi(), d = dialogue({ titre: fait ? 'Merci pour ton aide !' : 'Alerte au Campus', sousTitre: 'Nagi, gardienne du réseau', largeur: 520, couleur: '#466955' }, el('p', { class: 'imc-dit' }, fait ? 'Le poste 1 est ouvert. Tu peux revenir voir le bilan, ou refaire l’enquête avec une autre équipe.' : 'Le site du campus annonce que la fête est annulée, et personne n’a validé cette annonce ! Tu peux venir m’aider à la salle réseau ?'),
      el('div', { class: 'imc-rang' }, el('button', { class: 'imc-b leger', type: 'button', onclick: () => d.fermer() }, 'Plus tard'), guide ? el('button', { class: 'imc-b', type: 'button', onclick: () => { d.fermer(); conduire(); } }, 'M’y conduire') : null, el('button', { class: 'imc-b fort', type: 'button', onclick: () => { d.fermer(); entrer(); } }, 'Aller à la salle réseau')));
    d.corps.querySelector('.fort').focus();
  }
  const conduire = () => guide?.conduire({ nom: salle.titre, x: p.x, z: p.z - 1.3 });

  // ---- fenêtre de l'atelier, au-dessus de la salle 3D
  function ouvrir() {
    if (fenetre) return; const cadre = el('iframe', { title: salle.titre, src: `${salle.page}?cadre=1&retour=../../${RETOUR}`, style: { width: '100%', height: '100%', border: 0, display: 'block', borderRadius: 'inherit', background: '#fbf6ec' } });
    fenetre = el('dialog', { class: 'imc-fond', id: 'cyberLab', 'aria-label': salle.titre, style: { width: '100%', height: '100%', maxWidth: '100%', maxHeight: '100%', margin: 0, border: 0, padding: 'min(2.2vh, 2vw)' } }, el('div', { style: { width: '100%', height: '100%', maxWidth: '1180px', borderRadius: 'min(22px, 2.5vw)', overflow: 'hidden', boxShadow: '0 18px 50px rgba(61,57,52,.3)' } }, cadre));
    fenetre.addEventListener('keydown', (e) => e.stopPropagation()); fenetre.addEventListener('cancel', (e) => { e.preventDefault(); fermer(); });
    cadre.onload = () => { cadre.contentWindow.hoteCyberLab = { fermer, maj: peindrePoste }; cadre.focus(); };
    document.body.append(fenetre); fenetre.showModal();
  }
  function fermer() { if (!fenetre) return; fenetre.close(); fenetre.remove(); fenetre = null; peindrePoste(); campus.camera(); document.querySelector('#app canvas')?.focus?.(); if (dedans) bulleSalle.dire(reussi() ? 'Le poste 1 est ouvert. Bravo, et merci !' : 'Tes réponses sont gardées. Reviens quand tu veux.', 7); }

  const I = (o) => monde.interaction({ salle: 'jardin', ...o });
  I({ id: 'poste1', x: 0, z: -0.9, rayon: 1.5, texte: 'Poste 1 : les trois messages', icone: '✉️', action: ouvrir }); I({ id: 'sortie', x: 0, z: P - 0.1, rayon: 1.3, texte: 'Revenir au campus', icone: '🚪', action: () => sortir() });
  function entrer() { guide?.arreter?.(); lieu.visible = true; campus.joueur.teleport(X, Z + P - 1.9, Math.PI); campus.son('ok'); peindrePoste(); bulleSalle.dire(reussi() ? 'Te revoilà ! Le poste 1 est ouvert.' : 'Merci d’être là ! Installe-toi au poste 1.', 9); }
  const sortir = () => campus.joueur.teleport(...p.retour);
  document.fonts?.ready.then(peindrePoste); peindrePoste(); lieu.visible = false;
  campus.animer(() => { const Q = campus.joueur.pos, d = Math.abs(Q.x - X) < 13 && Math.abs(Q.z - Z) < 12; if (d !== dedans) { dedans = d; lieu.visible = d; placer(); d ? foret.masquer() : foret.montrer(); } if (d) campus.nommerLieu(salle.jp, salle.titre, 'Cyber Lab'); });
  // Kawa salue d'abord ; Nagi appelle ensuite, une seule fois.
  if (!reussi()) { let dit = false, debut = 0; campus.animer(() => { if (dit || !campus.estCommence()) return; debut ||= Date.now(); if (Date.now() - debut > 9000 && !campus.estOccupe() && campus.distance(HALL.x, HALL.z) < 7) { dit = true; bulleHall.dire('Alerte ! Tu peux m’aider ?', 8); } }); }
  return { salle, entrer, sortir, ouvrir, fermer, conduire, get estDedans() { return dedans; } };
}

/** Fiches d'information. Rien n'est inventé : un champ non rempli par la professeure n'apparaît pas. */
function ouvrirConcours(fiches) {
  dialogue({ titre: 'Les concours', sousTitre: '大会 · Informations de ta professeure', largeur: 620, couleur: '#80603a' }, el('p', { class: 'imc-note' }, 'Ces concours sont indépendants de l’enquête du campus.'), fiches.map((c) => {
    const infos = [['Pour qui', c.public], ['Quand', c.dates], ['À savoir', c.note]].filter((x) => x[1]), lien = /^https:\/\//.test(c.lien || '') ? c.lien : '';
    return el('div', { class: 'imc-fiche', 'data-concours': c.id }, el('b', {}, c.titre), infos.length ? el('dl', { class: 'imc-cartel' }, infos.flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, b)])) : el('small', {}, 'Informations bientôt disponibles.'), lien ? el('a', { class: 'imc-b', href: lien, target: '_blank', rel: 'noopener noreferrer' }, 'Site officiel') : null);
  }));
}

/** Ajoute les salles à la carte du campus, qui ne connaît que ses pièces d'origine. */
function surCarte(campus, lieux) {
  const completer = () => {
    const f = document.querySelector('#overlay .panel canvas.act[height="860"]')?.closest('.body'); if (!f || f.querySelector('[data-cyberlab]')) return; const rangs = f.querySelectorAll('.chips'), rang = rangs[1] || rangs[0]; if (!rang) return;
    const apied = () => /pied/i.test(rangs[0].querySelector('.on')?.textContent || '');
    for (const l of lieux) rang.append(el('button', { type: 'button', class: 'chip', 'data-cyberlab': l.salle.id, style: { fontSize: '14px', padding: '7px 11px' }, onclick: () => { const marcher = apied() && !l.estDedans; document.querySelector('#overlay button.x')?.click(); marcher ? l.conduire() : l.entrer(); } }, `${l.salle.icone} ${l.salle.titre}`));
  };
  const o = new MutationObserver(completer); o.observe(document.body, { childList: true }); const app = document.getElementById('app'); if (app) o.observe(app, { childList: true }); campus.quandRanger(() => { o.disconnect(); document.querySelectorAll('[data-cyberlab]').forEach((b) => b.remove()); });
}
