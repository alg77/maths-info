// Événement de Noël : sapin, guirlandes, Grelot le lutin et portail vers Sakura Escape (Mission Noël).
// Reprend le comportement de l'ancien mission-noel.js (bonnet, dialogue, choix de la classe).
import { el, dialogue } from '../../noyau/ui.js';
import { profils, onglet } from '../../noyau/stockage.js';
import config from '../../config.js';

const LUTIN = { x: -1.9, z: 3.3, nom: 'Grelot' };
const PORTAIL = { x: -4.7, z: -3.6, angle: 0.5 }; // zone sans habitant ni passage (Hana et Sora discutent en x -5, z 3)
const SAPIN = { x: 4.3, z: 3 };            // Léo se promène sur la ligne x = 6

export const MISSIONS = [
  { id: 'cinquieme', titre: '5e', detail: 'Mathématiques', niveaux: ['5e'] },
  { id: 'quatrieme', titre: '4e', detail: 'Mathématiques', niveaux: ['4e'] },
  { id: 'premiere', titre: '1re NSI', detail: 'bases, Python, listes, turtle', niveaux: ['1re'] },
  { id: 'terminale', titre: 'Terminale NSI', detail: 'piles, files, SQL, POO', niveaux: ['Tle'] },
  { id: 'maternelle', titre: '🧸 Petits lutins', detail: 'maternelle', niveaux: [], edition: 'famille' },
];

