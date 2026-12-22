// Cyber Lab dans le campus : portes, bâtiment 3D, carte et borne des concours. Tout passe par la façade « monde » :
// ranger() retire l'ensemble. Personnages : nagi.js et mascotte.js · stations : stations.js · fenêtre : fenetre.js
import { el, dialogue, poserStyle } from '../noyau/ui.js';
import { outillage } from '../lieux/formes.js';
import { BATIMENT as B, espacesOuverts } from './salles.js';
import { STATIONS, NUIT, TURQUOISE } from './stations.js';
import { creerFenetre, parties, estReussi } from './fenetre.js';
import { creerKori } from './mascotte.js';
import { creerNagi } from './nagi.js';
import { lireAnnonce } from './composants/annonce.js';
import { CONCOURS } from './concours.js';

const L = 11, P = 7.2, H = 4; // demi-largeur, demi-profondeur, hauteur

export function installer(campus, { guide } = {}) {
  poserStyle(); const espaces = espacesOuverts(); if (!espaces.length) return null;
  const { x: X, z: Z } = B.centre, monde = campus.decale(X, Z), { T } = monde, lieu = campus.ajouter(new T.Group()); lieu.position.set(X, 0, Z);
  const O = outillage(monde, lieu), OC = outillage(campus), lueur = monde.matiere('#8ff5ea', { lueur: TURQUOISE, force: 1 }), M = { nuit: monde.matiere(NUIT), bord: monde.matiere('#2b4a86'), encre: monde.matiere('#0d1630'), lueur, rose: monde.matiere('#f7a9c0', { lueur: '#e2557b', force: 0.45 }) }, bloc = (...a) => { const m = O.ajouter(monde.forme(...a)); return m; }, sansOmbre = (m) => { m.castShadow = false; return m; };
  const enseigne = (t, jp) => O.enseigne(t, jp, '#101c3d'), foret = campus.clairiere(X - L - 6, X + L + 6, Z - P - 6, Z + P + 12, lieu); let dedans = false, parPorte = null, annonce = null;
  const enquete = espaces.find((e) => e.id === 'salle-reseau'), reussi = () => !enquete || estReussi(enquete.id);

  // ---- portes, dans le mur entre le labo NSI et le fablab
  const cadreBois = campus.matiere('#24407a'), vitre = campus.matiere('#1b2f63'), trait = campus.matiere('#8ff5ea', { lueur: TURQUOISE, force: 0.9 });
  for (const p of B.portes) {
    OC.poser(p.x, 0, p.z, p.angle, ...[-0.95, 0.95].map((x) => campus.forme('Box', [0.16, 2.5, 0.2], cadreBois, [x, 1.25, 0])), campus.forme('Box', [2.3, 0.18, 0.26], cadreBois, [0, 2.55, 0]), campus.forme('Box', [1.76, 2.36, 0.06], vitre, [0, 1.2, 0]), ...[-0.03, 0.03, -0.84, 0.84].map((x) => campus.forme('Box', [0.025, 2.3, 0.08], trait, [x, 1.2, 0.01])), campus.forme('Box', [1.7, 0.03, 0.08], trait, [0, 1.5, 0.01]), OC.tableau(OC.enseigne(B.titre, 'サイバー', '#101c3d'), 2.1, 0.66, [0, 3, 0.08]));
    campus.interaction({ id: 'porte-' + p.id, x: p.x + p.devant, z: p.z, rayon: 1.6, texte: 'Entrer au Cyber Lab', icone: B.icone, salle: p.salle, action: () => entrer(p) });
  }

  // ---- pièce : bleu nuit, traits turquoise, façade basse
  const murs = monde.matiere(NUIT), sol = O.toile(704, 460, (x) => { x.fillStyle = '#1c2d5c'; x.fillRect(0, 0, 704, 460); x.strokeStyle = 'rgba(53,208,195,.28)'; x.lineWidth = 2; for (let i = 0; i <= 704; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 460); x.stroke(); } for (let i = 0; i <= 460; i += 64) { x.beginPath(); x.moveTo(0, i); x.lineTo(704, i); x.stroke(); } x.fillStyle = 'rgba(247,169,192,.9)'; for (let k = 0; k < 5; k++) { x.save(); x.translate(352, 250); x.rotate(k * 2 * Math.PI / 5); x.beginPath(); x.ellipse(0, -34, 17, 32, 0, 0, 7); x.fill(); x.restore(); } });
  const tapis = O.tableau(sol, 2 * L, 2 * P, [0, 0.055, 0]); tapis.rotation.x = -Math.PI / 2; O.sol(-L, L, -P, P, murs, 0.02); O.ajouter(tapis);
  O.mur(-L - 0.2, L + 0.2, -P - 0.2, -P, 0, H, murs); O.mur(-L - 0.2, -L, -P, P, 0, H, murs); O.mur(L, L + 0.2, -P, P, 0, H, murs); O.mur(-L - 0.2, -0.9, P, P + 0.2, 0, 0.7, murs); O.mur(0.9, L + 0.2, P, P + 0.2, 0, 0.7, murs);
  O.sol(-L - 3, L + 3, P + 0.2, P + 9, monde.matiere('#dfe6f2'), 0.015); monde.bloc(-0.9, 0.9, P + 0.3, P + 0.5); bloc('Box', [1.8, 0.06, 0.5], M.bord, [0, 0.07, P + 0.1]);
  for (const y of [0.32, H - 0.25]) { sansOmbre(bloc('Box', [2 * L, 0.05, 0.05], lueur, [0, y, -P + 0.03])); for (const s of [-1, 1]) sansOmbre(bloc('Box', [0.05, 0.05, 2 * P], lueur, [s * (L - 0.03), y, 0])); }
  // câbles colorés au sol, des stations vers l'armoire centrale
  for (const [i, e] of espaces.entries()) { const [x, z] = e.place, m = monde.matiere(['#f7a9c0', '#ffd27a', '#8fd6ff'][i % 3], { lueur: ['#e2557b', '#f2a33c', '#4aa8e8'][i % 3], force: 0.6 }), zc = -P + 0.55 + i * 0.12; sansOmbre(bloc('Box', [0.07, 0.05, Math.abs(z - zc)], m, [x + 1, 0.09, (z + zc) / 2])); sansOmbre(bloc('Box', [Math.abs(x + 1), 0.05, 0.07], m, [(x + 1) / 2, 0.09, zc])); }
  // serveurs lumineux : une seule image par armoire, qui clignote doucement
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, serveurs = [-10, -3.4, 3.4, 10].map((x, k) => { const c = O.toile(128, 256, (t) => { t.fillStyle = '#0d1630'; t.fillRect(0, 0, 128, 256); for (let j = 0; j < 9; j++) { t.fillStyle = '#22356b'; t.fillRect(10, 12 + j * 27, 108, 19); for (let i = 0; i < 6; i++) { t.fillStyle = ['#35d0c3', '#8ff5ea', '#f7a9c0', '#ffd27a'][(i * 3 + j * 5 + k) % 4]; t.fillRect(18 + i * 13, 18 + j * 27, 7, 7); } } }); bloc('Box', [1.1, 2.4, 0.7], M.encre, [x, 1.2, -P + 0.45]); const f = O.ajouter(O.tableau(c, 1, 2.2, [x, 1.2, -P + 0.81])); monde.bloc(x - 0.55, x + 0.55, -P, -P + 0.85); return f; });

  // ---- grand écran : l'annonce, puis celle que l'élève publie
  const ecran = O.toile(840, 460, () => {}), T1 = O.tableau(ecran, 4.6, 2.52, [0, 2.45, -P + 0.2]); bloc('Box', [4.8, 2.72, 0.1], M.encre, [0, 2.45, -P + 0.12]); O.ajouter(T1); sansOmbre(bloc('Box', [4.8, 0.04, 0.05], lueur, [0, 1.07, -P + 0.2]));
  async function peindreAnnonce() {
    const partie = enquete && parties(enquete.id)['reseau-n1']; annonce = null;
    if (partie?.reussites > 0 && partie.annonce) { try { const m = (await import('../../ateliers/salle-reseau/contenus/n1-messages.js')).default; annonce = lireAnnonce(m.final, partie.annonce); } catch { /* l'annonce d'origine reste */ } }
    const x = ecran.getContext('2d'), ok = !!annonce, fort = ok ? '#0b6b6b' : '#a51f42'; x.fillStyle = '#ffffff'; x.fillRect(0, 0, 840, 460); x.fillStyle = '#101c3d'; x.fillRect(0, 0, 840, 60); O.ecrire(x, 'imagine-campus.example', 420, 41, 27, 760, '#8ff5ea', "'JetBrains Mono'"); x.fillStyle = fort; x.fillRect(36, 96, 14, 262);
    O.ecrire(x, ok ? `${annonce.decor} ${annonce.titre}` : 'La fête du campus est annulée !', 440, 158, 50, 740, fort); O.ecrire(x, ok ? annonce.texte : 'Inscriptions fermées. Ne venez pas samedi.', 440, 216, 34, 740); O.ecrire(x, ok ? annonce.titreEn : 'The campus festival is cancelled!', 440, 288, 32, 740, '#4a5a75', 'Nunito'); O.ecrire(x, ok ? annonce.texteEn : 'Registration closed. Do not come on Saturday.', 440, 332, 27, 740, '#4a5a75', 'Nunito');
    x.fillStyle = ok ? '#d5f1ee' : '#ffe3ea'; x.fillRect(36, 384, 768, 56); O.ecrire(x, ok ? `✓ ${annonce.heure}` : 'Publiée à 12 h 42 · relecture : aucune', 420, 422, 31, 740, fort); T1.material.map.needsUpdate = true;
  }

  // ---- stations
  const stations = espaces.map((e) => {
    const [x, z, a] = e.place, S = STATIONS[e.station]({ monde, O, M }), [px, py, pz, pt] = S.panneau || [0, 3.45, 0, 1], holo = O.tableau(enseigne(e.titre, e.jp), 2.6 * pt, 0.81 * pt, [px, py, pz]); O.poser(x, 0, z, a, ...S.formes, holo); const fx = Math.sin(a), fz = Math.cos(a), [ex, ez] = S.emprise || [1.3, 0.55], dx = Math.abs(fz) * ex + Math.abs(fx) * ez, dz = Math.abs(fz) * ez + Math.abs(fx) * ex, dv = S.devant || 1.25;
    monde.bloc(x - dx, x + dx, z - dz, z + dz); monde.interaction({ id: e.id, x: x + fx * dv, z: z + fz * dv, rayon: 1.7, texte: e.agir, icone: e.icone, salle: 'jardin', action: () => fenetre.ouvrir(e) }); return { e, S };
  });
  const maj = () => { stations.forEach(({ e, S }) => S.maj(estReussi(e.id))); peindreAnnonce(); };
  const fenetre = creerFenetre({ changement: maj, fermeture: (e) => { if (dedans) kori.dire(estReussi(e.id) ? (e === enquete ? 'Regarde le grand écran, c’est ton annonce !' : 'Trop fort ! Un badge de plus dans ton passeport.') : 'Tes réponses sont gardées. Reviens quand tu veux.'); } });

  // ---- borne des concours, à l'écart des missions
  const fiches = CONCOURS.filter((c) => c.visible);
  if (fiches.length) { O.poser(9.1, 0, 2.2, -Math.PI / 2, monde.forme('Box', [1.3, 1, 0.6], M.bord, [0, 0.5, 0]), monde.forme('Box', [1.4, 0.03, 0.03], lueur, [0, 1.01, 0.3]), monde.forme('Box', [0.3, 0.34, 0.3], monde.matiere('#ffd27a', { lueur: '#f2a33c', force: 0.4 }), [0, 1.2, 0]), O.tableau(enseigne('Concours', '大会'), 1.9, 0.6, [0, 2.1, 0.02])); monde.bloc(8.7, 9.6, 1.5, 2.9); monde.interaction({ id: 'concours', x: 7.8, z: 2.2, rayon: 1.6, texte: 'Borne des concours', icone: '🏆', salle: 'jardin', action: () => ouvrirConcours(fiches) }); }

  // ---- Frissou et Ficelle
  const K = creerKori(monde), koriPos = [1.9, -2.6]; K.racine.position.set(koriPos[0], 0, koriPos[1]); K.racine.rotation.y = -0.25; K.racine.scale.setScalar(1.12); O.ajouter(K.racine); monde.mur(...koriPos, 0.42);
  const bulleK = campus.bulle(X + koriPos[0], 1.95, Z + koriPos[1], () => parlerKori()), kori = { dire: (t, s = 8) => { bulleK.dire(t, s); K.saluer(); } };
  monde.interaction({ id: 'kori', x: koriPos[0], z: koriPos[1] + 0.9, rayon: 1.6, texte: 'Parler à Frissou', icone: '🐧', salle: 'jardin', action: () => parlerKori() });
  function parlerKori() {
    K.saluer(); const d = dialogue({ titre: 'Frissou, manchot pygmée', sousTitre: 'Geek officiel du Cyber Lab', largeur: 560, couleur: TURQUOISE }, el('p', { class: 'imc-dit' }, 'Salut ! Moi, je suis petit, bleu, et je parle binaire. Tu veux essayer quoi ?'),
      el('div', { class: 'imc-grille' }, espaces.map((e) => el('button', { class: 'imc-b', type: 'button', onclick: () => { d.fermer(); fenetre.ouvrir(e); } }, `${e.icone} ${e.titre}`, el('small', {}, estReussi(e.id) ? '✓ réussi' : e.agir)))));
  }
  const nagi = creerNagi(campus, { reussi, entrer: () => entrer(), conduire: () => conduire() });

  // ---- entrer, sortir
  const conduire = () => { const p = B.portes[0]; guide?.conduire({ nom: B.titre, x: p.x + p.devant, z: p.z }); };
  function entrer(porte) { parPorte = porte || B.portes[0]; guide?.arreter?.(); lieu.visible = true; campus.joueur.pitch = 0.3; campus.joueur.teleport(X, Z + P - 2, Math.PI); campus.son('ok'); maj(); if (reussi()) kori.dire('Bienvenue au Cyber Lab ! Choisis un espace.', 8); }
  const sortir = () => { const p = parPorte || B.portes[0]; campus.joueur.pitch = 0.58; campus.joueur.teleport(p.x + p.devant * 1.5, p.z, p.angle); };
  monde.interaction({ id: 'sortie', x: 0, z: P - 0.1, rayon: 1.3, texte: 'Revenir au campus', icone: '🚪', salle: 'jardin', action: sortir });
  // Le campus ne réécrit le nom du lieu qu'en changeant de salle : on remet celui d'avant.
  const lireNom = () => ['locJp', 'locFr', 'locSub'].map((i) => document.getElementById(i)?.textContent || ''); let avantNom = ['', '', ''];
  lieu.visible = false; document.fonts?.ready.then(maj); maj();
  campus.animer((dt, t) => { const Q = campus.joueur.pos, d = Math.abs(Q.x - X) < L + 7 && Math.abs(Q.z - Z) < P + 6; if (d !== dedans) { dedans = d; lieu.visible = d; if (d) { avantNom = lireNom(); foret.masquer(); nagi.dansLeLabo(X - 4.4, Z - 2.6, 0.5); } else { foret.montrer(); nagi.chezElle(); campus.minuterie(() => { if (lireNom()[1] === B.titre) campus.nommerLieu(...avantNom); }, 500); } } if (!d) return; campus.nommerLieu('桜', B.titre, 'Cybersecurity Centre'); K.update(dt, t); if (!calme) { stations.forEach(({ S }) => S.animer?.(dt, t)); lueur.emissiveIntensity = 0.85 + 0.15 * Math.sin(t * 1.3); serveurs.forEach((f, i) => { const k = 0.8 + 0.2 * Math.sin(t * 1.1 + i * 1.6); f.material.color.setRGB(k, k, k); }); } });
  if (calme) stations.forEach(({ S }) => S.animer?.(0.016, 1));
  surCarte(campus, { entrer, conduire, estDedans: () => dedans }); campus.quandRanger(() => fenetre.fermer());
  return { espaces, entrer, sortir, conduire, nagi, ouvrir: (id) => fenetre.ouvrir(espaces.find((e) => e.id === id) || espaces[0]), fermer: fenetre.fermer, get estDedans() { return dedans; }, get annonce() { return annonce; } };
}

