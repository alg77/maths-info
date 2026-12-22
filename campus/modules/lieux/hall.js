// Hall vivant : comptoir d'accueil, tableau des activités, portes du musée et de l'atelier, journal de bord, visite guidée.
import { el, dialogue, poserStyle } from '../noyau/ui.js';
import { profils, EDITION } from '../noyau/stockage.js';
import * as session from '../identite/session.js';
import { activite } from '../parcours/activites.js';
import * as journal from '../parcours/journal.js';
import { tableau, carnet, lienActivite } from '../parcours/panneaux.js';
import { installerCompagnon, COMPAGNONS } from '../parcours/compagnon.js';
import { installerTenues } from '../parcours/tenues.js';
import { installerGuidage } from '../parcours/guidage.js';
import { outillage } from './formes.js';
import { installerMusee } from './musee.js';
import { installerAtelier } from './atelier.js';

const TABLEAU = { x: -5.5, z: -10.75 }, MUSEE = { x: 6.6, z: -10.7 }, PORTE = { x: 3.4, z: -10.7 };

export async function installerLieux(monde, { evenements }) {
  poserStyle(); await Promise.race([new Promise((r) => setTimeout(r, 2500)), new Promise((r) => setTimeout(r, 200)).then(() => Promise.all(["900 40px 'Zen Maru Gothic'", '800 26px Nunito', "700 30px 'JetBrains Mono'"].map((f) => document.fonts.load(f))))]).catch(() => {}); // les enseignes sont dessinées avec ces polices
  const O = outillage(monde), eleve = () => (EDITION === 'eleves' ? session.eleve() : null), bois = monde.matiere('#8a5a3c'), creme = monde.matiere('#fbf6ec');
  const compagnon = installerCompagnon(monde), tenues = installerTenues(monde), guide = installerGuidage(monde), musee = installerMusee(monde, { eleve }), suite = { tableau: 0, journal: 0 };
  const ouvrirTableau = () => { suite.tableau++; tableau({ actifs: evenements(), conduire: (id) => { if (musee.estDedans) musee.sortir(); if (atelier.estDedans) atelier.sortir(); guide.conduire(id); } }); };
  const atelier = installerAtelier(monde, { compagnon, tenues, ouvrirTableau });
  monde.surPasseport((original) => { suite.journal++; carnet({ ouvrirOriginal: original, ouvrirAtelier: () => atelier.entrer() }); });

  // ---- tableau des activités, derrière le comptoir
  const peindre = (x, w, h) => {
    x.fillStyle = '#b98a5c'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(90,55,30,.12)'; for (let i = 0; i < 260; i++) x.fillRect((i * 137) % w, (i * 89) % h, 3, 3);
    O.ecrire(x, 'Tableau des activités', w / 2, 62, 46, w - 60, '#fff8ea'); const a = journal.dernierAccueil(), p = a?.missions.find((m) => m.prioritaire), notes = [['#f7e1df', 'À faire', p ? activite(p.activite)?.titre || '' : eleve() ? 'Vois tes missions' : 'Choisis librement'], ['#dfe8d9', 'En ce moment', evenements().includes('noel') ? 'Noël au campus' : evenements().includes('coeurs') ? 'Festival des cœurs' : 'Ateliers Matsuri'], ['#f6e6c8', 'Clubs et annonces', a?.annonces[0]?.texte || 'Rien de nouveau']];
    notes.forEach(([c, t, d], i) => { const X = 34 + i * 322; x.save(); x.translate(X + 145, 225); x.rotate((i - 1) * 0.035); x.fillStyle = c; x.fillRect(-145, -112, 290, 224); x.fillStyle = '#7e2f3c'; x.beginPath(); x.arc(0, -96, 9, 0, 7); x.fill(); O.ecrire(x, t, 0, -44, 30, 262, '#7e2f3c'); const mots = String(d).split(' '); let l = '', y = 6; x.font = '800 26px Nunito, sans-serif'; for (const m of [...mots, null]) { if (m === null || x.measureText(l + ' ' + m).width > 250) { x.fillStyle = '#3d3934'; x.textAlign = 'center'; if (y < 100) x.fillText(l.trim(), 0, y); y += 34; l = m || ''; } else l += ' ' + m; } x.restore(); });
  };
  const c = O.toile(1000, 370, peindre), T1 = O.tableau(c, 3.9, 1.44, [0, 2.05, 0.06]);
  O.poser(TABLEAU.x, 0, TABLEAU.z, 0, monde.forme('Box', [4.1, 1.64, 0.1], bois, [0, 2.05, 0]), T1, monde.forme('Box', [4.4, 0.1, 0.35], monde.matiere('#7e2f3c'), [0, 2.95, 0.05]));
  const repeindre = () => { peindre(c.getContext('2d'), c.width, c.height); T1.material.map.needsUpdate = true; };
  document.fonts?.ready.then(repeindre); setTimeout(repeindre, 2500);
  monde.interaction({ id: 'tableau', x: TABLEAU.x, z: -8.6, rayon: 1.5, texte: 'Tableau des activités', icone: '📋', action: ouvrirTableau });

  // ---- comptoir d'accueil
  const pnj = monde.personnage({ kind: 'animal', species: 'loutre', fur: 0, markings: 'aucune', eyes: 1, expr: 'joyeux', outfit: 'happi', outfitColor: '#7e2f3c', hat: 'aucun', extra: 'aucun', tails: 1 });
  if (pnj) { pnj.root.position.set(-4.6, 0, -8.55); pnj.root.rotation.y = 0.35; monde.animer((dt) => pnj.update?.(dt)); monde.mur(-4.6, -8.55, 0.35); }
  const bulle = monde.bulle(-4.6, 2.15, -8.55, () => parler());
  monde.interaction({ id: 'accueil', x: -4.6, z: -6.4, rayon: 1.6, texte: 'Parler à Clapotis, à l’accueil', icone: '💬', action: () => parler() });
  function parler() {
    const d = dialogue({ titre: 'Clapotis, à l’accueil', sousTitre: '受付 · Comptoir d’information', largeur: 520 }, el('p', { class: 'imc-dit' }, eleve() ? `Bonjour ${eleve().prenom} ! Que cherches-tu ?` : 'Bonjour ! Que cherches-tu ?'),
      el('div', { class: 'imc-grille' }, [['📋 Les activités', ouvrirTableau], ['🗺️ Le plan du campus', () => monde.ouvrirCarte()], ['🖼️ Le musée', () => musee.entrer()], ['🚪 Mon atelier', () => atelier.entrer()], ['📖 Mon journal', () => ouvrirJournal()], ['🐾 La visite guidée', () => visite(0)]].map(([t, f]) => el('button', { class: 'imc-b', onclick: () => { d.fermer(); f(); } }, t))));
  }
  const ouvrirJournal = () => document.getElementById('bPass')?.click();

  // ---- portes
  for (const [p, t, s, f, id, ic, col] of [[MUSEE, 'Imagine Museum', '美術館', () => musee.entrer(), 'musee', '🖼️', '#466955'], [PORTE, 'Mon atelier', '私の部屋', () => atelier.entrer(), 'atelier', '🚪', '#7e2f3c']]) {
    O.poser(p.x, 0, p.z, 0, monde.forme('Box', [0.16, 2.5, 0.3], bois, [-0.95, 1.25, 0]), monde.forme('Box', [0.16, 2.5, 0.3], bois, [0.95, 1.25, 0]), monde.forme('Box', [2.3, 0.18, 0.4], bois, [0, 2.55, 0]), monde.forme('Box', [0.86, 2.3, 0.06], creme, [-0.44, 1.2, 0]), monde.forme('Box', [0.86, 2.3, 0.06], creme, [0.44, 1.2, 0.05]), ...[0.6, 1.2, 1.8].flatMap((y) => [monde.forme('Box', [0.86, 0.04, 0.08], bois, [-0.44, y, 0]), monde.forme('Box', [0.86, 0.04, 0.08], bois, [0.44, y, 0.05])]), O.tableau(O.enseigne(t, s, col), 2, 0.62, [0, 2.98, 0.1]));
    monde.interaction({ id: 'porte-' + id, x: p.x, z: p.z + 1, rayon: 1.5, texte: t, icone: ic, action: f });
  }

  // ---- club de jeux et café : entrées des deux ateliers permanents
  const retour = EDITION === 'eleves' ? 'index.html' : 'famille.html', ouvrirAt = (id) => { location.href = `ateliers/${id}/?retour=../../${retour}`; };
  { const [x, z] = [-22, -17], table = monde.forme('Cylinder', [0.75, 0.75, 0.08, 28], bois, [0, 0.78, 0]), c2 = O.toile(256, 256, (t) => { for (let i = 0; i < 64; i++) { t.fillStyle = ((i & 7) + (i >> 3)) % 2 ? '#c99f72' : '#fbf1dc'; t.fillRect((i & 7) * 32, (i >> 3) * 32, 32, 32); } }), plateau = O.tableau(c2, 0.9, 0.9, [0, 0.83, 0]); plateau.rotation.x = -Math.PI / 2; const noir = monde.matiere('#3d3934'), roi = [monde.forme('Cylinder', [0.07, 0.1, 0.3, 12], noir, [0.17, 0.98, -0.17]), monde.forme('Sphere', [0.08, 12, 10], noir, [0.17, 1.16, -0.17]), monde.forme('Cylinder', [0.06, 0.09, 0.2, 12], creme, [-0.17, 0.93, 0.17]), monde.forme('Sphere', [0.07, 12, 10], creme, [-0.17, 1.06, 0.17])];
    const dos = O.tableau(O.enseigne('École d’échecs', 'チェス教室', '#3d3934'), 1.5, 0.47, [0, 2.15, 0]); O.poser(x, 0, z, Math.PI / 2, table, monde.forme('Cylinder', [0.08, 0.2, 0.78, 12], bois, [0, 0.39, 0]), plateau, roi, monde.forme('Cylinder', [0.03, 0.03, 1.2, 8], bois, [-0.7, 1.5, 0]), monde.forme('Cylinder', [0.03, 0.03, 1.2, 8], bois, [0.7, 1.5, 0]), dos); monde.mur(x, z, 0.8);
    monde.interaction({ id: 'echecs', x, z, rayon: 2.1, texte: 'École d’échecs', icone: '♞', salle: 'jeux', action: () => ouvrirAt('echecs') }); }
  { const [x, z] = [26.6, 24.6], k = O.tableau(O.toile(512, 384, (t) => { t.fillStyle = '#fffdf8'; t.fillRect(0, 0, 512, 384); t.strokeStyle = '#7e2f3c'; t.lineWidth = 10; t.strokeRect(14, 14, 484, 356); O.ecrire(t, 'あいうえお', 256, 170, 92, 440, '#7e2f3c', "'Hiragino Maru Gothic ProN'"); O.ecrire(t, 'Atelier des hiragana', 256, 290, 44, 440); }), 1.7, 1.28, [0, 1.45, 0.04]);
    O.poser(x, 0, z, -Math.PI / 2, k, monde.forme('Box', [1.84, 1.42, 0.06], bois, [0, 1.45, 0]), monde.forme('Cylinder', [0.05, 0.05, 2.1, 10], bois, [-0.8, 1.05, -0.06]), monde.forme('Cylinder', [0.05, 0.05, 2.1, 10], bois, [0.8, 1.05, -0.06])); monde.mur(x, z, 0.6); monde.interaction({ id: 'hiragana', x: x - 0.6, z, rayon: 2, texte: 'Apprendre les hiragana', icone: 'あ', salle: 'cafe', action: () => ouvrirAt('hiragana') }); }

  // ---- visite guidée : courte, facultative, rejouable
  // Laisser les consignes du guide lisibles, y compris si on relance la visite.
  const calme = document.createElement('style');
  calme.textContent = 'body:has(.imc-guide) :is(.imc-bulle,#pcBubble){visibility:hidden!important}';
  document.head.append(calme);
  monde.quandRanger(() => calme.remove());
  let carte = null, fin = 0; const fermerVisite = (etat) => { carte?.remove(); carte = null; clearInterval(fin); guide.arreter(); if (etat) profils.ecrire('visite', etat); };
  function etape(titre, corps, boutons, attendre) {
    carte?.remove(); clearInterval(fin); carte = el('div', { class: 'imc-guide', role: 'region', 'aria-label': 'Visite guidée', 'aria-live': 'polite' }, el('b', {}, titre), el('div', {}, corps), el('div', { class: 'imc-rang' }, boutons)); document.body.append(carte);
    if (attendre) fin = setInterval(() => { if (!document.querySelector('.imc-fond') && attendre()) { clearInterval(fin); monde.son('ok'); ETAPES[++n] ? ETAPES[n]() : finir(); } }, 400);
  }
  let n = 0; const b = (t, f, fort) => el('button', { class: 'imc-b' + (fort ? ' fort' : ' leger'), type: 'button', onclick: f }, t), passer = () => b('Passer', () => fermerVisite('passee')), suivant = () => b('Suivant', () => { n++; ETAPES[n] ? ETAPES[n]() : finir(); }, true);
  const touches = monde.estTactile() ? 'Pose ton pouce à gauche pour marcher, fais glisser à droite pour regarder.' : 'Avance avec les flèches ou ZQSD, tourne la vue avec la souris.', agir = monde.estTactile() ? 'touche Interagir, en bas à droite' : 'appuie sur E';
  const ETAPES = [
    () => { const P = monde.joueur.pos, x0 = P.x, z0 = P.z; etape('Bienvenue au campus !', touches + ' Fais quelques pas.', [passer(), suivant()], () => Math.hypot(P.x - x0, P.z - z0) > 2.5); },
    () => etape('Un compagnon ?', 'Il te suivra partout. Tu pourras en changer dans ton atelier.', [...Object.entries(COMPAGNONS).map(([id, [nom, i]]) => b(`${i} ${nom}`, () => { compagnon.choisir(id); n++; ETAPES[n](); })), b('Sans compagnon', () => { compagnon.choisir(null); n++; ETAPES[n](); })]),
    () => { const d = suite.tableau; guide.conduire({ nom: 'tableau des activités', x: TABLEAU.x, z: -8.6 }); etape('Le tableau des activités', `Suis les lumières derrière le comptoir, puis ${agir}. Missions, festivals et clubs y sont affichés.`, [passer(), suivant()], () => suite.tableau > d); },
    () => { const d = suite.journal; etape('Ton passeport', monde.estTactile() ? 'Ouvre-le avec le bouton Passeport, à droite. Il garde tes réussites, et tu peux l’enregistrer dans un fichier.' : 'Ouvre-le avec la touche P. Il garde tes réussites, et tu peux l’enregistrer dans un fichier.', [passer(), b('Ouvrir', ouvrirJournal), suivant()], () => suite.journal > d); },
    () => etape('Le plan', monde.estTactile() ? 'Le plan s’ouvre avec le bouton Carte, à droite.' : 'La touche M ouvre le plan.', [passer(), b('Voir le plan', () => monde.ouvrirCarte()), suivant()]),
    () => { guide.conduire({ nom: 'mon atelier', x: PORTE.x, z: PORTE.z + 1.2 }); etape('Ton atelier', 'C’est ta pièce : meubles, trophées et créations validées. Personne d’autre ne peut y entrer.', [passer(), suivant()], () => atelier.estDedans); },
  ];
  function visite(k) { n = k; ETAPES[k](); }
  function finir() { fermerVisite('faite'); monde.message('Visite terminée. Clapotis peut te la refaire à l’accueil.', '🎉', 5000); }

  // ---- arrivée : mission prioritaire (mode séance) ou proposition de visite, jamais les deux
  (async () => {
    while (!monde.estCommence()) await new Promise((r) => setTimeout(r, 500)); let prio = null;
    if (eleve() && session.estActif()) { try { prio = (await journal.accueil()).missions.find((m) => m.prioritaire); } catch { /* hors ligne */ } repeindre(); }
    for (const id of evenements()) if (id !== 'matsuri') dansFestival(id);
    if (prio && activite(prio.activite)) { const a = activite(prio.activite); etape('À faire maintenant', `${a.icone} ${a.titre}${prio.consigne ? ' : ' + prio.consigne : ''}`, [b('Plus tard', () => fermerVisite()), el('a', { class: 'imc-b fort', href: lienActivite(a, prio.detail) }, 'Commencer')]); }
    else if (!profils.lire('visite', null) && Object.keys(profils.lire('stamps', {}) || {}).length < 3) etape('Nouveau ici ?', 'Clapotis te fait visiter en deux minutes.', [b('Non merci', () => fermerVisite('passee')), b('Commencer la visite', () => visite(0), true)]);
    if (!carte && !monde.estOccupe()) bulle.dire('Bonjour ! Le tableau est derrière moi.', 5);
  })();
  function dansFestival(id) { // une vraie participation : rester deux minutes dans le campus décoré
    let t = 0; monde.animer((dt) => { if (t < 120 && (t += dt) >= 120) journal.noter('festival-' + id, 1); });
  }
  monde.quandRanger(() => fermerVisite());
  return { musee, atelier, guide, compagnon, tenues, visite, ouvrirTableau };
}
