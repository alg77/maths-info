// Ateliers Matsuri dans le campus : une affiche dans le hall et, au jardin, un stand où sont accrochées
// les créations validées de la classe (lanternes en vrai volume, inclinées comme dans la simulation, et pixel art).
import { el, dialogue } from '../../noyau/ui.js';
import { onglet } from '../../noyau/stockage.js';
import * as session from '../../identite/session.js';
import { fabriqueLanterne } from '../../lieux/lanterne.js';
import { decoder, mean, shapes } from '../../../ateliers/matsuri/src/modele.js';
import { sprite, bitmap, motifSvg } from '../../../ateliers/matsuri/src/art.js';
import { morceaux } from '../../../ateliers/matsuri/src/modele.js';

const AFFICHE = { x: 6.9, z: -5.6, angle: -0.6 }, STAND = { x: 21.6, z: 36 }; // pelouse libre, près de la fête
const LANTERNES = [0.85, 2.35, 3.85], PIXELS = [-0.85, -2.4, -3.95]; // vu de face : lanternes à gauche, pixels à droite

const image = (src) => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = src; });

export function installer({ monde, edition, eleve }) {
  const { T } = monde, bois = monde.matiere('#8a5a3c'), rouge = monde.matiere('#b5483f'), papier = monde.matiere('#fff4dc', { lueur: '#ffcf7d', force: 0.75 });
  let fini = false; monde.quandRanger(() => { fini = true; });
  const poser = (x, z, angle, ...formes) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = angle; for (const f of formes) if (f) g.add(f); return monde.ajouter(g); };
  const lampion = (x, y, z, r = 0.16) => [monde.forme('Sphere', [r, 14, 10], papier, [x, y, z]), monde.forme('Cylinder', [r * 0.5, r * 0.5, 0.05, 12], rouge, [x, y + r * 0.95, z]), monde.forme('Cylinder', [r * 0.5, r * 0.5, 0.05, 12], rouge, [x, y - r * 0.95, z])];

  // ---------------------------------------------------------------- textures et tableaux
  function matiereImage(canvas) {
    const t = new T.CanvasTexture(canvas); t.colorSpace = 'srgb';
    const m = new T.MeshBasicMaterial({ map: t, side: 2 }); monde.quandRanger(() => { t.dispose(); m.dispose(); }); return m;
  }
  function toile(w, h, dessiner) { const c = document.createElement('canvas'); c.width = w; c.height = h; dessiner(c.getContext('2d')); return c; }
  const tableau = (canvas, l, h) => new T.Mesh(new T.PlaneGeometry(l, h), matiereImage(canvas));
  const panneau = (titre, sous) => toile(512, 256, (x) => {
    x.fillStyle = '#7e2f3c'; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#ffda9b'; x.lineWidth = 6; x.strokeRect(14, 14, 484, 228);
    x.fillStyle = '#fff8ea'; x.textAlign = 'center'; const ecrire = (t, taille, y) => { do { x.font = `800 ${taille}px Nunito, "Segoe UI", sans-serif`; taille -= 2; } while (x.measureText(t).width > 430); x.fillText(t, 256, y); }; ecrire(titre, 66, sous ? 122 : 150); x.font = '700 32px Nunito, "Segoe UI", sans-serif'; x.fillStyle = '#ffda9b'; if (sous) ecrire(sous, 34, 184);
  });

  // ---------------------------------------------------------------- affiche du hall
  const affiche = poser(AFFICHE.x, AFFICHE.z, AFFICHE.angle, monde.forme('Cylinder', [0.05, 0.05, 2.1, 10], bois, [-0.85, 1.05, 0]), monde.forme('Cylinder', [0.05, 0.05, 2.1, 10], bois, [0.85, 1.05, 0]), monde.forme('Box', [1.9, 0.08, 0.1], bois, [0, 2.1, 0]), ...lampion(-0.85, 2.36, 0), ...lampion(0.85, 2.36, 0));
  const ecriteau = tableau(panneau('Matsuri', 'Lanternes et pixels'), 1.56, 0.78); ecriteau.position.set(0, 1.5, 0.02); affiche.add(ecriteau);
  monde.mur(AFFICHE.x, AFFICHE.z, 0.7);
  monde.interaction({ id: 'affiche', x: AFFICHE.x, z: AFFICHE.z, rayon: 2, texte: 'Les ateliers Matsuri', icone: '🏮', action: () => ouvrir(true) });

  // ---------------------------------------------------------------- stand du jardin
  const { x: X, z: Z } = STAND, L = 8.8;
  poser(X, Z, Math.PI, ...[-L / 2, 0, L / 2].flatMap((x) => [monde.forme('Cylinder', [0.09, 0.11, 3.1, 12], rouge, [x, 1.55, 0])]), monde.forme('Box', [L + 0.8, 0.16, 0.3], rouge, [0, 3.12, 0]), monde.forme('Box', [L + 1.2, 0.09, 0.5], bois, [0, 3.25, 0]), ...[-L / 2, L / 2].flatMap((x) => lampion(x, 3.55, 0, 0.2)));
  const enseigne = tableau(panneau('Jardin des lanternes', ''), 2.2, 1.1); // face au promeneur qui arrive du campus
  const gE = poser(X, Z - 0.2, Math.PI, enseigne); enseigne.position.set(0, 3.95, 0); gE.userData.enseigne = true;
  for (const x of [-L / 2, 0, L / 2]) monde.mur(X + x, Z, 0.3);
  // mur des pixels, derrière les lanternes
  const ZM = Z + 0.5; poser(X, ZM, Math.PI, monde.forme('Box', [L / 2, 2.3, 0.12], monde.matiere('#d9cdb2'), [L / 4, 1.35, 0]), monde.forme('Box', [L / 2 + 0.2, 0.1, 0.3], bois, [L / 4, 2.54, 0]));
  for (let x = -4.2; x <= 0; x += 0.7) monde.mur(X + x, ZM, 0.35);
  monde.interaction({ id: 'stand', x: X, z: Z - 0.4, rayon: 3.6, texte: 'Créer une lanterne ou un pixel art', icone: '🏮', salle: 'jardin', action: () => ouvrir(false) });

  // ---------------------------------------------------------------- œuvres
  const fabrique = fabriqueLanterne(monde, matiereImage), suspendues = [];
  function accrocherLanterne(i, h, art, dessous) { const y = h.calque ? 2.15 : 2.35, g = fabrique(h, art, dessous, 3.04 - y); g.position.set(X + LANTERNES[i], y, Z); monde.ajouter(g); suspendues.push(g); }
  const motifMural = (img, teinte, zone) => toile(256, 256, (x) => { x.fillStyle = teinte; x.fillRect(0, 0, 256, 256); x.imageSmoothingEnabled = !!zone; const a = zone || [0, 0, img.width, img.height]; x.drawImage(img, ...a, 31, 31, 194, 194); });
  function accrocherPixel(i, img, lisse) {
    const c = toile(256, 256, (x) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 256); x.imageSmoothingEnabled = lisse; const k = Math.min(256 / img.width, 256 / img.height), w = img.width * k, h = img.height * k; x.drawImage(img, (256 - w) / 2, (256 - h) / 2, w, h); });
    const t = tableau(c, 1.2, 1.2), cadre = monde.forme('Box', [1.36, 1.36, 0.06], bois, [0, 0, -0.05]), g = new T.Group(); g.add(t); if (cadre) g.add(cadre);
    g.position.set(X + PIXELS[i], 1.45, ZM - 0.13); g.rotation.y = Math.PI; monde.ajouter(g);
  }

  async function exposer() {
    let lanternes = [], pixels = [];
    if (edition === 'eleves' && session.estActif() && eleve()) {
      const lire = (atelier) => session.requete('galerie', { portee: 'classe', atelier }).then((r) => r.oeuvres.filter((o) => /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(o.contenu))).catch(() => []);
      [lanternes, pixels] = await Promise.all([lire('hoshi-matsuri'), lire('pixel-matsuri')]);
      lanternes = lanternes.map((o) => ({ ...o, h: o.modele && decoder(o.modele) })).filter((o) => o.h);
    }
    if (fini) return;
    const base = { card: 250, top: 250, rod: 2, paper: 70, weight: 0, corner: 0, height: 120, faces: true, calque: false };
    for (let i = 0; i < LANTERNES.length; i++) {
      const o = lanternes[i];
      if (o) {
        const img = await image(o.contenu), r = img.width / 768; if (fini) return;
        accrocherLanterne(i, o.h, motifMural(img, o.h.tint, [46 * r, 686 * r, 292 * r, 292 * r]), o.h.calque ? toile(384, 336, (x) => x.drawImage(img, 384 * r, 640 * r, 384 * r, 336 * r, 0, 0, 384, 336)) : null);
      } else if (i % 2) { // place libre : l'exemple « Un jardin suspendu »
        const v = [[35, 105], [125, 105], [80, 27]], svg = `<svg xmlns="http://www.w3.org/2000/svg" width="384" height="336" viewBox="0 0 160 140"><defs>${[0, 1, 2].map((k) => motifSvg(k, 'm' + k, 9)).join('')}</defs><rect width="160" height="140" fill="#fffaf2"/>${morceaux(v).map((m, k) => `<polygon points="${m.map((q) => q.join(',')).join(' ')}" fill="url(#m${k % 3})" stroke="#4a3a36" stroke-width=".7"/>`).join('')}</svg>`;
        const img = await image('data:image/svg+xml,' + encodeURIComponent(svg)); if (fini) return;
        accrocherLanterne(i, { ...base, v, pin: mean(v), height: 50, top: 90, rod: 0.1, faces: false, calque: true }, null, toile(384, 336, (x) => x.drawImage(img, 0, 0)));
      } else { const n = [1, 2][i / 2 % 2], img = await image(bitmap(sprite(n), 16)); if (fini) return; accrocherLanterne(i, { ...base, v: shapes[i / 2 % 2], pin: mean(shapes[i / 2 % 2]) }, motifMural(img, ['#ffdb94', '#f3d3d0'][i / 2 % 2])); }
      const px = pixels[i], img = await image(px ? px.contenu : bitmap(sprite([0, 3, 8][i]), 16, '#ffffff')); if (fini) return;
      accrocherPixel(i, img, !!px);
    }
  }
  exposer().catch((e) => console.warn('[campus:matsuri] exposition', e));
  monde.animer((_, t) => suspendues.forEach((g, i) => { g.rotation.y = Math.sin(t * 0.35 + i * 1.3) * 0.55; })); // le fil se vrille doucement ; l'inclinaison reste celle du calcul

  // ---------------------------------------------------------------- choix de l'atelier
  function ouvrir(depuisHall) {
    if (document.getElementById('matsuriDlg')) return;
    const page = edition === 'eleves' ? 'eleves.html' : 'index.html';
    const lien = (module, titre, detail, fort) => el('a', { class: 'imc-b ' + (fort ? 'fort' : ''), 'data-module': module, href: `ateliers/matsuri/?module=${module}&retour=../../${page}`, onclick: () => onglet.effacer('imc.retour') }, titre, el('small', {}, detail));
    const d = dialogue({ id: 'matsuriDlg', titre: '🏮 Les ateliers Matsuri', sousTitre: '祭り · Fabriquer, calculer, exposer' },
      el('div', { class: 'imc-grille' }, lien('hoshi', 'Hoshi Matsuri', 'trouver l’équilibre d’une lanterne', true), lien('pixel', 'Pixel Matsuri', 'agrandir un dessin en fresque', true), lien('book', 'Carnet de motifs', 'douze idées de départ'), lien('museum', 'Exposition', 'les créations validées'),
      el('a',{class:'imc-b fort',href:'ateliers/create/?module=hoshi'},'Hoshi · Studio',el('small',{},'Six modèles, lest et support')),
      el('a',{class:'imc-b fort',href:'ateliers/create/?module=pixel'},'Pixel · Studio',el('small',{},'Grilles rectangles, mur et équipes')),
      el('a',{class:'imc-b',href:'ateliers/create/'},'Imagine Create',el('small',{},'Reprendre ou découvrir les quatre studios en expérimentation'))),
      el('div', { class: 'imc-rang' }, depuisHall ? el('button', { class: 'imc-b', onclick: () => { d.fermer(); monde.joueur.teleport(X, Z - 6.5, 0); } }, 'Aller au jardin des lanternes') : el('span'), el('button', { class: 'imc-b leger', onclick: () => d.fermer() }, 'Fermer')),
      session.estActif() && edition === 'eleves' && !eleve() ? el('p', { class: 'imc-note' }, 'Sans carte élève, ton travail reste sur cet appareil.') : null);
  }
}