/** Fiches d'information. Rien n'est inventé : un champ non rempli n'apparaît pas. */
function ouvrirConcours(fiches) {
  const jour = new Date().toLocaleDateString('fr-CA'), tour = (c) => (c.tours || []).find(([, a, z]) => jour >= a && jour <= z), etat = (c) => (c.tours ? (tour(c) ? 0 : jour > c.tours.at(-1)[2] ? 2 : 1) : c.fin && jour > c.fin ? 2 : c.debut && jour >= c.debut ? 0 : 1), quand = (c) => { const t = (c.tours || []).find(([, , z]) => jour <= z); return t ? `${t[0]} : ${t[3]}` : ''; }, couleurs = [['#d5f1ee', '#0b5f5f'], ['#dfe9f8', '#17335c'], ['#eceef2', '#4a5160']];
  dialogue({ titre: 'Les concours', sousTitre: '大会 · Competitions', largeur: 620, couleur: TURQUOISE }, el('p', { class: 'imc-note' }, 'Ces concours sont indépendants des missions du Cyber Lab.'), [...fiches].sort((a, b) => etat(a) - etat(b)).map((c) => {
    const infos = [['Pour qui', c.public], ['Quand', c.dates || quand(c)], ['À savoir', c.note]].filter((x) => x[1]), e = etat(c), liens = (c.liens || []).filter(([, u]) => /^https:\/\//.test(u));
    return el('div', { class: 'imc-fiche', 'data-concours': c.id }, el('b', {}, c.titre, ' ', el('span', { style: { display: 'inline-block', marginLeft: '6px', padding: '2px 11px', borderRadius: '99px', fontSize: '14px', background: couleurs[e][0], color: couleurs[e][1] } }, [tour(c) ? `${tour(c)[0]} en cours` : c.enCours || 'En ce moment', 'À venir', 'Terminé'][e])), infos.length ? el('dl', { class: 'imc-cartel' }, infos.flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, b)])) : el('small', {}, 'Informations bientôt disponibles.'), c.details ? el('details', { style: { margin: '4px 0 10px' } }, el('summary', { style: { cursor: 'pointer', fontWeight: 800, padding: '11px 0' } }, 'Comment ça marche ?'), c.details.map(([a, b]) => el('p', { style: { margin: '0 0 10px' } }, el('b', { style: { display: 'block' } }, a), b))) : null, liens.length ? el('div', { class: 'imc-rang' }, liens.map(([t, u]) => el('a', { class: 'imc-b', href: u, target: '_blank', rel: 'noopener noreferrer' }, t))) : null);
  }));
}

