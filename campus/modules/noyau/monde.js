// Façade du monde 3D. Les modules passent par elle et jamais directement par window.__campus :
// si le campus change, seul ce fichier est à adapter.
//
// Chaque module reçoit son propre « monde » : tout ce qu'il ajoute (objets, interactions, murs, animations,
// éléments de page) est noté, puis retiré en une fois par ranger(). Une erreur dans une animation arrête
// cette animation seulement, pas le campus.
import { el, poserStyle } from './ui.js';

/** Attend que le monde 3D soit construit (il l'est seulement après le choix du joueur). */
export function quandPret(suite) {
  const t = setInterval(() => {
    const c = window.__campus;
    if (c?.ctx?.scene && c.player) { clearInterval(t); suite(c); }
  }, 300);
  return () => clearInterval(t);
}

let outils = null;
// Classes de Three.js récupérées sur les objets déjà présents : pas de seconde copie de la bibliothèque (700 Ko).
function outils3D(C) {
  if (outils) return outils;
  const T = {};
  C.ctx.scene.traverse((o) => {
    if (o.isInstancedMesh) { T.InstancedMesh ||= o.constructor; return; }
    if (o.isSkinnedMesh) return;
    if (o.type === 'Group') T.Group ||= o.constructor;
    if (o.isSprite) { T.Sprite ||= o.constructor; T.SpriteMaterial ||= o.material.constructor; }
    if (!o.isMesh) return;
    T.Mesh ||= o.constructor;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (o.geometry) T[o.geometry.type] ||= o.geometry.constructor;
    if (m) { T[m.type] ||= m.constructor; if (m.color) T.Color ||= m.color.constructor; if (m.map?.isCanvasTexture) T.CanvasTexture ||= m.map.constructor; }
  });
  T.Vector3 = C.player.pos.constructor;
  T.Matrix4 = C.ctx.scene.matrix.constructor;
  return (outils = T);
}

