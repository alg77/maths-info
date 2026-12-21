// Pièces de décor communes aux fêtes de l'année (Nouvel An, Hanami, fin d'année).
// Tout passe par la façade monde : chaque objet est retiré quand la fête se termine.
import { el, dialogue } from '../noyau/ui.js';
import { jourParis } from '../noyau/calendrier.js';
import { EDITION } from '../noyau/stockage.js';

/** Entrée du jardin : poteaux du portail en x = ±4, z = 12 ; allée de x = −2 à 2 jusqu'au pont. */
export const PORTE_JARDIN = { x: 0, z: 12 };

export const annee = () => Number((jourParis() || '').slice(0, 4)) || new Date().getFullYear();

/** Lien vers un atelier, avec retour au bon campus. */
export const lienAtelier = (dossier) => `ateliers/${dossier}/?retour=../../${EDITION === 'famille' ? 'famille.html' : 'index.html'}`;

export function pieces(monde) {
  const { T } = monde;
  const groupe = (x, z, angle, ...formes) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = angle || 0; for (const f of formes.flat()) if (f) g.add(f); return monde.ajouter(g); };
  const lumineuse = (c, force = 0.8) => monde.matiere(c, { lueur: c, force });

  /** Lanterne en papier sur un poteau (bonbori). */
  function bonbori(x, z, couleur = '#f7e1df') {
    const bois = monde.matiere('#5b4636'), papier = lumineuse(couleur, 0.55);
    monde.mur(x, z, 0.22);
    return groupe(x, z, 0,
      monde.forme('Cylinder', [0.05, 0.06, 1.25, 8], bois, [0, 0.62, 0]),
      monde.forme('Cylinder', [0.2, 0.17, 0.42, 6], papier, [0, 1.46, 0]),
      monde.forme('Cylinder', [0.23, 0.23, 0.05, 6], bois, [0, 1.69, 0]),
      monde.forme('Cylinder', [0.21, 0.21, 0.05, 6], bois, [0, 1.25, 0]));
  }

  /** Guirlande souple entre deux points : n objets fabriqués par faire(i). */
  function guirlande([x0, y0, z0], [x1, y1, z1], n, creux, faire) {
    const g = new T.Group();
    for (let i = 0; i <= n; i++) { const u = i / n, o = faire(i); if (!o) continue; o.position.set(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(Math.PI * u) * creux, z0 + (z1 - z0) * u); g.add(o); }
    return monde.ajouter(g);
  }

  /** Panneau peint sur deux pieds, face à +z quand angle = 0. */
  function panneau(x, z, angle, canvas, l = 1.9, h = 0.95, y = 1.55) {
    const t = new T.CanvasTexture(canvas); t.colorSpace = 'srgb';
    const m = new T.MeshBasicMaterial({ map: t }), face = new T.Mesh(new T.PlaneGeometry(l, h), m); face.position.set(0, y, 0.045);
    monde.quandRanger(() => { t.dispose(); m.dispose(); face.geometry.dispose(); });
    const bois = monde.matiere('#6a4a35'); monde.mur(x, z, 0.55);
    return groupe(x, z, angle, face, monde.forme('Box', [l + 0.14, h + 0.14, 0.07], bois, [0, y, 0]),
      monde.forme('Cylinder', [0.05, 0.05, y, 8], bois, [-l / 2 + 0.1, y / 2, -0.05]), monde.forme('Cylinder', [0.05, 0.05, y, 8], bois, [l / 2 - 0.1, y / 2, -0.05]));
  }

  /** Toile écrite avec la charte du campus. */
  function affiche(titre, jp, lignes, fond = '#7e2f3c', w = 640, h = 320) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
    x.fillStyle = fond; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffda9b'; x.lineWidth = 6; x.strokeRect(12, 12, w - 24, h - 24);
    x.textAlign = 'center'; x.fillStyle = '#ffe6b8'; x.font = "900 54px 'Hiragino Maru Gothic ProN', 'Zen Maru Gothic', sans-serif"; x.fillText(jp, w / 2, 86);
    x.fillStyle = '#fff8ea'; x.font = "900 46px 'Zen Maru Gothic', Nunito, sans-serif"; x.fillText(titre, w / 2, 150, w - 60);
    x.font = "700 28px Nunito, sans-serif"; lignes.forEach((l, i) => x.fillText(l, w / 2, 205 + i * 40, w - 60));
    return c;
  }

  /** Petits objets répétés en un seul dessin (pétales, lucioles, étincelles). */
  function nuee(n, taille, couleur, forme = 'Sphere') {
    if (!T.InstancedMesh || !T.MeshBasicMaterial) return null;
    const geo = forme === 'Plane' ? new T.PlaneGeometry(taille, taille * 0.7) : new T.SphereGeometry(taille, 6, 4);
    const mat = new T.MeshBasicMaterial({ color: couleur, side: 2, transparent: true, opacity: 0.95 });
    const m = new T.InstancedMesh(geo, mat, n); m.castShadow = false; m.frustumCulled = false; m.userData.aLiberer = true;
    monde.ajouter(m); monde.quandRanger(() => { geo.dispose(); mat.dispose(); });
    return m;
  }

  return { groupe, lumineuse, bonbori, guirlande, panneau, affiche, nuee };
}

/** Fenêtre de découverte : traditions, mot en japonais et une petite question de maths avec sa réponse cachée. */
export function decouverte({ id, titre, sousTitre, couleur, intro, traditions, mot, question, liens = [] }) {
  const reponse = el('p', { class: 'imc-reponse', hidden: true }, question.reponse);
  const d = dialogue({ id, titre, sousTitre, couleur },
    el('p', {}, intro),
    el('ul', { class: 'imc-traditions' }, ...traditions.map(([nom, texte]) => el('li', {}, el('b', {}, nom), ' : ', texte))),
    mot ? el('p', { class: 'imc-mot' }, el('span', { lang: 'ja', style: { fontSize: '1.35em', fontWeight: '900' } }, mot.jp), ` (${mot.romaji}) : ${mot.sens}`) : null,
    el('div', { class: 'imc-question', style: { background: '#fbf6ec', borderRadius: '12px', padding: '10px 14px', margin: '10px 0' } },
      el('p', { style: { margin: '0 0 6px' } }, el('b', {}, '🧮 Petite question : '), question.texte),
      el('button', { class: 'imc-b leger', type: 'button', onclick: (e) => { reponse.hidden = false; e.currentTarget.remove(); } }, 'Voir la réponse'), reponse),
    el('div', { class: 'imc-rang' }, ...liens.map(([texte, f]) => el('button', { class: 'imc-b', type: 'button', onclick: () => { d.fermer(); f(); } }, texte)),
      el('button', { class: 'imc-b leger', type: 'button', onclick: () => d.fermer() }, 'Fermer')));
  return d;
}

/** Décomposition en facteurs premiers, écrite pour un élève : 2025 = 3 × 3 × 3 × 3 × 5 × 5. */
export function facteurs(n) { const f = []; let m = n; for (let p = 2; p * p <= m; p++) while (m % p === 0) { f.push(p); m /= p; } if (m > 1) f.push(m); return f; }