/** Ajoute le Cyber Lab à la carte du campus, qui ne connaît que ses pièces d'origine : une tuile et une étiquette. */
function surCarte(campus, { entrer, conduire, estDedans }) {
  const completer = () => {
    const f = document.querySelector('#overlay .panel canvas.act[height="860"]')?.closest('.body'); if (!f || f.querySelector('[data-cyberlab]')) return; const rangs = f.querySelectorAll('.chips'), rang = rangs[1] || rangs[0], tuiles = f.querySelector('.kgrid'); if (!rang) return;
    const aller = () => { const marcher = /pied/i.test(rangs[0].querySelector('.on')?.textContent || '') && !estDedans(); document.querySelector('#overlay button.x')?.click(); marcher ? conduire() : entrer(); };
    rang.append(el('button', { type: 'button', class: 'chip', 'data-cyberlab': 'etiquette', style: { fontSize: '14px', padding: '7px 11px' }, onclick: aller }, `${B.icone} Cyber Lab`));
    tuiles?.append(el('button', { type: 'button', class: 'ktile', 'data-cyberlab': 'tuile', style: { minHeight: '92px' }, 'aria-label': 'Cyber Lab', onclick: aller }, el('span', { class: 'big' }, '🐧'), el('span', { class: 'lbl' }, 'Cyber Lab')));
  };
  const o = new MutationObserver(completer); o.observe(document.body, { childList: true }); const app = document.getElementById('app'); if (app) o.observe(app, { childList: true }); campus.quandRanger(() => { o.disconnect(); document.querySelectorAll('[data-cyberlab]').forEach((b) => b.remove()); });
}
