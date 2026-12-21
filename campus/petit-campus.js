/* Imagine Campus — module « Le Petit Campus » (jeu des petits, maternelle → CP)
 * Toute l'année, un petit portique rouge avec une lanterne se dresse dans le hall, à droite de l'entrée :
 * c'est la porte du Petit Campus, où Momiji le panda roux guide les petits (dossier campus/petit-campus/).
 * En décembre, le portique est décoré pour Noël.
 *
 * Installation : copier ce fichier à côté de index.html, puis ajouter
 *   <script src="petit-campus.js" defer></script>
 * juste avant </body> dans index.html (pas dans eleves.html, la version sobre pour les élèves).
 * Le module n'utilise que ce que le campus expose déjà (window.__campus).
 */
(() => {
  'use strict';
  const GAME_URL = 'petit-campus/';
  const SPOT = { x: 1.9, z: 3.3 };
  const NAME = 'Momiji';
  if (/eleves/i.test(location.pathname)) return;
  const now = new Date(); const XMAS = now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6);
  const el = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (v == null) continue; if (k === 'style') Object.assign(e.style, v); else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); } for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(c)); return e; };
  function whenReady(cb) { const t = setInterval(() => { const c = window.__campus; if (c && c.ctx && c.player && c.ctx.scene) { clearInterval(t); try { cb(c); } catch (e) { console.warn('[petit-campus]', e); } } }, 400); }

  whenReady((C) => {
    const ctx = C.ctx, P = C.player, scene = ctx.scene;
    const K = {}; scene.traverse((o) => { if (o.isMesh && !K.Mesh) K.Mesh = o.constructor; if (o.type === 'Group' && !K.Group) K.Group = o.constructor; if (o.isMesh) { const g = o.geometry; if (g && !K[g.type]) K[g.type] = g.constructor; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && !K[m.type]) K[m.type] = m.constructor; } });
    K.Vector3 = P.pos.constructor;
    const Mat = K.MeshStandardMaterial || K.MeshLambertMaterial || K.MeshBasicMaterial; const mat = (color) => new Mat({ color, roughness: 0.7 });
    // petit portique torii + lanterne qui brille
    const gate = new K.Group(); gate.position.set(SPOT.x, 0, SPOT.z); gate.rotation.y = -0.5; scene.add(gate);
    const red = mat('#D8433C');
    if (K.CylinderGeometry) [-0.45, 0.45].forEach(x => { const p = new K.Mesh(new K.CylinderGeometry(0.06, 0.07, 1.3, 12), red); p.position.set(x, 0.65, 0); p.castShadow = true; gate.add(p); });
    if (K.BoxGeometry) { const b1 = new K.Mesh(new K.BoxGeometry(1.25, 0.1, 0.14), mat('#2b2222')); b1.position.y = 1.36; gate.add(b1); const b2 = new K.Mesh(new K.BoxGeometry(1.05, 0.07, 0.1), red); b2.position.y = 1.12; gate.add(b2); }
    let lamp = null; if (K.CylinderGeometry) { lamp = new K.Mesh(new K.CylinderGeometry(0.16, 0.16, 0.3, 14), new Mat({ color: '#FFB347', emissive: '#FF8C42', emissiveIntensity: 0.7 })); lamp.position.set(0, 0.88, 0); gate.add(lamp); }
    if (XMAS && K.TorusGeometry) { const w = new K.Mesh(new K.TorusGeometry(0.16, 0.05, 8, 16), mat('#2F7D4F')); w.position.set(0, 1.24, 0.09); gate.add(w); }
    try { ctx.colliders.push({ t: 'c', x: SPOT.x, z: SPOT.z, r: 0.6 }); } catch { }
    let hit = null;
    if (K.BoxGeometry && K.MeshBasicMaterial) { hit = new K.Mesh(new K.BoxGeometry(1, 1.3, 1), new K.MeshBasicMaterial()); hit.position.set(SPOT.x, 0.7, SPOT.z); hit.visible = false; hit.updateMatrixWorld(); scene.add(hit); }
    ctx.A['petit.campus'] = () => openDialog();
    ctx.interact({ id: 'petit-campus', x: SPOT.x, z: SPOT.z, r: 2.1, label: 'Entrer dans le Petit Campus', icon: '🏮', action: 'petit.campus', room: 'hall', hit });
    const css = el('style', {}, `
      #pcBubble{position:fixed;z-index:40;transform:translate(-50%,-100%);background:#fffdf8;color:#4a3550;border:2px solid #F49AC1;border-radius:16px;padding:7px 12px;font:800 15px/1.3 var(--f-body,Nunito,sans-serif);box-shadow:0 8px 24px rgba(61,57,52,.22);cursor:pointer;max-width:240px;text-align:center;transition:opacity .3s}
      #pcBubble::after{content:'';position:absolute;left:50%;bottom:-9px;margin-left:-8px;border:8px solid transparent;border-top-color:#F49AC1;border-bottom:0}
      #pcBubble.hide{opacity:0;pointer-events:none}
      #pcDlg{position:fixed;inset:0;z-index:300;display:flex;align-items:center;justify-content:center;background:rgba(61,57,52,.35);padding:16px}
      #pcDlg .box{background:#fffdf8;color:#4a3550;border-radius:26px;width:min(520px,100%);padding:20px;font:17px/1.5 var(--f-body,Nunito,sans-serif);border-top:8px solid #F49AC1;text-align:center}
      #pcDlg h2{font:900 24px/1.2 var(--f-title,'Zen Maru Gothic',sans-serif);margin:0}
      #pcDlg .jp{color:#b5546f;font-size:13px;margin-bottom:10px}
      #pcDlg a.go{display:inline-flex;align-items:center;justify-content:center;width:130px;height:130px;border-radius:50%;background:linear-gradient(#FFB4CF,#F07EAB);color:#fff;font-size:60px;text-decoration:none;box-shadow:0 8px 0 #C95F8C;margin:14px 0}
      #pcDlg button{font:800 15px Nunito,sans-serif;border:2px solid #f1e8d6;background:transparent;border-radius:14px;padding:10px 16px;cursor:pointer}`);
    document.head.append(css);
    const bubble = el('div', { id: 'pcBubble', class: 'hide', onclick: () => openDialog() }, 'Le Petit Campus 🏮'); document.body.append(bubble);
    let bubbleUntil = 0; const v = new K.Vector3();
    const speak = (t) => { try { const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; u.rate = 0.95; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { } };
    function place() { const show = Date.now() < bubbleUntil && !document.getElementById('pcDlg'); if (!show) { bubble.classList.add('hide'); return; } v.set(SPOT.x, 1.7, SPOT.z).project(ctx.camera); if (v.z > 1) { bubble.classList.add('hide'); return; } const r = ctx.renderer.domElement.getBoundingClientRect(); bubble.style.left = (r.left + (v.x + 1) / 2 * r.width) + 'px'; bubble.style.top = (r.top + (1 - v.y) / 2 * r.height) + 'px'; bubble.classList.remove('hide'); }
    let t = 0, last = performance.now(), greeted = false;
    function tick() { const n = performance.now(), dt = Math.min(0.1, (n - last) / 1000); last = n; t += dt;
      const dx = P.pos.x - SPOT.x, dz = P.pos.z - SPOT.z, d = Math.hypot(dx, dz);
      if (lamp) { lamp.material.emissiveIntensity = 0.6 + Math.sin(t * 3) * 0.25; lamp.rotation.z = Math.sin(t * 1.5) * 0.08; }
      const libre = ctx.isStarted?.() && d < 3 && !document.querySelector('.imc-guide,.imc-fond,.imc-bulle:not([hidden]),#pcDlg');
      if (!libre) bubbleUntil = 0;
      else if (!greeted) { greeted = true; bubbleUntil = Date.now() + 4500; }
      if (libre && greeted && Date.now() > bubbleUntil && !document.getElementById('pcDlg') && Math.random() < dt * 0.12) { bubble.textContent = 'Le Petit Campus : on joue ? 🏮'; bubbleUntil = Date.now() + 4000; }
      place(); requestAnimationFrame(tick); }
    requestAnimationFrame(tick);
    function openDialog() {
      if (document.getElementById('pcDlg')) return;
      const close = () => dlg.remove();
      const dlg = el('div', { id: 'pcDlg', role: 'dialog', 'aria-modal': 'true', onclick: (e) => { if (e.target === dlg) close(); } },
        el('div', { class: 'box' }, el('h2', {}, '🏮 Le Petit Campus'), el('div', { class: 'jp' }, 'ちいさなキャンパス · Le Petit Campus'),
          el('p', {}, 'Momiji le panda roux a besoin d’aide : les lanternes du Petit Campus se sont éteintes ! Il y a des lettres, des nombres, des puzzles, des briques… et même une imprimante 3D. Pour les petits, de la maternelle au CP.'),
          el('a', { class: 'go', href: GAME_URL, 'aria-label': 'Jouer au Petit Campus' }, '▶'),
          el('div', {}, el('button', { onclick: close }, 'Plus tard'))));
      document.body.append(dlg); speak('Bienvenue au Petit Campus ! Touche le gros bouton rose pour aider Momiji à rallumer les lanternes.');
    }
  });
})();
