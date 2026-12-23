// « Le coin des champions » : vitrine 3D (coupes, médailles, écran animé) et panneau des concours.
// Utilisé dans le labo NSI (lieux/nsi.js) et dans le Cyber Lab (installer.js). Contenu : concours.js.
import { el, dialogue } from '../noyau/ui.js';
import { outillage } from '../lieux/formes.js';
import { CONCOURS, PALMARES } from './concours.js';
import config from '../config.js';
import { charger, enClair } from './dates-publiques.js';

const fiches = CONCOURS.filter((c) => c.visible); charger(fiches);
const jourISO = () => new Date().toLocaleDateString('fr-CA'), ecart = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), dans = (n) => (n === 1 ? 'Demain !' : `Dans ${n} jours`);
/** Où en est un concours : rang 0 en cours, 1 à venir, 2 terminé ; texte de l'étiquette ; dates à afficher. */
export function etat(c, jour = jourISO()) {
  const t = c.tours && (c.tours.find(([, , z]) => jour <= z) || null), debut = t ? t[1] : c.debut, fin = t ? t[2] : c.fin, quand = c.dates || (t ? `${t[0]} : ${t[3]}` : '');
  if ((c.tours && !t) || (!c.tours && c.fin && jour > c.fin)) return { rang: 2, texte: 'Terminé', quand };
  if (debut && jour >= debut) { const n = fin ? ecart(jour, fin) : 99; return { rang: 0, texte: n <= 10 && !c.enCours ? (n ? `Plus que ${n} jour${n > 1 ? 's' : ''} !` : 'Dernier jour !') : t ? `${t[0]} en cours` : c.enCours || 'En ce moment', quand }; }
  const n = debut ? ecart(jour, debut) : 0; return { rang: 1, texte: n > 0 && n <= 45 ? dans(n) : 'À venir', quand };
}
// Les échéances les plus proches passent en premier, y compris entre deux tours.
export function tries(jour = jourISO()) {
  return fiches.map(c => {
    const e = etat(c, jour), tour = c.tours?.find(([, , fin]) => jour <= fin);
    const date = e.rang === 0 ? (tour?.[2] || c.fin) : e.rang === 1 ? (tour?.[1] || c.debut) : (c.tours?.at(-1)?.[2] || c.fin);
    return { c, e, date: date || '9999-12-31' };
  }).sort((a, b) => a.e.rang - b.e.rang || (a.e.rang === 2 ? -1 : 1) * a.date.localeCompare(b.date));
}

