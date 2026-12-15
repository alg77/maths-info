// Boucle de jeu 3D : rendu, joueur, compagnon, caméra, interactions, attractions, cinématique.
import * as THREE from 'three';
import { buildWorld } from '../rendering/world.js';
import { buildChibi, animateChibi } from '../player/avatar.js';
import { buildCompanion, updateCompanion, setCompanionAccessory } from '../companions/companion.js';
import { makeCollider, buildNavGrid, findPath } from './nav.js';
import { mat } from '../rendering/materials.js';
import { buildInterior } from './interiors.js';

export function detectQuality(pref) {
  const dpr = window.devicePixelRatio || 1;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  const touch = matchMedia('(pointer: coarse)').matches;
  let level = pref && pref !== 'auto' ? pref : (cores <= 4 || mem <= 4 ? 'economique' : touch ? 'standard' : 'standard');
  if (!pref || pref === 'auto') { if (cores >= 8 && mem >= 8 && !touch) level = 'eleve'; }
  const P = {
    economique: { name: 'economique', shadows: false, particles: 220, detail: 0, pixelRatio: Math.min(dpr, 1) * 0.85, antialias: false },
    standard: { name: 'standard', shadows: true, particles: 650, detail: 1, pixelRatio: Math.min(dpr, 1.5), antialias: true },
    eleve: { name: 'eleve', shadows: true, particles: 1400, detail: 2, pixelRatio: Math.min(dpr, 2), antialias: true },
  };
  return P[level] || P.standard;
}