export function installer({ monde, edition, eleve }) {
  const { joueur: P, T } = monde;
  monde.imposerSaison('hiver');

  // ---------------------------------------------------------------- bonnet du joueur
  function bonnet() {
    const g = new T.Group(), rouge = monde.matiere('#c8343b'), blanc = monde.matiere('#fffaf2');
    for (const m of [
      monde.forme('Cone', [0.2, 0.36, 20], rouge, [0.02, 0.17, -0.02], [-0.35, 0, -0.18]),
      monde.forme('Torus', [0.19, 0.055, 10, 24], blanc, [0, 0, 0], [Math.PI / 2 - 0.12, 0, 0]),
      monde.forme('Sphere', [0.065, 12, 10], blanc, [0.1, 0.3, -0.1]),
    ]) if (m) g.add(m);
    g.scale.setScalar(1.05); return g;
  }
  const aBonnet = () => profils.lire('noel.bonnet', false);
  let bonnetJoueur = null;
  function suivreBonnet() {
    const tete = P.ch && (P.ch.accAnchor || P.ch.head); if (!tete) return;
    if (!aBonnet()) { bonnetJoueur?.parent?.remove(bonnetJoueur); return; }
    bonnetJoueur ||= bonnet();
    if (bonnetJoueur.parent !== tete) { bonnetJoueur.parent?.remove(bonnetJoueur); tete.add(bonnetJoueur); bonnetJoueur.position.set(0, P.ch.isAnimal ? 0.47 : 0.5, -0.01); }
  }
  monde.quandRanger(() => bonnetJoueur?.parent?.remove(bonnetJoueur));

  // ---------------------------------------------------------------- portail : un torii dont l'intérieur scintille
  const portail = new T.Group(); portail.position.set(PORTAIL.x, 0, PORTAIL.z); portail.rotation.y = PORTAIL.angle;
  const rouge = monde.matiere('#b92c34'), bois = monde.matiere('#3a2723'), neige = monde.matiere('#fbfdff'), or = monde.matiere('#f6d77b', { lueur: '#f6c94a', force: 0.9 });
  const nuit = T.MeshBasicMaterial ? new T.MeshBasicMaterial({ color: '#10264a', transparent: true, opacity: 0.9 }) : monde.matiere('#274b7a');
  const voile = monde.forme('Box', [1.62, 2.1, 0.03], nuit, [0, 1.07, 0]);
  const tourbillon = [];
  for (let i = 0; i < 12; i++) { const s = monde.forme('Sphere', [0.028 + (i % 3) * 0.012, 8, 6], or); if (s) { s.castShadow = false; tourbillon.push(s); } }
  const etoile = monde.forme('Sphere', [0.14, 5, 3], or, [0, 2.95, 0]);
  for (const m of [
    monde.forme('Cylinder', [0.1, 0.13, 2.45, 14], rouge, [-0.95, 1.22, 0]), monde.forme('Cylinder', [0.1, 0.13, 2.45, 14], rouge, [0.95, 1.22, 0]),
    monde.forme('Box', [2.7, 0.16, 0.3], bois, [0, 2.56, 0]), monde.forme('Box', [2.15, 0.12, 0.16], rouge, [0, 2.2, 0]),
    monde.forme('Box', [2.62, 0.07, 0.32], neige, [0, 2.67, 0]), voile, etoile, ...tourbillon,
  ]) if (m) portail.add(m);
  monde.ajouter(portail);
  for (const c of [-0.95, 0, 0.95]) monde.mur(PORTAIL.x + Math.cos(PORTAIL.angle) * c, PORTAIL.z - Math.sin(PORTAIL.angle) * c, 0.4);
  const ouvrirPortail = () => ouvrirDialogue(true);
  monde.interaction({ id: 'portail', x: PORTAIL.x, z: PORTAIL.z, rayon: 2.1, texte: 'Traverser le portail de Sakura Escape', icone: '🌟', hauteur: 2.4, action: ouvrirPortail });

  // ---------------------------------------------------------------- sapin
  const sapin = new T.Group(); sapin.position.set(SAPIN.x, 0, SAPIN.z);
  const vert = monde.matiere('#3f7a55'), pot = monde.matiere('#a9784f');
  for (const m of [monde.forme('Cylinder', [0.3, 0.24, 0.36, 16], pot, [0, 0.18, 0]),
    ...[[0.95, 1.05, 0.9], [0.75, 0.95, 1.5], [0.5, 0.8, 2.05]].map(([r, h, y]) => monde.forme('Cone', [r, h, 18], vert, [0, y, 0])),
    monde.forme('Sphere', [0.13, 5, 3], or, [0, 2.52, 0])]) if (m) sapin.add(m);
  const boules = ['#c8343b', '#f6d77b', '#f4c6cb', '#fffaf2'].map((c) => monde.matiere(c, { lueur: c, force: 0.35 }));
  for (let i = 0; i < 16; i++) { // spirale : angle d'or, la boule suit la pente du sapin
    const h = 0.6 + i * 0.105, r = 0.92 - i * 0.045, a = i * 2.39996;
    const b = monde.forme('Sphere', [0.065, 10, 8], boules[i % 4], [Math.cos(a) * r, h, Math.sin(a) * r]); if (b) { b.castShadow = false; sapin.add(b); }
  }
  monde.ajouter(sapin); monde.mur(SAPIN.x, SAPIN.z, 0.8);

  // ---------------------------------------------------------------- guirlandes des murs : un seul objet pour toutes les ampoules
  let ampoules = null;
  if (T.InstancedMesh && T.SphereGeometry && T.MeshBasicMaterial && T.Color) {
    const places = [];
    for (const x of [-8.6, 8.6]) for (const [z0, z1] of [[-10.4, -2.9], [2.9, 10.4]])
      for (let i = 0; i <= 14; i++) { const u = i / 14; places.push([x, 2.75 - Math.sin((u * 3 % 1) * Math.PI) * 0.22, z0 + (z1 - z0) * u]); }
    ampoules = new T.InstancedMesh(new T.SphereGeometry(0.055, 8, 6), new T.MeshBasicMaterial({ color: '#ffffff' }), places.length);
    ampoules.userData.aLiberer = true; ampoules.frustumCulled = false;
    const m = new T.Matrix4(); places.forEach((p, i) => ampoules.setMatrixAt(i, m.makeTranslation(...p)));
    monde.ajouter(ampoules);
  }
  const teintes = T.Color ? ['#ff6b63', '#ffd873', '#8fd6a0', '#ffc2d4'].map((c) => new T.Color(c)) : [], eteinte = T.Color ? new T.Color('#6b5a48') : null;
  let pasGuirlande = -1;

  // ---------------------------------------------------------------- Grelot
  const lutin = monde.personnage({ kind: 'animal', species: 'shiba', fur: 0, markings: 'aucune', eyes: 1, expr: 'joyeux', outfit: 'pull', outfitColor: '#c8343b', hat: 'aucun', extra: 'aucun', tails: 1 });
  if (lutin) {
    lutin.root.position.set(LUTIN.x, 0, LUTIN.z); lutin.root.rotation.y = 0.5;
    const b = bonnet(); (lutin.accAnchor || lutin.head).add(b); b.position.set(0, 0.47, -0.01);
    lutin.setPose?.(monde.poses.idle, 30); monde.mur(LUTIN.x, LUTIN.z, 0.45);
    const sac = monde.forme('Sphere', [0.32, 14, 12], pot, [LUTIN.x + 0.55, 0.33, LUTIN.z + 0.15]); if (sac) monde.ajouter(sac);
    const cadeau = monde.forme('Box', [0.28, 0.24, 0.28], monde.matiere('#9fb79b'), [LUTIN.x - 0.55, 0.12, LUTIN.z + 0.2], [0, 0.4, 0]); if (cadeau) monde.ajouter(cadeau);
    monde.interaction({ id: 'lutin', x: LUTIN.x, z: LUTIN.z, rayon: 2.1, texte: `Parler à ${LUTIN.nom}, le lutin de Noël`, icone: '🎄', action: () => ouvrirDialogue(false) });
  }
  const bulle = monde.bulle(LUTIN.x, 2.05, LUTIN.z, () => ouvrirDialogue(false));

  // ---------------------------------------------------------------- animation
  let salue = false, signe = 0;
  monde.animer((dt, t) => {
    tourbillon.forEach((s, i) => { const a = t * (0.5 + (i % 3) * 0.15) + i * 0.9, r = 0.12 + ((i * 0.31 + t * 0.06) % 1) * 0.58; s.position.set(Math.cos(a) * r, 1.1 + Math.sin(a) * r * 1.25, 0.05); });
    if (etoile) etoile.rotation.y = t;
    nuit.color.setHSL?.(0.61 + Math.sin(t * 0.4) * 0.06, 0.6, 0.16);
    const pas = Math.floor(t * 1.5); // l'allumage alterne doucement, sans clignotement rapide
    if (ampoules && pas !== pasGuirlande) { pasGuirlande = pas; for (let i = 0; i < ampoules.count; i++) ampoules.setColorAt(i, (i + pas) % 3 ? teintes[i % 4] : eteinte); if (ampoules.instanceColor) ampoules.instanceColor.needsUpdate = true; }
    suivreBonnet();
    if (!lutin) return;
    lutin.update?.(dt);
    const d = monde.distance(LUTIN.x, LUTIN.z), vise = d < 7 ? Math.atan2(P.pos.x - LUTIN.x, P.pos.z - LUTIN.z) : 0.5;
    const ecart = Math.atan2(Math.sin(vise - lutin.root.rotation.y), Math.cos(vise - lutin.root.rotation.y));
    lutin.root.rotation.y += ecart * Math.min(1, dt * 4);
    lutin.root.position.y = Math.abs(Math.sin(t * (signe > 0 ? 6 : 2))) * (signe > 0 ? 0.08 : 0.015);
    const bras = lutin.J && (lutin.J.armR || lutin.J.shR || lutin.J.elR);
    if (bras) { if (signe > 0) { signe -= dt; bras.rotation.z = 2.4 + Math.sin(t * 12) * 0.4; } else bras.rotation.z *= 0.9; }
    if (monde.estCommence() && !salue) { salue = true; monde.minuterie(saluer, 2200); }
    if (salue && d < 3.2 && !bulle.visible && Math.random() < dt * 0.15) bulle.dire('Tu viens sauver Noël ? ⭐', 4);
  });
  function saluer() {
    signe = 3; monde.son('chime');
    bulle.dire(profils.lire('noel.mission', null) ? 'Re-bonjour ! On retourne au pôle Nord ? 🛷' : 'Psst ! Hé, toi ! Viens vite, c’est urgent ! 🎄', 9);
    monde.minuterie(() => { if (!monde.estOccupe()) monde.message('Un portail vers le pôle Nord s’est ouvert dans le hall !', '🌟', 4200); }, 7000);
  }

  // ---------------------------------------------------------------- dialogue et départ
  const REPLIQUES = [
    `Psst ! Je m’appelle ${LUTIN.nom}, je viens tout droit du pôle Nord. 🎄`,
    'Catastrophe : l’étoile magique du Père Noël vient d’exploser en cristaux ! Plus de lumière au village… et le traîneau ne peut plus voler.',
    'Les lutins ont besoin de renforts qui savent calculer et programmer. Toi, par exemple !',
  ];
  function ouvrirDialogue(direct) {
    if (document.getElementById('noelDlg')) return;
    signe = 1.5;
    const moi = eleve(), missions = MISSIONS.filter((m) => !m.edition || m.edition === edition);
    const mienne = moi && missions.find((m) => m.niveaux.includes(moi.niveau));
    const fin = mienne ? `${moi.prenom}, ta mission est prête. Tu viens ?` : 'Dis-moi, tu es en quelle classe ? Je t’emmène dans la bonne mission.';
    const repliques = [...REPLIQUES, fin];
    let i = direct || profils.lire('noel.mission', null) ? repliques.length - 1 : 0;
    const dit = el('div', { class: 'imc-dit', 'aria-live': 'polite' }), zone = el('div');
    const partir = (m, fort) => el('a', { class: 'imc-b ' + (fort ? 'noel' : ''), href: config.escape + '#' + m.id, 'data-mission': m.id, onclick: () => {
      profils.ecrire('noel.mission', { classe: m.id, date: new Date().toISOString().slice(0, 10) }); profils.ecrire('noel.bonnet', true);
      if (edition === 'eleves') onglet.ecrire('imc.retour', 'eleves.html'); // voir chargeur.js
    } }, m.titre, el('small', {}, m.detail));
    const d = dialogue({ id: 'noelDlg', titre: `🎄 ${LUTIN.nom}, lutin du pôle Nord`, sousTitre: 'クリスマス・ミッション · Sakura Escape, Mission Noël', couleur: '#b92c34' }, dit, zone);
    const montrer = () => {
      dit.textContent = repliques[i];
      if (i < repliques.length - 1) {
        zone.replaceChildren(el('div', { class: 'imc-rang' }, el('button', { class: 'imc-b leger', onclick: d.fermer }, 'Plus tard'), el('button', { class: 'imc-b', onclick: () => { i++; montrer(); } }, 'Suite ▸')));
      } else {
        zone.replaceChildren(
          mienne ? el('div', { class: 'imc-grille' }, partir(mienne, true)) : el('div', { class: 'imc-grille' }, missions.map((m) => partir(m, true))),
          mienne ? el('details', {}, el('summary', { class: 'imc-note' }, 'Essayer une autre mission'), el('div', { class: 'imc-grille' }, missions.filter((m) => m !== mienne).map((m) => partir(m, false)))) : '',
          el('div', { class: 'imc-rang' },
            el('button', { class: 'imc-b leger', onclick: () => { profils.ecrire('noel.bonnet', !aBonnet()); suivreBonnet(); montrer(); } }, aBonnet() ? '🎅 Enlever mon bonnet' : '🎅 Mettre un bonnet de Noël'),
            el('button', { class: 'imc-b leger', onclick: d.fermer }, 'Fermer')),
          el('p', { class: 'imc-note' }, 'Le jeu s’ouvre dans cette fenêtre. Ta partie y est enregistrée sur cet appareil.'));
      }
      zone.querySelector('.imc-b:not(.leger)')?.focus();
    };
    montrer();
  }
}