function style() { if (document.getElementById('champions-css')) return; const l = el('link', { id: 'champions-css', rel: 'stylesheet', href: new URL('champions.css', import.meta.url).href }); document.head.append(l); }
export function ouvrirConcours() {
  style();
  const sur = (u) => /^https:\/\//.test(u) || (/^ateliers\/[a-z-]+\/(\?module=[a-z]+)?$/.test(u) && (config.laboAlgo || !u.includes('labo-algo'))), lien = (t, u, c) => el('a', { href: u, class: c || null, target: '_blank', rel: 'noopener noreferrer' }, t), carte = ({ c, e }) => el('article', { class: 'chp-carte' + (e.rang === 2 ? ' fini' : ''), 'data-concours': c.id, style: { cssText: `--a:${c.couleurs[0]};--b:${c.couleurs[1]}` } },
    el('header', {}, el('span', { class: 'chp-icone', 'aria-hidden': 'true' }, c.icone), el('div', {}, el('h3', {}, c.titre), el('span', { class: `chp-etat e${e.rang}` }, e.texte))),
    el('p', { class: 'chp-accroche' }, c.accroche), c.ceintures ? el('div', { class: 'chp-ceintures', role: 'img', 'aria-label': 'Couleurs : ' + c.ceintures.map((x) => x[0]).join(', ') }, c.ceintures.map(([n, k]) => el('span', { style: { background: k } }, n))) : null,
    el('p', { class: 'chp-info' }, el('b', {}, '👥 '), c.public), e.quand ? el('p', { class: 'chp-info' }, el('b', {}, '📅 '), e.quand[0].toUpperCase() + e.quand.slice(1)) : null, c.verifie && e.rang < 2 ? el('p', { class: 'chp-sceau' }, c.verifie.estime ? 'Date à confirmer' : `✓ ${c.verifie.fin ? 'Dates vérifiées' : 'Début vérifié'} le ${enClair(c.verifie.le || jourISO(), false)}${c.verifie.fin ? '' : ', fin à vérifier'}`) : null, c.note ? el('p', { class: 'chp-info' }, el('b', {}, '📌 '), c.note) : null,
    c.details ? el('details', {}, el('summary', {}, 'Comment ça marche ?'), c.details.map(([a, b]) => el('p', {}, el('b', {}, a), b))) : null,
    c.conseil ? el('details', {}, el('summary', {}, 'Parcours conseillé'), el('ol', { class: 'chp-pas' }, c.conseil.filter(([, u]) => !u || sur(u)).map(([t, u]) => el('li', {}, u ? lien(t, u) : t)))) : null,
    el('div', { class: 'chp-liens' }, (c.entrainement && sur(c.entrainement[1]) ? [lien(...c.entrainement)] : []).concat((c.liens || []).filter(([, u]) => sur(u)).map(([t, u]) => lien(t, u)))));
  dialogue({ id: 'champions', titre: 'Le coin des champions', sousTitre: 'チャンピオン · Hall of Fame', largeur: 1020, couleur: '#e5a92e' },
    el('section', { class: 'chp-palmares', 'aria-label': 'Palmarès' }, el('h3', {}, '✨ Ils l’ont fait !'), el('div', { class: 'chp-prix' }, PALMARES.map((p) => el('div', { class: 'chp-lot', 'data-prix': p.id }, el('span', { 'aria-hidden': 'true' }, p.objet === 'coupe' ? '🏆' : '🏅'.repeat(p.nombre || 1)), el('b', {}, p.prix), el('i', {}, `${p.concours} ${p.annee}`), p.noms ? el('small', {}, p.noms) : null)), el('div', { class: 'chp-lot vide' }, el('span', { 'aria-hidden': 'true' }, '⭐'), el('b', {}, 'Et la prochaine ?'), el('i', {}, 'La place est libre.'), el('small', {}, 'Elle t’attend !')))),
    el('h3', { class: 'chp-titre' }, '🚀 À toi de jouer !'), el('div', { class: 'chp-grille' }, tries().map(carte)));
}

