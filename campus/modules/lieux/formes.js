// Outils communs aux lieux ajoutés : groupes, textures, œuvres accrochées, murs et sols.
import { ANGLAIS } from '../noyau/anglais.js';
export function outillage(monde, racine = null) {
  const ajouter = (o) => (racine ? (racine.add(o), o) : monde.ajouter(o)); // racine : groupe du lieu, masqué quand le joueur est loin
  const { T } = monde;
  const poser = (x, y, z, angle, ...formes) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = angle; for (const f of formes.flat()) if (f) g.add(f); return ajouter(g); };
  const toile = (w, h, dessiner) => { const c = document.createElement('canvas'); c.width = w; c.height = h; dessiner(c.getContext('2d'), w, h); return c; };
  function matiereImage(canvas) { const t = new T.CanvasTexture(canvas); t.colorSpace = 'srgb'; const m = new T.MeshBasicMaterial({ map: t, side: 2 }); monde.quandRanger(() => { t.dispose(); m.dispose(); }); m.userData = { texture: t }; return m; }
  const tableau = (canvas, l, h, [x, y, z] = [0, 0, 0], ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(l, h), matiereImage(canvas)); m.position.set(x, y, z); m.rotation.y = ry; m.userData.aLiberer = true; return m; };
  const image = (src) => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = src; });
  /** Écrit un texte centré en réduisant la taille s'il est trop long. */
  function ecrire(x, t, cx, y, taille, large, couleur = '#3d3934', police = "'Zen Maru Gothic'") { x.fillStyle = couleur; x.textAlign = 'center'; do { x.font = `900 ${taille}px ${police}, Nunito, sans-serif`; taille -= 2; } while (taille > 10 && x.measureText(t).width > large); x.fillText(t, cx, y); }
  const enseigne = (titre, jp, fond = '#7e2f3c', sous = [ANGLAIS[titre], jp].filter(Boolean).join(' · ')) => toile(512, 160, (x) => { x.fillStyle = fond; x.fillRect(0, 0, 512, 160); x.strokeStyle = '#ffda9b'; x.lineWidth = 5; x.strokeRect(9, 9, 494, 142); ecrire(x, titre, 256, sous ? 76 : 96, 52, 460, '#fff8ea'); if (sous) ecrire(x, sous, 256, 124, 28, 440, '#ffda9b'); });
  const mur = (x0, x1, z0, z1, y, h, matiere) => { const m = monde.forme('Box', [x1 - x0, h, z1 - z0], matiere, [(x0 + x1) / 2, y + h / 2, (z0 + z1) / 2]); ajouter(m); monde.bloc(x0, x1, z0, z1); if (h > 1.8) monde.ecran(x0, x1, z0, z1, y + h); return m; };
  const sol = (x0, x1, z0, z1, matiere, y = 0.03) => { const m = monde.forme('Box', [x1 - x0, 0.06, z1 - z0], matiere, [(x0 + x1) / 2, y, (z0 + z1) / 2]); m.castShadow = false; m.receiveShadow = true; return ajouter(m); };
  /** Image d'œuvre dans un cadre ; toute la surface visible vient de l'image validée. */
  function cadre(img, cote, { pixel = false } = {}) {
    const k = Math.min(1, 384 / Math.max(img.width, img.height)), w = Math.max(8, Math.round(img.width * k)), h = Math.max(8, Math.round(img.height * k)), l = img.width >= img.height ? cote : cote * img.width / img.height, ht = l * img.height / img.width;
    const g = new T.Group(), bord = monde.forme('Box', [l + 0.16, ht + 0.16, 0.06], monde.matiere('#8a5a3c'), [0, 0, -0.04]); if (bord) g.add(bord); g.add(tableau(toile(w, h, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.imageSmoothingEnabled = !pixel; x.drawImage(img, 0, 0, w, h); }), l, ht)); return g;
  }
  return { ajouter, poser, toile, tableau, image, ecrire, enseigne, mur, sol, cadre, matiereImage };
}
export const imageSure = (c) => /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(c || '');
