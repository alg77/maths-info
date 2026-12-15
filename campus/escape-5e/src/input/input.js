// Entrées unifiées : clavier (AZERTY/QWERTY via KeyboardEvent.code), souris, tactile (Pointer Events),
// joystick virtuel, pincement, glissement de caméra, toucher au sol.

export function createInput(canvas, ui) {
  const st = {
    keys: new Set(), move: { x: 0, y: 0 }, joy: { x: 0, y: 0, active: false },
    camDelta: { x: 0, y: 0 }, zoomDelta: 0, run: false, jump: false,
    taps: [], blocked: false, // blocked : saisie mathématique en cours
    listeners: {},
  };
  const on = (name, fn) => { (st.listeners[name] ||= []).push(fn); };
  const emit = (name, ...a) => (st.listeners[name] || []).forEach(f => f(...a));
  st.on = on;

  const isTyping = (e) => { const t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable); };
  window.addEventListener('keydown', (e) => {
    if (isTyping(e)) return;
    if (e.key === 'Escape') { emit('escape'); return; }
    if (st.blocked) return;
    st.keys.add(e.code);
    if (e.code === 'Space') { st.jump = true; e.preventDefault(); }
    const k = e.key.toLowerCase();
    const map = { e: 'interact', i: 'inventory', m: 'map', j: 'journal', h: 'help', '1': 'emote1', '2': 'emote2', '3': 'emote3', '4': 'emote4', '5': 'emote5', '6': 'emote6' };
    if (map[k] && !e.repeat) emit(map[k]);
    if (e.code.startsWith('Arrow')) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { st.keys.delete(e.code); });
  window.addEventListener('blur', () => st.keys.clear());

  // Pointeurs sur le canvas : rotation caméra, pincement, toucher au sol
  const pointers = new Map();
  let pinchDist = 0;
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), moved: 0, button: e.button });
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinchDist = Math.hypot(a.x - b.x, a.y - b.y); }
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY; p.moved += Math.abs(dx) + Math.abs(dy);
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
      st.zoomDelta += (pinchDist - d) * 0.03; pinchDist = d;
    } else if (p.moved > 6) { st.camDelta.x += dx; st.camDelta.y += dy; }
  });
  const end = (e, cancelled) => {
    const p = pointers.get(e.pointerId); if (!p) return;
    pointers.delete(e.pointerId);
    if (!cancelled && p.moved < 10 && performance.now() - p.t < 450 && pointers.size === 0 && (p.button === 0 || e.pointerType !== 'mouse')) emit('tap', e.clientX, e.clientY);
  };
  canvas.addEventListener('pointerup', (e) => end(e, false));
  canvas.addEventListener('pointercancel', (e) => end(e, true));
  canvas.addEventListener('lostpointercapture', (e) => pointers.delete(e.pointerId));
  canvas.addEventListener('wheel', (e) => { st.zoomDelta += Math.sign(e.deltaY) * 1.2; e.preventDefault(); }, { passive: false });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  // Empêcher les gestes natifs (zoom double-tap, défilement) sur iPad
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => { if (e.target === canvas) e.preventDefault(); });

  // Joystick virtuel
  st.attachJoystick = (el) => {
    const knob = el.querySelector('.knob'); let id = null; let cx = 0, cy = 0;
    const R = 55;
    el.addEventListener('pointerdown', (e) => { id = e.pointerId; el.setPointerCapture(id); const r = el.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; move(e); st.joy.active = true; e.preventDefault(); });
    const move = (e) => { if (e.pointerId !== id) return; let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy); if (d > R) { dx = dx / d * R; dy = dy / d * R; } knob.style.transform = `translate(${dx}px, ${dy}px)`; st.joy.x = dx / R; st.joy.y = dy / R; st.run = d >= R * 0.98 && st.runToggle; };
    el.addEventListener('pointermove', move);
    const up = (e) => { if (e.pointerId !== id) return; id = null; knob.style.transform = ''; st.joy.x = st.joy.y = 0; st.joy.active = false; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  };
  st.emit = emit;

  st.readMove = () => {
    if (st.blocked) return { x: 0, y: 0, run: false };
    let x = 0, y = 0;
    const K = st.keys;
    if (K.has('KeyW') || K.has('ArrowUp')) y -= 1;
    if (K.has('KeyS') || K.has('ArrowDown')) y += 1;
    if (K.has('KeyA') || K.has('ArrowLeft')) x -= 1;
    if (K.has('KeyD') || K.has('ArrowRight')) x += 1;
    if (st.joy.active) { x += st.joy.x; y += st.joy.y; }
    const run = K.has('ShiftLeft') || K.has('ShiftRight') || st.runToggle;
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    return { x, y, run };
  };
  st.isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  return st;
}
