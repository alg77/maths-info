/* Imagine Campus — module saisonnier « Mission Noël »
 * Du 1er décembre au 6 janvier, un lutin de Noël attend dans le hall, à gauche de l'entrée.
 * Quand on arrive dans le campus, il interpelle le joueur, lui parle de la Mission Noël,
 * demande sa classe et ouvre la bonne version du jeu. Le personnage du joueur reçoit
 * un bonnet de Noël (qu'on peut enlever en reparlant au lutin).
 *
 * Installation : copier ce fichier à côté de index.html et eleves.html, puis ajouter
 *   <script src="mission-noel.js" defer></script>
 * juste avant </body> dans les deux pages. Pour l'essayer hors saison : index.html?noel
 *
 * Le module n'utilise que ce que le campus expose déjà (window.__campus) :
 * il ne modifie ni les sauvegardes du campus ni son code.
 */
(() => {
  'use strict';
  // ---------------------------------------------------------------- réglages
  const GAME_URL = 'escape/';              // adresse du jeu Mission Noël (relative au campus : dossier campus/escape/)
  const SPOT = { x: -1.9, z: 3.3 };         // place du lutin dans le hall (juste devant l'entrée, à gauche)
  const NAME = 'Grelot';                    // prénom du lutin

  const now = new Date(), mo = now.getMonth(), day = now.getDate();
  const forced = /[?&]noel\b/.test(location.search);
  if (!forced && !(mo === 11 || (mo === 0 && day <= 6))) return;
  const ELEVES = /eleves/i.test(location.pathname);

  // ---------------------------------------------------------------- utilitaires
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } },
  };
  const pkey = (k) => `campus.p.${LS.get('campus.activeProfile', 'invite')}.noel.${k}`;
  const el = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (v == null) continue; if (k === 'style') Object.assign(e.style, v); else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); } for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(c)); return e; };

  function whenReady(cb) {
    const t = setInterval(() => { const c = window.__campus; if (c && c.ctx && c.player && c.ctx.scene) { clearInterval(t); try { cb(c); } catch (e) { console.warn('[mission-noel]', e); } } }, 400);
  }

  whenReady((C) => {
    const ctx = C.ctx, P = C.player, scene = ctx.scene;
    // Classes de Three.js récupérées sur les objets du campus (pas de seconde copie de la bibliothèque)
    const K = {}; scene.traverse((o) => {
      if (o.isMesh && !K.Mesh) K.Mesh = o.constructor;
      if (o.type === 'Group' && !K.Group) K.Group = o.constructor;
      if (o.isMesh) { const g = o.geometry; if (g && !K[g.type]) K[g.type] = g.constructor; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && !K[m.type]) K[m.type] = m.constructor; }
    });
    K.Vector3 = P.pos.constructor;
    const Mat = K.MeshStandardMaterial || K.MeshLambertMaterial || K.MeshBasicMaterial;
    const mat = (color) => new Mat({ color, roughness: 0.7 });

    // ---------------------------------------------------------------- bonnet de Noël
    function santaHat(scale = 1) {
      const g = new K.Group();
      const add = (geo, color, pos, rot) => { const m = new K.Mesh(geo, mat(color)); m.position.set(...pos); if (rot) m.rotation.set(...rot); m.castShadow = true; g.add(m); return m; };
      if (K.ConeGeometry) add(new K.ConeGeometry(0.2, 0.36, 20), '#c8343b', [0.02, 0.17, -0.02], [-0.35, 0, -0.18]);
      if (K.TorusGeometry) add(new K.TorusGeometry(0.19, 0.055, 10, 24), '#fffaf2', [0, 0, 0], [Math.PI / 2 - 0.12, 0, 0]);
      else if (K.CylinderGeometry) add(new K.CylinderGeometry(0.24, 0.24, 0.09, 20), '#fffaf2', [0, 0, 0]);
      if (K.SphereGeometry) add(new K.SphereGeometry(0.065, 12, 10), '#fffaf2', [0.1, 0.3, -0.1]);
      g.scale.setScalar(scale);
      return g;
    }
    const hatOn = () => LS.get(pkey('bonnet'), false);
    let playerHat = null;
    function syncPlayerHat() {
      const anchor = P.ch && (P.ch.accAnchor || P.ch.head);
      if (!anchor) return;
      if (hatOn()) {
        if (!playerHat) playerHat = santaHat(1.05);
        if (playerHat.parent !== anchor) { playerHat.parent?.remove(playerHat); anchor.add(playerHat); playerHat.position.set(0, P.ch.isAnimal ? 0.47 : 0.5, -0.01); }
      } else if (playerHat?.parent) playerHat.parent.remove(playerHat);
    }

    // ---------------------------------------------------------------- le lutin
    // On fabrique le lutin avec le propre générateur d'avatars du campus, puis on rend au joueur son personnage.
    let elf = null;
    try {
      const mine = P.ch.cfg;
      ctx.setAvatar({ kind: 'animal', species: 'shiba', fur: 0, markings: 'aucune', eyes: 1, expr: 'joyeux', outfit: 'pull', outfitColor: '#c8343b', hat: 'aucun', extra: 'aucun', tails: 1 });
      elf = P.ch;
      ctx.setAvatar(mine);
    } catch (e) { console.warn('[mission-noel] avatar', e); }
    if (!elf || elf === P.ch) return;
    scene.add(elf.root);
    elf.root.position.set(SPOT.x, 0, SPOT.z);
    elf.root.rotation.y = 0.5;
    try { ctx.colliders.push({ t: 'c', x: SPOT.x, z: SPOT.z, r: 0.45 }); } catch { }
    const elfHat = santaHat(1.05); (elf.accAnchor || elf.head).add(elfHat); elfHat.position.set(0, 0.47, -0.01);
    // petit sac de cadeaux à ses pieds
    if (K.SphereGeometry) { const sack = new K.Mesh(new K.SphereGeometry(0.32, 14, 12), mat('#a9784f')); sack.scale.set(1, 1.15, 1); sack.position.set(SPOT.x + 0.55, 0.33, SPOT.z + 0.15); scene.add(sack); if (K.BoxGeometry) { const gift = new K.Mesh(new K.BoxGeometry(0.28, 0.24, 0.28), mat('#9fb79b')); gift.position.set(SPOT.x - 0.55, 0.12, SPOT.z + 0.2); gift.rotation.y = 0.4; scene.add(gift); } }
    try { elf.setPose?.(C.POSES?.idle, 30); } catch { }

    // zone cliquable + interaction (E) comme Momiji
    let hit = null;
    if (K.BoxGeometry && K.MeshBasicMaterial) { hit = new K.Mesh(new K.BoxGeometry(1, 1.4, 1), new K.MeshBasicMaterial()); hit.position.set(SPOT.x, 0.75, SPOT.z); hit.visible = false; hit.updateMatrixWorld(); scene.add(hit); }
    ctx.A['noel.lutin'] = () => openDialog();
    ctx.interact({ id: 'noel-lutin', x: SPOT.x, z: SPOT.z, r: 2.1, label: `Parler à ${NAME}, le lutin de Noël`, icon: '🎄', action: 'noel.lutin', room: 'hall', hit });

    // ---------------------------------------------------------------- bulle au-dessus du lutin
    const css = el('style', {}, `
      #noelBubble{position:fixed;z-index:40;transform:translate(-50%,-100%);background:#fffdf8;color:#3d3934;border:2px solid #c8343b;border-radius:16px;padding:7px 12px;font:700 15px/1.3 var(--f-body,Nunito,sans-serif);box-shadow:0 8px 24px rgba(61,57,52,.22);pointer-events:auto;cursor:pointer;max-width:240px;text-align:center;transition:opacity .3s}
      #noelBubble::after{content:'';position:absolute;left:50%;bottom:-9px;margin-left:-8px;border:8px solid transparent;border-top-color:#c8343b;border-bottom:0}
      #noelBubble.hide{opacity:0;pointer-events:none}
      #noelDlg{position:fixed;inset:0;z-index:300;display:flex;align-items:center;justify-content:center;background:rgba(61,57,52,.35);padding:16px}
      #noelDlg .box{background:var(--paper,#fffdf8);color:var(--ink,#3d3934);border-radius:22px;box-shadow:var(--shadow,0 18px 50px rgba(61,57,52,.22));width:min(560px,100%);max-height:92vh;overflow:auto;padding:18px 20px;font:16px/1.5 var(--f-body,Nunito,sans-serif);border-top:8px solid #c8343b}
      #noelDlg h2{font:900 22px/1.2 var(--f-title,'Zen Maru Gothic',sans-serif);margin:0 0 2px}
      #noelDlg .jp{color:#9a7449;font-size:13px;margin-bottom:10px}
      #noelDlg .say{background:var(--cream,#fbf6ec);border-radius:14px;padding:10px 14px;min-height:64px}
      #noelDlg .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:10px;margin-top:12px}
      #noelDlg button,#noelDlg a.b{font:800 16px/1.2 var(--f-body,Nunito,sans-serif);border:0;border-radius:14px;padding:12px 10px;min-height:48px;cursor:pointer;background:var(--sage-l,#dfe8d9);color:var(--ink,#3d3934);text-decoration:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;text-align:center}
      #noelDlg a.b.go{background:#c8343b;color:#fff}
      #noelDlg .b small{font-weight:600;font-size:12px;opacity:.85}
      #noelDlg button[disabled]{opacity:.5;cursor:default}
      #noelDlg .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;justify-content:space-between}
      #noelDlg .ghost{background:transparent;border:2px solid var(--cream-d,#f1e8d6)}
      #noelDlg :focus-visible{outline:3px solid #c39a6b;outline-offset:2px}`);
    document.head.append(css);
    const bubble = el('div', { id: 'noelBubble', class: 'hide', role: 'button', tabindex: '0', onclick: () => openDialog() }, 'Psst ! Hé, toi ! 🎄');
    document.body.append(bubble);
    let bubbleUntil = 0;
    const v = new K.Vector3();
    function placeBubble() {
      const show = Date.now() < bubbleUntil && !document.getElementById('noelDlg');
      if (!show) { bubble.classList.add('hide'); return; }
      v.set(SPOT.x, 2.05, SPOT.z).project(ctx.camera);
      if (v.z > 1) { bubble.classList.add('hide'); return; }
      const r = ctx.renderer.domElement.getBoundingClientRect();
      bubble.style.left = (r.left + (v.x + 1) / 2 * r.width) + 'px';
      bubble.style.top = (r.top + (1 - v.y) / 2 * r.height) + 'px';
      bubble.classList.remove('hide');
    }
    function callOut(text, ms = 7000) { bubble.textContent = text; bubbleUntil = Date.now() + ms; }

    // ---------------------------------------------------------------- animation
    let t = 0, wave = 0, greeted = false, last = performance.now();
    const arm = () => elf.J && (elf.J.armR || elf.J.shR || elf.J.elR);
    function tick() {
      const n = performance.now(), dt = Math.min(0.1, (n - last) / 1000); last = n; t += dt;
      try { elf.update?.(dt); } catch { }
      // se tourne vers le joueur quand il approche
      const dx = P.pos.x - SPOT.x, dz = P.pos.z - SPOT.z, d = Math.hypot(dx, dz);
      const target = d < 7 ? Math.atan2(dx, dz) : 0.5;
      let a = target - elf.root.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); elf.root.rotation.y += a * Math.min(1, dt * 4);
      elf.root.position.y = Math.abs(Math.sin(t * (wave > 0 ? 6 : 2))) * (wave > 0 ? 0.08 : 0.015);
      const A = arm(); if (A) { if (wave > 0) { wave -= dt; A.rotation.z = 2.4 + Math.sin(t * 12) * 0.4; } else A.rotation.z *= 0.9; }
      elfHat.rotation.z = Math.sin(t * 1.3) * 0.05;
      if (ctx.isStarted?.() && !greeted) { greeted = true; setTimeout(greet, 2200); }
      if (greeted && d < 3.2 && Date.now() > bubbleUntil && !document.getElementById('noelDlg') && Math.random() < dt * 0.15) callOut('Tu viens sauver Noël ? ⭐', 4000);
      syncPlayerHat(); placeBubble();
      requestAnimationFrame(tick);
    }
    function greet() {
      wave = 3; callOut(LS.get(pkey('mission'), null) ? `Re-bonjour ! On retourne au pôle Nord ? 🛷` : 'Psst ! Hé, toi ! Viens vite, c’est urgent ! 🎄', 9000);
      try { ctx.sfx?.('chime'); } catch { }
      try { ctx.toast?.(`${NAME}, un lutin de Noël, t’appelle près de l’entrée !`, '🎄', 4200); } catch { }
    }
    requestAnimationFrame(tick);

    // ---------------------------------------------------------------- dialogue
    const LINES = [
      'Psst ! Je m’appelle ' + NAME + ', je viens tout droit du pôle Nord. 🎄',
      'Catastrophe : l’étoile magique du Père Noël vient d’exploser en cristaux ! Plus de lumière au village… et le traîneau ne peut plus voler.',
      'Les lutins ont besoin de renforts qui savent calculer et programmer. Toi, par exemple !',
      'Dis-moi, tu es en quelle classe ? Je t’emmène dans la bonne mission.',
    ];
    function openDialog() {
      if (document.getElementById('noelDlg')) return;
      wave = 1.5;
      let i = LS.get(pkey('mission'), null) ? 3 : 0;
      const say = el('div', { class: 'say', 'aria-live': 'polite' });
      const zone = el('div', {});
      const close = () => { dlg.remove(); removeEventListener('keydown', keys, true); };
      const keys = (e) => { e.stopPropagation(); if (e.key === 'Escape') close(); };
      const go = (hash, label) => el('a', { class: 'b go', href: GAME_URL + '#' + hash, onclick: () => { LS.set(pkey('mission'), { classe: hash, date: new Date().toISOString().slice(0, 10) }); LS.set(pkey('bonnet'), true); syncPlayerHat(); } }, label[0], el('small', {}, label[1]));
      const soon = (label) => el('button', { disabled: '', title: 'Bientôt' }, label, el('small', {}, 'bientôt'));
      const render = () => {
        say.textContent = LINES[i]; zone.innerHTML = '';
        if (i < 3) { zone.append(el('div', { class: 'row' }, el('button', { class: 'ghost', onclick: close }, 'Plus tard'), el('button', { onclick: () => { i++; render(); } }, 'Suite ▸'))); return; }
        zone.append(el('div', { class: 'grid' },
          go('cinquieme', ['5e', 'Mathématiques']), soon('4e'), soon('1re NSI'), go('terminale', ['Terminale NSI', 'piles, files, SQL, POO']),
          ELEVES ? null : go('maternelle', ['🧸 Petits lutins', 'maternelle'])),
          el('div', { class: 'row' },
            el('button', { class: 'ghost', onclick: () => { LS.set(pkey('bonnet'), !hatOn()); syncPlayerHat(); render(); } }, hatOn() ? '🎅 Enlever mon bonnet de Noël' : '🎅 Mettre un bonnet de Noël'),
            el('button', { class: 'ghost', onclick: close }, 'Fermer')),
          el('p', { style: { fontSize: '13px', color: '#6e675e', margin: '10px 0 0' } }, 'Le jeu s’ouvre dans cette fenêtre. Ta partie y est enregistrée sur cet appareil ; pour revenir au campus, utilise le bouton Retour de ton navigateur.'));
      };
      const dlg = el('div', { id: 'noelDlg', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Mission Noël', onclick: (e) => { if (e.target === dlg) close(); } },
        el('div', { class: 'box' }, el('h2', {}, `🎄 ${NAME}, lutin du pôle Nord`), el('div', { class: 'jp' }, 'クリスマス・ミッション · Mission Noël'), say, zone));
      document.body.append(dlg); addEventListener('keydown', keys, true);
      render(); dlg.querySelector('button, a')?.focus();
    }
  });
})();