/** Pose la vitrine contre un mur. (x, z) : pied du meuble ; angle : direction du regard ; sombre : version bleu nuit. */
export function poserVitrine(monde, { racine = null, x, z, angle, sombre = false, salle }) {
  const { T } = monde, O = outillage(monde, racine), mat = (c, o) => monde.matiere(c, o), M = { bois: mat(sombre ? '#1b2f63' : '#8a5a3c'), fond: mat(sombre ? '#0d1630' : '#5b2130'), clair: mat(sombre ? '#2b4a86' : '#c39a6b'), or: mat('#f2c14e', { lueur: '#b87a10', force: 0.35 }), socle: mat('#33261f'), ruban: mat('#c8364f'), ruban2: mat('#ffffff'), lampe: mat('#fff3c4', { lueur: '#ffd27a', force: 1 }) }, sansOmbre = (m) => { if (m) m.castShadow = false; return m; };
  const f = [], b = (...a) => { const m = monde.forme(...a); if (m) f.push(m); return m; };
  b('Box', [4.3, 0.75, 0.56], M.bois, [0, 0.375, 0]); b('Box', [4.4, 0.06, 0.64], M.clair, [0, 0.78, 0]); b('Box', [4.3, 2.1, 0.08], M.fond, [0, 1.85, -0.24]); for (const s of [-1, 1]) b('Box', [0.1, 2.1, 0.5], M.bois, [s * 2.13, 1.85, -0.03]); b('Box', [4.4, 0.08, 0.6], M.clair, [0, 2.93, 0]);
  b('Box', [2.02, 0.05, 0.42], M.clair, [1.04, 1.72, -0.02]); b('Box', [0.06, 2.1, 0.44], M.bois, [0, 1.85, -0.02]);
  // coupe : pied, tige, vasque, anses
  const coupe = (cx, cy, k) => { const g = new T.Group(), p = (...a) => { const m = monde.forme(...a); if (m) g.add(m); }; p('Box', [0.34, 0.13, 0.26], M.socle, [0, 0.065, 0]); p('Cylinder', [0.05, 0.12, 0.08, 18], M.or, [0, 0.17, 0]); p('Cylinder', [0.03, 0.03, 0.14, 12], M.or, [0, 0.27, 0]); p('Sphere', [0.05, 12, 10], M.or, [0, 0.33, 0]); p('Cylinder', [0.19, 0.06, 0.28, 24], M.or, [0, 0.48, 0]); p('Torus', [0.19, 0.018, 8, 28], M.or, [0, 0.62, 0], [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) p('Torus', [0.085, 0.017, 8, 20], M.or, [s * 0.2, 0.5, 0]); g.scale.setScalar(k); g.position.set(cx, cy, 0.02); f.push(g); return g; };
  const medaille = (cx, cy) => { const g = new T.Group(), p = (...a) => { const m = monde.forme(...a); if (m) g.add(m); return m; }; for (const s of [-1, 1]) { p('Box', [0.055, 0.34, 0.014], M.ruban, [s * 0.06, 0.24, 0], [0, 0, s * -0.36]); p('Box', [0.016, 0.34, 0.017], M.ruban2, [s * 0.06, 0.24, 0], [0, 0, s * -0.36]); } p('Cylinder', [0.115, 0.115, 0.03, 26], M.or, [0, 0, 0.012], [Math.PI / 2, 0, 0]); p('Torus', [0.115, 0.014, 8, 26], M.or, [0, 0, 0.026]); g.position.set(cx, cy, -0.12); f.push(g); return g; };
  const plaque = (l1, l2, cx, cy, l = 0.92) => f.push(O.tableau(O.toile(460, 110, (t) => { t.fillStyle = '#f2c14e'; t.fillRect(0, 0, 460, 110); t.strokeStyle = '#8a5a08'; t.lineWidth = 5; t.strokeRect(6, 6, 448, 98); O.ecrire(t, l1, 230, 48, 34, 420, '#3a2404'); O.ecrire(t, l2, 230, 88, 27, 420, '#3a2404', 'Nunito'); }), l, l * 0.239, [cx, cy, 0.335]));
  // étagère du haut : la grande coupe ; étagère du bas : les médailles et la place libre
  const tourne = [], P0 = PALMARES.find((p) => p.objet === 'coupe'), P1 = PALMARES.find((p) => p.objet === 'medailles');
  if (P0) { tourne.push(coupe(1.04, 1.75, 1.42)); b('Box', [0.96, 0.24, 0.03], M.bois, [1.04, 1.72, 0.31]); plaque(P0.prix, `${P0.concours} ${P0.annee}`, 1.04, 1.72); }
  const meds = P1 ? Array.from({ length: P1.nombre || 1 }, (_, i, l) => medaille(0.6 + (i - (P1.nombre - 1) / 2) * 0.29, 1.12)) : []; if (P1) plaque(P1.prix, `${P1.concours} ${P1.annee}`, 0.58, 0.62, 0.92);
  b('Cylinder', [0.2, 0.24, 0.16, 24], M.socle, [1.6, 0.89, 0.02]); const etoile = O.tableau(O.toile(128, 128, (t) => { t.clearRect(0, 0, 128, 128); t.translate(64, 66); t.fillStyle = '#ffe07a'; t.strokeStyle = '#fff6d0'; t.lineWidth = 6; t.lineJoin = 'round'; t.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 24 : 54; t.lineTo(Math.cos(a) * q, Math.sin(a) * q); } t.closePath(); t.fill(); t.stroke(); }), 0.42, 0.42, [1.6, 1.28, 0.05]); etoile.material.transparent = true; etoile.material.alphaTest = 0.2; f.push(etoile); plaque('Et la prochaine ?', 'La place est libre !', 1.6, 0.62, 0.92);
  // écran : un concours à la fois, en grand
  const ecran = O.toile(720, 600, () => {}), E = O.tableau(ecran, 1.92, 1.6, [-1.07, 1.78, -0.1]); b('Box', [2.02, 1.7, 0.08], M.socle, [-1.07, 1.78, -0.16]); f.push(E); let page = 0;
  function lignes(t, texte, l) { const r = ['']; for (const m of texte.split(' ')) { const s = r.at(-1) ? r.at(-1) + ' ' + m : m; if (t.measureText(s).width > l && r.at(-1)) r.push(m); else r[r.length - 1] = s; } return r; }
  function peindre() {
    const l = tries().filter(k => k.e.rang < 2);
    const k = l.length ? l[page % l.length] : {
      c: { titre: 'Bravo aux participants !', icone: '🏆', couleurs: ['#47224c', '#20546a'], accroche: 'Retrouve le palmarès et les ateliers pour continuer à t’entraîner.' },
      e: { rang: 2, texte: 'Voir le palmarès' }
    };
    const { c, e } = k, t = ecran.getContext('2d'), g = t.createLinearGradient(0, 0, 720, 600); g.addColorStop(0, c.couleurs[0]); g.addColorStop(1, c.couleurs[1]); t.fillStyle = g; t.fillRect(0, 0, 720, 600); t.fillStyle = 'rgba(255,255,255,.09)'; for (const [a, d, q] of [[640, 70, 130], [60, 560, 150]]) { t.beginPath(); t.arc(a, d, q, 0, 7); t.fill(); }
    t.textAlign = 'center'; t.font = '170px sans-serif'; t.fillStyle = '#fff'; t.fillText(c.icone, 360, 196); O.ecrire(t, c.titre, 360, 292, 70, 660, '#ffffff'); t.font = "800 34px Nunito, sans-serif"; t.fillStyle = '#ffffff'; lignes(t, c.accroche.replaceAll('\u00a0', ' '), 630).slice(0, 3).forEach((s, i) => t.fillText(s, 360, 356 + i * 44));
    t.fillStyle = e.rang ? '#ffffff' : '#ffe07a'; t.beginPath(); t.roundRect ? t.roundRect(130, 494, 460, 70, 35) : t.rect(130, 494, 460, 70); t.fill(); O.ecrire(t, e.texte, 360, 542, 38, 420, '#22304a'); E.material.map.needsUpdate = true;
  }
  peindre();
  const titre = O.tableau(O.enseigne('Le coin des champions', '', sombre ? '#101c3d' : '#7e2f3c', 'Hall of Fame · チャンピオン'), 2.5, 0.78, [0, 3.36, 0.1]); f.push(titre); const lampes = Array.from({ length: 13 }, (_, i) => sansOmbre(monde.forme('Sphere', [0.045, 10, 8], mat('#fff3c4', { lueur: '#ffd27a', force: 0.9 }), [-1.98 + i * 0.33, 2.93, 0.32]))).filter(Boolean); f.push(...lampes);
  O.poser(x, 0, z, angle, ...f); const fx = Math.sin(angle), fz = Math.cos(angle), dx = Math.abs(fz) * 2.2 + Math.abs(fx) * 0.32, dz = Math.abs(fz) * 0.32 + Math.abs(fx) * 2.2; monde.bloc(x - dx, x + dx, z - dz, z + dz);
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches; let temps = 0, reste = 5;
  monde.animer((dt) => { if (Math.hypot(monde.joueur.pos.x - x, monde.joueur.pos.z - z) > 22) return; reste -= dt; if (reste <= 0) { reste = calme ? 60 : 5; if (!calme) page++; peindre(); } if (calme) return; temps += dt; for (const c of tourne) c.rotation.y = temps * 0.7; meds.forEach((m, i) => { m.rotation.z = Math.sin(temps * 1.6 + i) * 0.07; }); etoile.position.y = 1.28 + Math.sin(temps * 2) * 0.05; lampes.forEach((l, i) => { l.material.emissiveIntensity = (Math.floor(temps * 2.5) + i) % 3 ? 0.35 : 1.2; }); });
  monde.interaction({ id: 'champions' + (sombre ? '-cyber' : ''), x: x + fx * 1.35, z: z + fz * 1.35, rayon: 2.1, texte: 'Le coin des champions : concours et trophées', icone: '🏆', salle, action: ouvrirConcours });
}