export function creerMonde(C, nom) {
  const ctx = C.ctx, T = outils3D(C), defaire = [];
  const note = (f) => { defaire.push(f); };
  const retirer = (liste, x) => { const i = liste.indexOf(x); if (i >= 0) liste.splice(i, 1); };
  const v = new T.Vector3();

  const monde = {
    nom, T, joueur: C.player, poses: C.POSES || {},
    estCommence: () => !!ctx.isStarted?.(),
    estOccupe: () => !!ctx.uiOpen?.() || !!document.querySelector('.imc-fond'),
    estQualiteLegere: () => ctx.settings.quality === 'legere',

    ajouter(objet) { objet.userData.module = nom; ctx.scene.add(objet); note(() => { objet.parent?.remove(objet); objet.traverse((o) => { if (o.userData.aLiberer) { o.geometry?.dispose?.(); o.material?.dispose?.(); } }); }); return objet; },
    /** Matière mate ; options : brillance propre (emissive), intensité. */
    matiere(couleur, { lueur, force = 0.8, rugosite = 0.7 } = {}) {
      const M = T.MeshStandardMaterial || T.MeshLambertMaterial || T.MeshBasicMaterial;
      return new M({ color: couleur, roughness: rugosite, ...(lueur ? { emissive: lueur, emissiveIntensity: force } : {}) });
    },
    /** forme('Cylinder', [rayonHaut, rayonBas, hauteur, segments], matiere, [x, y, z], [rx, ry, rz]) ; null si la forme n'existe pas dans le campus. */
    forme(type, tailles, matiere, position = [0, 0, 0], rotation) {
      const G = T[type + 'Geometry']; if (!G) return null;
      const m = new T.Mesh(new G(...tailles), matiere);
      m.position.set(...position); if (rotation) m.rotation.set(...rotation);
      m.castShadow = true; m.userData.aLiberer = true; return m;
    },
    mur(x, z, rayon) { const c = { t: 'c', x, z, r: rayon, module: nom }; ctx.colliders.push(c); note(() => retirer(ctx.colliders, c)); },
    bloc(x0, x1, z0, z1) { const c = { t: 'b', x0, x1, z0, z1, module: nom }; ctx.colliders.push(c); note(() => retirer(ctx.colliders, c)); },
    /** Cloison que la caméra ne traverse pas. */
    ecran(x0, x1, z0, z1, h = 40) { const c = { x0, x1, z0, z1, y0: -1, y1: h }; ctx.camBoxes.push(c); note(() => retirer(ctx.camBoxes, c)); },
    retirerObstacle: (c) => retirer(ctx.colliders, c),
    obstacle(c) { c.module = nom; ctx.colliders.push(c); note(() => retirer(ctx.colliders, c)); return c; },
    /** Remplace l'ouverture du passeport ; f reçoit la fonction d'origine. Les appels avec une page précise gardent l'original. */
    surPasseport(f) { const avant = ctx.openPassport; if (!avant) return; ctx.openPassport = (...a) => (a.length ? avant(...a) : f(() => avant('carnet'))); note(() => { ctx.openPassport = avant; }); },
    ouvrirCarte() { document.getElementById('bMap')?.click(); },
    obstacles: () => ctx.colliders,
    camera: () => ctx.camera,
    // Caméra temporaire de l’atelier. L’état du joueur et la caméra de jeu restent inchangés.
    photoDepuis(position,cible){
      const cam=ctx.camera.clone()
      cam.position.set(...position);cam.lookAt(...cible);cam.fov=49;cam.updateProjectionMatrix()
      try{ctx.renderer.render(ctx.scene,cam);return ctx.renderer.domElement.toDataURL('image/jpeg',.91)}
      finally{ctx.renderer.render(ctx.scene,ctx.camera)}
    },
    estTactile: () => !!ctx.isTouch,
    /** Nom de lieu affiché en haut à gauche, pour les lieux que le campus ne connaît pas. */
    nommerLieu(jp, nom, detail) { for (const [id, t] of [['locJp', jp], ['locFr', nom], ['locSub', detail]]) { const e = document.getElementById(id); if (e) e.textContent = t; } },
    /** Zone d'interaction (touche E, clic, bouton tactile). */
    interaction({ id, x, z, rayon = 2, texte, icone = '✨', salle = 'hall', hauteur = 1.4, action }) {
      const cle = `module.${nom}.${id}`;
      let hit = null;
      if (T.BoxGeometry && T.MeshBasicMaterial) {
        hit = new T.Mesh(new T.BoxGeometry(1, hauteur, 1), new T.MeshBasicMaterial()); hit.position.set(x, hauteur / 2 + 0.05, z); hit.visible = false; hit.updateMatrixWorld(); hit.userData.aLiberer = true;
        monde.ajouter(hit);
      }
      ctx.A[cle] = () => action();
      const it = ctx.interact({ id: cle, x, z, r: rayon, label: texte, icon: icone, action: cle, room: salle, hit });
      note(() => { retirer(ctx.interacts, it); delete ctx.A[cle]; });
      return it;
    },
    oublier(it) { retirer(ctx.interacts, it); delete ctx.A[it.action]; it.hit?.parent?.remove(it.hit); },
    /** Animation appelée à chaque image : f(dt, t). */
    animer(f) {
      let actif = true;
      const pas = (dt, t) => { if (!actif) return; try { f(dt, t); } catch (e) { actif = false; console.warn(`[campus:${nom}] animation arrêtée`, e); } };
      ctx.onUpdate(pas); note(() => { actif = false; retirer(ctx.updaters, pas); });
    },
    distance: (x, z) => Math.hypot(C.player.pos.x - x, C.player.pos.z - z),
    page(element) { document.body.append(element); note(() => element.remove()); return element; },
    minuterie(f, ms) { const t = setTimeout(f, ms); note(() => clearTimeout(t)); },
    message(texte, icone = '✨', ms = 4000) { try { ctx.toast(texte, icone, ms); } catch { /* le message est facultatif */ } },
    son(nomSon) { try { ctx.sfx(nomSon); } catch { /* muet */ } },
    quandRanger: note,

    /** Bulle de texte accrochée à un point du monde. */
    bulle(x, y, z, surClic) {
      poserStyle();
      const b = monde.page(el('button', { class: 'imc-bulle', type: 'button', tabindex: '-1', onclick: surClic })); b.hidden = true;
      let fin = 0;
      monde.animer((dt) => {
        if (fin <= 0 || monde.estOccupe()) { if (fin > 0) fin -= dt; b.hidden = true; return; }
        fin -= dt; v.set(x, y, z).project(ctx.camera);
        const r = ctx.renderer.domElement.getBoundingClientRect(), px = (v.x + 1) / 2 * r.width, py = (1 - v.y) / 2 * r.height;
        b.hidden = v.z > 1 || px < 0 || px > r.width || py < 0 || py > r.height;
        b.style.left = Math.max(125, Math.min(r.width - 125, px)) + 'px'; b.style.top = py + 'px';
      });
      return { dire(texte, secondes = 7) { b.textContent = texte; fin = secondes; }, get visible() { return fin > 0; } };
    },

    /** Personnage fabriqué par le générateur d'avatars du campus. Le joueur retrouve aussitôt le sien. */
    personnage(configuration) {
      const mien = C.player.ch.cfg; let perso = null;
      try { ctx.setAvatar(configuration); perso = C.player.ch; } finally { ctx.setAvatar(mien); }
      if (!perso || perso === C.player.ch) return null;
      monde.ajouter(perso.root); return perso;
    },

    /** Demande une saison (aperçu ou événement) tant que le réglage du joueur est « auto ». */
    imposerSaison(saison) {
      const s = ctx.settings; if (s.season !== 'auto' || ctx.season === saison) return;
      const appliquer = (val) => { const avant = s.season; s.season = val; try { ctx.applySeason(); } finally { s.season = avant; } };
      appliquer(saison); note(() => { if (s.season === 'auto') appliquer('auto'); });
    },

    /** Éléments du décor d'origine (forêt) qui dépassent du sol dans un rectangle : masqués pendant la visite, remis ensuite. */
    clairiere(x0, x1, z0, z1, sauf) {
      let l = null; const p = new T.Vector3(), m = new T.Matrix4();
      const chercher = () => { const r = []; ctx.scene.updateMatrixWorld(); ctx.scene.traverse((o) => {
        const a = o.isMesh && !o.isSkinnedMesh && o.geometry?.attributes?.position; if (!a) return; for (let q = o; q; q = q.parent) if (q === sauf || q === C.player.root || q === C.player.ch?.root || q.userData.module) return;
        const n = o.isInstancedMesh ? o.count : 1, pas = Math.max(1, Math.floor(a.count / (n > 50 ? 12 : 4000)));
        for (let i = 0; i < n; i++) { if (o.isInstancedMesh) { o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); } else m.copy(o.matrixWorld); for (let k = 0; k < a.count; k += pas) { p.fromBufferAttribute(a, k).applyMatrix4(m); if (p.y > 0.4 && p.y < 30 && p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1) { r.push(o); return; } } } }); return r; };
      const montrer = () => { l?.forEach((o) => { o.visible = true; }); l = null; }; note(montrer);
      return { masquer() { if (!l) { l = chercher().filter((o) => o.visible); l.forEach((o) => { o.visible = false; }); } return l; }, montrer };
    },
    /** Même façade, avec une origine déplacée : un lieu se décrit autour de son propre centre. */
    decale(dx, dz) {
      const P = C.player, pos = { get x() { return P.pos.x - dx; }, get y() { return P.pos.y; }, get z() { return P.pos.z - dz; } };
      return Object.assign(Object.create(monde), {
        joueur: { pos, get ch() { return P.ch; }, teleport: (x, z, ry) => P.teleport(x + dx, z + dz, ry) },
        mur: (x, z, r) => monde.mur(x + dx, z + dz, r), bloc: (a, b, c, d) => monde.bloc(a + dx, b + dx, c + dz, d + dz), ecran: (a, b, c, d, h) => monde.ecran(a + dx, b + dx, c + dz, d + dz, h),
        interaction: (o) => monde.interaction({ ...o, x: o.x + dx, z: o.z + dz }), distance: (x, z) => monde.distance(x + dx, z + dz),
      });
    },

    ranger() { for (const f of defaire.splice(0).reverse()) { try { f(); } catch (e) { console.warn(`[campus:${nom}] rangement`, e); } } },
  };
  return monde;
}