export function createGame({ canvas, manifest, state, input, quality, prefs, hooks }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: quality.antialias, powerPreference: 'high-performance' });
  renderer.setPixelRatio(quality.pixelRatio);
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = quality.shadows; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 260);
  let seedN = 12345; const rng = () => { seedN = (seedN * 16807) % 2147483647; return seedN / 2147483647; }; // aléatoire cosmétique fixe
  const W = buildWorld(scene, manifest, quality, rng);
  const villageCollide = makeCollider(W.colliders, W.bounds);
  const villageNav = buildNavGrid(W.colliders, W.bounds);
  let collide = villageCollide, nav = villageNav, activeIts = W.interactables;
  const rooms = {}; let room = null, roomReturn = null, lastProgress = 0;

  // Joueur et compagnon
  let player = buildChibi(state.avatar); scene.add(player);
  player.position.set(state.position.x, 0, state.position.z); player.rotation.y = state.position.ry || 0;
  player.traverse(o => { if (o.isMesh) o.castShadow = quality.shadows; });
  let companion = buildCompanion(state.companion.kind, state.companion.accessory); scene.add(companion);
  companion.position.set(player.position.x - 1.2, 0, player.position.z + 1);
  const shadowBlob = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), new THREE.MeshBasicMaterial({ color: '#2b2433', transparent: true, opacity: 0.18, depthWrite: false })); shadowBlob.rotation.x = -Math.PI / 2; shadowBlob.position.y = 0.03; scene.add(shadowBlob);

  const ctl = { vx: 0, vz: 0, vy: 0, y: 0, path: null, pendingInteract: null, idle: 0, emote: null, emoteT: 0, celebrateT: 0, paused: false, ride: null, cinema: null };
  const cam = { yaw: Math.PI + (state.position.ry || 0), pitch: 0.55, dist: 11, lastDrag: -10, target: new THREE.Vector3() };
  const ray = new THREE.Raycaster();
  const clock = new THREE.Clock();
  let elapsed = 0, nearest = null, lost = false;
  const fps = { acc: 0, frames: 0, pr: quality.pixelRatio };

  // Empreintes dans la neige (tampon circulaire)
  let prints = null, printIdx = 0, lastPrint = null, printSide = 1;
  if (quality.detail >= 1) {
    prints = new THREE.InstancedMesh(new THREE.CircleGeometry(0.13, 8), new THREE.MeshBasicMaterial({ color: '#c9d4e2', transparent: true, opacity: 0.8, depthWrite: false }), 60);
    const d = new THREE.Object3D(); d.position.set(0, -10, 0); d.updateMatrix(); for (let i = 0; i < 60; i++) prints.setMatrixAt(i, d.matrix);
    scene.add(prints);
  }
  const dropPrint = (x, z, ry) => { const d = new THREE.Object3D(); d.position.set(x + Math.cos(ry) * 0.15 * printSide, 0.035, z - Math.sin(ry) * 0.15 * printSide); d.rotation.x = -Math.PI / 2; d.scale.set(0.8, 1.3, 1); d.updateMatrix(); prints.setMatrixAt(printIdx, d.matrix); prints.instanceMatrix.needsUpdate = true; printIdx = (printIdx + 1) % 60; printSide *= -1; };

  // Boules de neige et confettis
  const balls = [];
  const confetti = { group: new THREE.Group(), list: [] }; scene.add(confetti.group);
  const throwBall = () => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), mat('#ffffff')); const ry = player.rotation.y; b.position.set(player.position.x + Math.sin(ry) * 0.6, 1.4 + ctl.y, player.position.z + Math.cos(ry) * 0.6); b.userData.v = new THREE.Vector3(Math.sin(ry) * 11, 5, Math.cos(ry) * 11); scene.add(b); balls.push(b); hooks.sound?.('throw'); };
  const burst = (x, y, z, n = 60) => { if (prefs.reducedMotion) n = Math.min(n, 15); const cols = ['#A94043', '#F6D77B', '#70D8C8', '#C5A3ED', '#6CC28A', '#D78895']; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.12), new THREE.MeshBasicMaterial({ color: cols[i % 6], side: THREE.DoubleSide })); m.position.set(x, y, z); m.userData.v = new THREE.Vector3((Math.random() - 0.5) * 8, 4 + Math.random() * 6, (Math.random() - 0.5) * 8); m.userData.life = 2.5; confetti.group.add(m); confetti.list.push(m); } };

  // ----- Interactions
  function updateNearest() {
    let best = null, bd = 1e9;
    for (const it of activeIts) {
      if (it.hidden) continue;
      const d = Math.hypot(it.x - player.position.x, it.z - player.position.z);
      if (d < it.r && d < bd) { bd = d; best = it; }
    }
    if (best !== nearest) { nearest = best; hooks.onNearest?.(best); }
  }
  function interact() { if (ctl.paused || ctl.ride || ctl.cinema) return; if (nearest) { hooks.onInteract?.(nearest); } }
  input.on('interact', interact);

  // Toucher / clic au sol : déplacement avec contournement des obstacles
  input.on('tap', (cx, cy) => {
    if (ctl.paused || ctl.ride || ctl.cinema) return;
    const ndc = new THREE.Vector2((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const t = -ray.ray.origin.y / ray.ray.direction.y; if (!(t > 0)) return;
    const p = ray.ray.origin.clone().addScaledVector(ray.ray.direction, t);
    // objet interactif proche du point touché ?
    let target = null, bd = 3;
    for (const it of activeIts) { if (it.hidden) continue; const d = Math.hypot(it.x - p.x, it.z - p.z); if (d < bd) { bd = d; target = it; } }
    const goal = target ? { x: target.x, z: target.z } : { x: p.x, z: p.z };
    const path = findPath(nav, player.position.x, player.position.z, goal.x, goal.z);
    if (path && path.length) { ctl.path = path; ctl.pendingInteract = target; hooks.onTapMove?.(goal); }
  });

  // ----- Boucle
  function step() {
    if (lost) return;
    const dt = Math.min(clock.getDelta(), 0.05); elapsed += dt;
    if (!ctl.paused) update(dt);
    W.updaters.forEach(u => u(dt, elapsed));
    Object.values(W.buildings).forEach(b => b.update(dt, elapsed));
    renderer.render(scene, camera);
    // résolution adaptative
    fps.acc += dt; fps.frames++;
    if (fps.acc > 3) { const f = fps.frames / fps.acc; if (f < 26 && fps.pr > 0.6) { fps.pr = Math.max(0.6, fps.pr - 0.15); renderer.setPixelRatio(fps.pr); } else if (f > 55 && fps.pr < quality.pixelRatio) { fps.pr = Math.min(quality.pixelRatio, fps.pr + 0.1); renderer.setPixelRatio(fps.pr); } hooks.onFps?.(f, fps.pr); fps.acc = 0; fps.frames = 0; }
  }

  function update(dt) {
    if (ctl.cinema) { updateCinema(dt); return; }
    if (ctl.ride) { updateRide(dt); return; }
    const mv = input.readMove();
    let speed = 0;
    const onRink = W.attractions.rink && Math.hypot(player.position.x - W.attractions.rink.x, player.position.z - W.attractions.rink.z) < W.attractions.rink.r && state.config.attractions.enabled && state.config.attractions.skating;
    let wantX = 0, wantZ = 0, run = mv.run;
    if (mv.x || mv.y) {
      ctl.path = null; ctl.pendingInteract = null;
      const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
      const rx = -fz, rz = fx;
      wantX = fx * -mv.y + rx * mv.x; wantZ = fz * -mv.y + rz * mv.x;
    } else if (ctl.path && ctl.path.length) {
      const wp = ctl.path[0]; const dx = wp.x - player.position.x, dz = wp.z - player.position.z; const d = Math.hypot(dx, dz);
      if (d < 0.5) { ctl.path.shift(); if (!ctl.path.length) { ctl.path = null; if (ctl.pendingInteract) { const it = ctl.pendingInteract; ctl.pendingInteract = null; updateNearest(); if (nearest === it) hooks.onInteract?.(it); } } }
      else { wantX = dx / d; wantZ = dz / d; run = d > 6; }
    }
    const maxSp = run ? 8.5 : 5;
    const accel = onRink ? 3 : 18;
    ctl.vx += (wantX * maxSp - ctl.vx) * Math.min(1, accel * dt);
    ctl.vz += (wantZ * maxSp - ctl.vz) * Math.min(1, accel * dt);
    if (!wantX && !wantZ && !onRink) { ctl.vx *= 0.7; ctl.vz *= 0.7; }
    const ox = player.position.x, oz = player.position.z;
    const res = collide(ox + ctl.vx * dt, oz + ctl.vz * dt, 0.5);
    // chemin bloqué : abandon propre
    if (ctl.path && Math.hypot(res.x - ox, res.z - oz) < 0.2 * maxSp * dt) { ctl.stuck = (ctl.stuck || 0) + dt; if (ctl.stuck > 0.8) { ctl.path = null; ctl.stuck = 0; } } else ctl.stuck = 0;
    player.position.x = res.x; player.position.z = res.z;
    speed = Math.hypot(res.x - ox, res.z - oz) / dt;
    if (speed > 0.3) { const target = Math.atan2(ctl.vx, ctl.vz); let d = target - player.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); player.rotation.y += d * Math.min(1, 12 * dt); ctl.idle = 0; ctl.emote = null; }
    else ctl.idle += dt;
    // saut
    if (input.jump) { input.jump = false; if (ctl.y <= 0.001) { ctl.vy = 6.5; hooks.sound?.('jump'); } }
    ctl.vy -= 18 * dt; ctl.y = Math.max(0, ctl.y + ctl.vy * dt); if (ctl.y === 0) ctl.vy = 0;
    player.position.y = ctl.y;
    // empreintes
    if (prints && speed > 0.5 && !onRink && !room) { if (!lastPrint || Math.hypot(lastPrint.x - res.x, lastPrint.z - res.z) > 0.6) { dropPrint(res.x, res.z, player.rotation.y); lastPrint = { x: res.x, z: res.z }; } }
    // animation du personnage
    let mode = ctl.emote || 'idle';
    if (ctl.celebrateT > 0) { ctl.celebrateT -= dt; mode = 'cheer'; }
    if (ctl.emote) { ctl.emoteT -= dt; if (ctl.emoteT <= 0) ctl.emote = null; }
    animateChibi(player, dt, Math.min(1, speed / 5) * (onRink ? 0.3 : 1), mode);
    if (onRink && speed > 1) player.userData.rig.rotation.z = Math.sin(elapsed * 3) * 0.15;
    shadowBlob.position.set(player.position.x, 0.03, player.position.z); shadowBlob.visible = !quality.shadows || !!room;
    // compagnon
    const behind = { x: player.position.x - Math.sin(player.rotation.y) * 1.6 + Math.cos(player.rotation.y) * 0.8, z: player.position.z - Math.cos(player.rotation.y) * 1.6 - Math.sin(player.rotation.y) * 0.8 };
    updateCompanion(companion, dt, behind, speed, ctl.idle, ctl.celebrateT > 0, collide);
    // boules de neige
    for (let i = balls.length - 1; i >= 0; i--) { const b = balls[i]; b.userData.v.y -= 15 * dt; b.position.addScaledVector(b.userData.v, dt); if (b.position.y < 0.1) { scene.remove(b); balls.splice(i, 1); burstSnow(b.position); } }
    updateConfetti(dt);
    if (room) { room.update(dt, elapsed, player.position); }
    // PNJ : se tournent vers le joueur quand il est proche
    if (!room) for (const id in W.npcs) { const n = W.npcs[id]; const d = Math.hypot(n.position.x - player.position.x, n.position.z - player.position.z); animateChibi(n, dt, 0, d < 4 && id !== 'skater0' && id !== 'skater1' ? 'wave' : 'idle'); if (d < 6 && !id.startsWith('skater')) { const a = Math.atan2(player.position.x - n.position.x, player.position.z - n.position.z); let dd = a - n.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); n.rotation.y += dd * Math.min(1, 4 * dt); } }
    // caméra
    const cd = input.camDelta; if (cd.x || cd.y) { cam.yaw -= cd.x * 0.006; cam.pitch = Math.max(0.2, Math.min(1.25, cam.pitch + cd.y * 0.004)); cd.x = cd.y = 0; cam.lastDrag = elapsed; }
    if (input.zoomDelta) { cam.dist = Math.max(5, Math.min(room ? 15 : 24, cam.dist + input.zoomDelta)); input.zoomDelta = 0; }
    if (!room && !prefs.reducedMotion && speed > 1 && elapsed - cam.lastDrag > 2.5 && (mv.y < 0 || ctl.path)) {
      const targetYaw = player.rotation.y + Math.PI; let d = targetYaw - cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); cam.yaw += d * Math.min(1, 1.2 * dt);
    }
    placeCamera(dt);
    updateNearest();
    // mémoriser la position
    state.position.x = player.position.x; state.position.z = player.position.z; state.position.ry = player.rotation.y;
    hooks.onTick?.(dt, { x: player.position.x, z: player.position.z, ry: player.rotation.y, camYaw: cam.yaw });
  }

  function placeCamera(dt, instant) {
    cam.target.set(player.position.x, 1.4 + player.position.y * 0.5, player.position.z);
    const dir = new THREE.Vector3(Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.cos(cam.yaw) * Math.cos(cam.pitch));
    let dist = cam.dist;
    ray.set(cam.target, dir); ray.far = dist;
    const hits = ray.intersectObjects(W.solids, false);
    if (hits.length && !room) dist = Math.max(2.5, hits[0].distance - 0.6);
    const want = cam.target.clone().addScaledVector(dir, dist);
    if (instant) camera.position.copy(want); else camera.position.lerp(want, Math.min(1, 10 * dt));
    camera.lookAt(cam.target);
    if (room) for (const w of room.walls) {
      const outside = camera.position.clone().sub(w.pos).dot(w.normal) > 0;
      const op = outside ? 0.14 : 1;
      w.mats.forEach(m => { if (m.opacity !== op) { m.opacity = op; m.depthWrite = op === 1; m.needsUpdate = true; } });
    }
  }
  function burstSnow(p) { for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 4, 3), mat('#ffffff')); m.position.copy(p); m.userData.v = new THREE.Vector3((Math.random() - 0.5) * 3, 2 + Math.random() * 2, (Math.random() - 0.5) * 3); m.userData.life = 0.8; confetti.group.add(m); confetti.list.push(m); } }
  function updateConfetti(dt) { for (let i = confetti.list.length - 1; i >= 0; i--) { const m = confetti.list[i]; m.userData.life -= dt; m.userData.v.y -= 6 * dt; m.position.addScaledVector(m.userData.v, dt); m.rotation.x += dt * 5; m.rotation.y += dt * 3; if (m.userData.life <= 0 || m.position.y < 0) { confetti.group.remove(m); m.geometry.dispose(); confetti.list.splice(i, 1); } } }

  // ----- Petit train : trajet jusqu'à une gare
  function updateRide(dt) {
    const r = ctl.ride;
    if (r.kind === 'train') {
      const tr = W.attractions.train; tr.speed = 0.45;
      const lead = tr.cars[1]; player.position.set(lead.position.x, 1.2, lead.position.z); player.rotation.y = lead.rotation.y + Math.PI / 2;
      animateChibi(player, dt, 0, 'wave');
      cam.yaw = -tr.angle + Math.PI; placeCamera(dt);
      let d = r.targetAngle - tr.angle; d = ((d % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      if (d < 0.06 || r.t > 30) { tr.speed = 0.12; const s = tr.stops[r.stop]; const p = collide(s.x * 0.94, s.z * 0.94, 0.5); player.position.set(p.x, 0, p.z); ctl.ride = null; hooks.onRideEnd?.(); }
      r.t += dt;
      companion.position.set(player.position.x + 1, 0, player.position.z);
    } else if (r.kind === 'wheel') {
      r.t += dt; const a = r.t * 0.2;
      camera.position.set(Math.cos(a) * 42, 22, Math.sin(a) * 42); camera.lookAt(0, 3, 0);
      if (r.t > 12) { ctl.ride = null; placeCamera(0, true); hooks.onRideEnd?.(); }
    }
  }
  function startTrainRide(fromStop, toStop) {
    const tr = W.attractions.train; tr.angle = tr.stops[fromStop].a + 0.15; ctl.ride = { kind: 'train', stop: toStop, targetAngle: tr.stops[toStop].a + 0.15, t: 0 }; ctl.path = null;
  }
  function startWheelRide() { ctl.ride = { kind: 'wheel', t: 0 }; }

  // ----- Cinématique finale (passable)
  function updateCinema(dt) {
    const c = ctl.cinema; c.t += dt;
    const sl = W.hangar.sleigh;
    if (c.t < 3) { W.hangar.door.position.y = 2.3 + c.t * 1.8; camera.position.set(8, 5, -16); camera.lookAt(0, 2, -28); }
    else if (c.t < 13) {
      const k = (c.t - 3) / 10; const a = Math.PI + k * Math.PI * 2.2; const R = 27;
      if (sl.parent !== scene) scene.attach(sl);
      const wp = new THREE.Vector3(Math.sin(a) * R, 1 + Math.min(1, k * 3) * 13 + Math.sin(a * 2) * 1.5, Math.cos(a) * R);
      sl.position.lerp(wp, Math.min(1, dt * 3));
      sl.lookAt(new THREE.Vector3(Math.sin(a + 0.1) * R, wp.y, Math.cos(a + 0.1) * R));
      camera.position.lerp(new THREE.Vector3(Math.sin(a - 0.7) * 44, 24, Math.cos(a - 0.7) * 44), Math.min(1, dt * 1.5)); camera.lookAt(sl.position);
      if (Math.random() < dt * 8) burst(sl.position.x, sl.position.y, sl.position.z, 6);
    }
    else if (c.t < 20) { camera.position.lerp(new THREE.Vector3(0, 9, 22), Math.min(1, dt * 1.2)); camera.lookAt(0, 4, 0); if (Math.random() < dt * 3) burst((Math.random() - 0.5) * 16, 2, (Math.random() - 0.5) * 16, 30); }
    else endCinema();
  }
  function endCinema() { if (!ctl.cinema) return; const done = ctl.cinema.done; ctl.cinema = null; player.position.set(0, 0, 12); placeCamera(0, true); burst(0, 3, 6, 120); done && done(); }

  // ----- API
  const api = {
    renderer, scene, camera, world: W, player: () => player,
    start() { renderer.setAnimationLoop(step); placeCamera(0, true); },
    stop() { renderer.setAnimationLoop(null); },
    resize() { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight, false); },
    setPaused(p) { ctl.paused = p; if (p) { ctl.vx = ctl.vz = 0; input.keys.clear(); } },
    isPaused: () => ctl.paused,
    setBuildingState(id, s) { W.buildings[id]?.setState(s); },
    celebrate() { ctl.celebrateT = 2.2; burst(player.position.x, 2, player.position.z, 70); },
    emote(name) { if (name === 'snowball') { ctl.emote = 'throw'; ctl.emoteT = 0.4; throwBall(); return; } ctl.emote = name; ctl.emoteT = name === 'angel' ? 3.5 : 2.5; if (name === 'hug') { companion.position.set(player.position.x + Math.sin(player.rotation.y) * 0.9, 0, player.position.z + Math.cos(player.rotation.y) * 0.9); ctl.celebrateT = 0; } },
    enterInterior(def, index, restored) {
      if (!rooms[def.id]) { const r = buildInterior(scene, def, index); r.collide = makeCollider(r.colliders, null); const a = r.colliders.find(c => c.type === 'rect'); r.nav = buildNavGrid(r.colliders, 0, 0.5, 0.45, a); rooms[def.id] = r; }
      room = rooms[def.id]; room.setRestored(restored);
      roomReturn = { x: player.position.x, z: player.position.z, yaw: cam.yaw, dist: cam.dist, pitch: cam.pitch };
      collide = room.collide; nav = room.nav; activeIts = room.interactables;
      player.position.set(room.spawn.x, 0, room.spawn.z); player.rotation.y = Math.PI; companion.position.set(room.spawn.x + 1, 0, room.spawn.z + 0.4);
      cam.yaw = 0; cam.pitch = 0.68; cam.dist = 10; ctl.path = null; ctl.vx = ctl.vz = 0;
      W.lights.hemi.intensity = restored ? 0.95 : 0.6; W.lights.sun.intensity = 0.25; scene.fog.near = 200; scene.fog.far = 400;
      placeCamera(0, true); nearest = null; updateNearest();
      return room;
    },
    exitInterior() {
      if (!room) return;
      const r = roomReturn; room = null; collide = villageCollide; nav = villageNav; activeIts = W.interactables;
      player.position.set(r.x, 0, r.z); companion.position.set(r.x - 1, 0, r.z + 1); cam.yaw = r.yaw; cam.dist = r.dist; cam.pitch = r.pitch; ctl.path = null;
      scene.fog.near = 55; scene.fog.far = 120; api.setProgress(lastProgress); placeCamera(0, true); nearest = null; updateNearest();
    },
    setInteriorRestored(id, v) { const r = rooms[id]; if (r) { r.setRestored(v); if (room === r) W.lights.hemi.intensity = v ? 0.95 : 0.6; } },
    refreshInterior(stateOf) { if (room) room.refreshObjects(stateOf); },
    currentRoom: () => room,
    setProgress(frac) {
      lastProgress = frac; if (room) return;
      // ciel : heure bleue → nuit étoilée avec aurores, sans jamais être trop sombre
      const dusk = new THREE.Color('#5a77a8'), night = new THREE.Color('#2c3d66');
      scene.background = dusk.clone().lerp(night, frac);
      scene.fog.color.copy(scene.background);
      W.lights.hemi.intensity = 1.15 + frac * 0.35; W.lights.sun.intensity = 1.25 - frac * 0.45;
      W.lights.sun.color.set(frac > 0.5 ? '#c9d8ff' : '#ffe7c2');
      W.skyStars.material.opacity = 0.2 + frac * 0.8;
      W.aurora.material.uniforms.uAlpha.value = Math.max(0, (frac - 0.3) / 0.7);
      W.lanternMat.emissiveIntensity = 0.2 + frac * 0.9;
    },
    setGarlands(v) { W.garlands.visible = v; },
    setWheel(v) { W.attractions.wheel.running = v; },
    setTrain(v) { W.attractions.train.running = v; W.attractions.train.group.visible = v; },
    setSkaters(v) { W.skaters.forEach(s => s.visible = v); },
    setGifts(v) { W.gifts.forEach((g, i) => { g.position.y = v ? 0.5 + Math.floor(i / 4) * 1.05 : 0.5; g.position.x = v ? 19 + (i % 4) * 1.1 : 18 + (i % 4) * 2.2; }); },
    setGears(v) { W.updaters.push((dt) => { if (v) W.gears.forEach((g, i) => g.rotation.z += dt * (i % 2 ? -1 : 1)); }); },
    setStar(v) { W.star.visible = v; W.starPieces.visible = !v; },
    setSleighDeco(v) { W.hangar.sleigh.userData.deco.visible = v; },
    setInteractableHidden(id, h) { const it = W.interactables.find(x => x.id === id); if (it) { it.hidden = h; if (it.mesh) it.mesh.visible = !h; } },
    teleport(x, z) { const p = collide(x, z, 0.5); player.position.set(p.x, 0, p.z); companion.position.set(p.x - 1, 0, p.z + 1); ctl.path = null; placeCamera(0, true); },
    rebuildAvatar(opts) { scene.remove(player); player = buildChibi(opts); scene.add(player); player.traverse(o => { if (o.isMesh) o.castShadow = quality.shadows; }); player.position.set(state.position.x, 0, state.position.z); },
    setCompanion(kind, acc) { scene.remove(companion); companion = buildCompanion(kind, acc); scene.add(companion); companion.position.set(player.position.x - 1, 0, player.position.z + 1); },
    setCompanionAccessory(acc) { setCompanionAccessory(companion, acc); },
    startTrainRide, startWheelRide,
    playFinale(done) { ctl.cinema = { t: 0, done }; },
    skipCinema() { endCinema(); },
    inCinema: () => !!ctl.cinema,
    clockText(t) { W.drawClock(t); },
    lookAtBuilding(id) { const b = W.buildings[id]; if (!b) return; cam.yaw = Math.atan2(player.position.x - b.def.x, player.position.z - b.def.z); },
    worldInfo() { return { buildings: Object.fromEntries(Object.entries(W.buildings).map(([k, b]) => [k, { x: b.def.x, z: b.def.z, state: b.getState() }])), bounds: W.bounds }; },
  };
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; hooks.onContextLost?.(); });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; hooks.onContextRestored?.(); });
  return api;
}
