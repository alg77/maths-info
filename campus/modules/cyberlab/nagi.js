// Ficelle (identifiant interne : nagi), gardienne du réseau. À l'arrivée d'un élève qui n'a pas encore enquêté, elle panique et court vers lui dans le hall.
import { el, dialogue } from '../noyau/ui.js';
import { chemin, grille } from '../noyau/navigation.js';
const PLACE = { x: -2.5, z: -7.6, ry: 0.2 }, VITESSE = 5.6;

export function creerNagi(campus, { reussi, entrer, conduire }) {
  const ch = campus.personnage({ kind: 'animal', species: 'chat', fur: 0, markings: 'aucune', eyes: 1, expr: 'joyeux', outfit: 'happi', outfitColor: '#25b5a8', hat: 'aucun', extra: 'aucun', tails: 1 }); if (!ch) return { chezElle() {}, dansLeLabo() {} };
  const p = { x: PLACE.x, z: PLACE.z, ry: PLACE.ry }, J = campus.joueur; let etat = 'attente', debut = 0, route = [], calcul = 0, cris = 0, labo = null, bulle = null, bavarde = 0;
  // La bulle suit Ficelle : elle est posée sur un point mobile.
  const b = el('button', { class: 'imc-bulle', type: 'button', tabindex: '-1', onclick: () => alerte() }); b.hidden = true; Object.assign(b.style, { zIndex: 9, borderColor: '#e2557b', borderWidth: '3px', fontSize: '16.5px' }); campus.page(b); const v = new campus.T.Vector3();
  const crier = (t, s) => { b.textContent = t; bulle = s; };
  const it = campus.interaction({ id: 'nagi', x: p.x, z: p.z, rayon: 2.1, texte: 'Écouter l’alerte de Ficelle', icone: '📣', action: () => (labo ? parlerLabo() : alerte()) }); it.dynamic = true;
  const mur = campus.obstacle({ t: 'c', x: p.x, z: p.z, r: 0.32 });
  function poser() { ch.root.position.set(p.x, etat === 'appel' && !labo ? Math.abs(Math.sin(cris * 9)) * 0.22 : 0, p.z); ch.root.rotation.y = p.ry; it.x = mur.x = p.x; it.z = mur.z = p.z; if (it.hit) { it.hit.position.x = p.x; it.hit.position.z = p.z; it.hit.updateMatrixWorld(); } }
  const versJoueur = () => Math.atan2(J.pos.x - p.x, J.pos.z - p.z), dHall = () => Math.max(Math.abs(J.pos.x) - 9, J.pos.z - 11, -11 - J.pos.z, 0);
  function pose(nom) { const q = campus.poses[nom]; if (q) ch.setPose(q, 12); }
  function calmer() { etat = 'calme'; ch.mode = 'walk'; pose('idle'); bulle = 0; Object.assign(p, PLACE); mur.r = 0.32; poser(); }
  let avant = 0;
  campus.animer(() => {
    const ici = performance.now(), dt = Math.min(0.4, (ici - avant) / 1000 || 0.016); avant = ici; // horloge réelle : même course sur un appareil lent
    const loin = !labo && Math.hypot(J.pos.x - p.x, J.pos.z - p.z) > 26; ch.root.visible = !loin; if (loin) { b.hidden = true; if (etat === 'course' || etat === 'appel') calmer(); return; }
    if (labo || etat === 'calme') { ch.update?.(dt, 0); }
    else if (etat === 'attente') {
      ch.update?.(dt, 0); if (!campus.estCommence() || reussi() || campus.estOccupe() || document.querySelector('.imc-guide')) debut = 0;
      else debut ||= Date.now();
      if (debut && Date.now() - debut > 11000 && !campus.estOccupe() && !document.querySelector('.imc-guide') && dHall() < 1) { etat = 'course'; mur.r = 0.01; ch.mode = 'walk'; calcul = 0; crier('Au secours ! Au secours !', 6); campus.son('pop'); }
    } else if (etat === 'course') {
      calcul -= dt; if (calcul <= 0) { calcul = 0.7; mur.x = mur.z = 999; route = chemin(grille(campus.obstacles(), 0.35), p, J.pos)?.slice(1) || []; } // le joueur bouge : on recalcule
      const d = Math.hypot(J.pos.x - p.x, J.pos.z - p.z); let reste = VITESSE * dt;
      if (d < 1.9) { etat = 'appel'; cris = 0; ch.mode = 'idle'; pose('cheer'); crier('Vite ! Quelqu’un a piraté l’annonce du campus !', 14); campus.son('pop'); }
      else if (dHall() > 6) calmer();
      else { while (reste > 0 && route.length) { const q = route[0], e = Math.hypot(q.x - p.x, q.z - p.z); if (e <= reste) { p.x = q.x; p.z = q.z; reste -= e; route.shift(); } else { p.ry = Math.atan2(q.x - p.x, q.z - p.z); p.x += (q.x - p.x) / e * reste; p.z += (q.z - p.z) / e * reste; reste = 0; } } ch.update?.(dt, 7); }
    } else if (etat === 'appel') {
      cris += dt; bavarde += dt; p.ry = versJoueur(); ch.update?.(dt, 0); if (bavarde > 7) { bavarde = 0; crier(['Par ici, vite !', 'Tu peux m’aider ?', 'Personne n’a validé ce message !'][Math.floor(cris / 7) % 3], 5); }
      if (Math.hypot(J.pos.x - p.x, J.pos.z - p.z) > 4 && !campus.estOccupe()) { etat = 'course'; ch.mode = 'walk'; pose('idle'); calcul = 0; } // elle ne lâche pas
      if (cris > 60) calmer(); // une minute suffit : elle retourne à sa place
    }
    poser();
    if (bulle > 0) bulle -= dt; const cache = !(bulle > 0) || campus.estOccupe() || (!labo && document.querySelector('.imc-guide')); if (!cache) { v.set(p.x, 1.95 + ch.root.position.y, p.z).project(campus.camera()); const w = innerWidth, h = innerHeight; b.style.left = Math.max(125, Math.min(w - 125, (v.x + 1) / 2 * w)) + 'px'; b.style.top = Math.max(90, (1 - v.y) / 2 * h) + 'px'; } b.hidden = cache || v.z > 1;
  });
  function alerte() {
    const fait = reussi(); if (etat === 'attente') etat = 'calme';
    const d = dialogue({ titre: fait ? 'Merci pour ton aide !' : 'Alerte au Campus !', sousTitre: 'Ficelle, gardienne du réseau', largeur: 520, couleur: '#25b5a8', surFermeture: () => { if (etat !== 'calme') calmer(); } }, el('p', { class: 'imc-dit' }, fait ? 'Grâce à toi, la bonne annonce est affichée. Frissou a d’autres défis pour toi au Cyber Lab !' : 'Le site du campus annonce que la fête est annulée… et personne n’a validé ce message ! Viens m’aider au Cyber Lab, il est entre le labo NSI et le fablab.'),
      el('div', { class: 'imc-rang' }, el('button', { class: 'imc-b leger', type: 'button', onclick: () => d.fermer() }, 'Plus tard'), el('button', { class: 'imc-b', type: 'button', onclick: () => { d.fermer(); conduire(); } }, 'M’y conduire'), el('button', { class: 'imc-b fort', type: 'button', onclick: () => { d.fermer(); entrer(); } }, 'On y va !')));
    d.corps.querySelector('.fort').focus();
  }
  const parlerLabo = () => crier(reussi() ? 'Tout est rentré dans l’ordre. Merci !' : 'Le poste 1 est là ! Trois messages t’attendent.', 7);
  poser();
  return { dansLeLabo(x, z, ry) { labo = { x, z }; if (etat !== 'attente') etat = 'calme'; ch.mode = 'walk'; pose('idle'); Object.assign(p, { x, z, ry }); mur.r = 0.32; it.label = 'Parler à Ficelle'; bulle = 0; poser(); if (!reussi()) parlerLabo(); }, chezElle() { if (!labo) return; labo = null; it.label = 'Écouter Ficelle'; Object.assign(p, PLACE); if (etat === 'attente') etat = 'calme'; bulle = 0; poser(); }, dire: crier, get etat() { return etat; }, get position() { return { ...p }; } };
}
