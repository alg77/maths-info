export const qualityNames = ["Scolaire", "Standard", "Élevé", "Automatique"];
const ratio = [0.73, 1.05, 1.55],
  fps = [30, 45, 60];
export function monitor(state) {
  const samples = [],
    history = [],
    errors = [],
    resources = {};
  let active = "Village",
    level = 0,
    mode = "",
    previous = 0,
    deadline = 0,
    windowStart = 0,
    n = 0,
    slow = 0,
    total = 0,
    cost = 0,
    long = 0,
    lastPaint = 0,
    sceneSize = 0,
    materialCount = 0,
    stats = {},
    npc = 0,
    motion = 0;
  const observer =
    globalThis.PerformanceObserver?.supportedEntryTypes?.includes("longtask")
      ? new PerformanceObserver((list) => {
          long += list.getEntries().length;
        })
      : null;
  observer?.observe({ entryTypes: ["longtask"] });
  const now = () => performance.now();
  function reset() {
    previous = 0;
    windowStart = 0;
    n = slow = 0;
  }
  function select(p) {
    let choice = p.graphics || p.cfg.graphics || "Automatique";
    if (mode !== choice) {
      mode = choice;
      level = choice === "Automatique" ? 0 : qualityNames.indexOf(choice);
      deadline = 0;
      reset();
    }
    return {
      limit: fps[level],
      scale: Math.min(devicePixelRatio, ratio[level]),
      level,
    };
  }
  function load(name, ms, scene) {
    active = name;
    if (ms || !(name in resources)) resources[name] = +ms.toFixed(2);
    lastPaint = -Infinity;
    reset();
    samples.length = 0;
    history.length = 0;
    let materials = new Set();
    sceneSize = 0;
    scene.traverse((o) => {
      sceneSize++;
      if (o.material) materials.add(o.material);
    });
    materialCount = materials.size;
  }
  function record(r, cpu, time, people, animations) {
    total++;
    cost = cpu;
    npc = people;
    motion = animations;
    let dt = previous ? time - previous : 0;
    previous = time;
    if (dt > 0) {
      samples.push(dt);
      if (samples.length > 120) samples.shift();
      history.push(Math.round(1000 / dt));
      if (history.length > 60) history.shift();
    }
    if (!windowStart) windowStart = time;
    else if (mode === "Automatique" && dt > 0) {
      n++;
      if (dt > 50) slow++;
      if (time - windowStart >= 8000) {
        const average = (1000 * n) / (time - windowStart);
        if (time >= deadline) {
          let old = level;
          if (average < 23 || slow / n > 0.18) level = Math.max(0, level - 1);
          else if (average >= [29, 41, 61][level] && slow / n < 0.035)
            level = Math.min(2, level + 1);
          if (old !== level) deadline = time + 25000;
        }
        windowStart = time;
        n = slow = 0;
      }
    }
    if (time - lastPaint > 450 || !stats.drawCalls) {
      stats = {
        drawCalls: r.info.render.calls,
        triangles: r.info.render.triangles,
        geometries: r.info.memory.geometries,
        textures: r.info.memory.textures,
        resolution: [r.domElement.width, r.domElement.height],
        pixelRatio: r.getPixelRatio(),
      };
      lastPaint = time;
    }
  }
  function snapshot() {
    const p = state(),
      paused =
        document.hidden || document.querySelector("dialog").open || p.flat;
    let avg = samples.length
      ? samples.reduce((a, b) => a + b) / samples.length
      : 0;
    return {
      timestamp: new Date().toISOString(),
      scene: p.flat ? "Accès 2D" : active,
      paused,
      suspended:
        p.flat || paused
          ? [active]
          : active === "Village"
            ? ["Ateliers déchargés"]
            : ["Village"],
      mode,
      quality: qualityNames[level],
      fps: paused ? 0 : Math.round(1000 / (samples.at(-1) || Infinity)),
      avgFPS: avg ? +(1000 / avg).toFixed(1) : null,
      meanMs: +avg.toFixed(2),
      cpuRenderMs: +cost.toFixed(2),
      gpuMs: null,
      estimatedRGBA8Bytes: stats.resolution
        ? stats.resolution[0] * stats.resolution[1] * 4
        : null,
      devicePixelRatio,
      frames: total,
      ...stats,
      objectsAtLoad: sceneSize,
      materialsAtLoad: materialCount,
      activeNPC: paused ? 0 : npc,
      animationGroups: paused ? 0 : motion,
      loadMs: { ...resources },
      longTasks: observer ? long : null,
      webglErrors: errors.slice(),
      recentFPS: history.slice(),
    };
  }
  return {
    select,
    load,
    record,
    snapshot,
    reset,
    error: (t) => {
      if (errors.length < 20) errors.push(String(t));
    },
    dispose() {
      observer?.disconnect();
    },
  };
}
export function panel(data, btn) {
  let d = data,
    graph = d.recentFPS
      .map((v, i) => i * 4 + "," + (48 - Math.min(47, v * 0.7)))
      .join(" ");
  return `<header>Diagnostic · ${d.scene} ${btn("×", "hidePerf")}</header>
 ${d.mode} · ${d.quality} · ${d.paused ? "suspendu" : d.fps + " i/s"}<br>
 Moy. ${d.avgFPS ?? "–"} i/s · ${d.meanMs} ms/image<br>
 <svg viewBox="0 0 240 50"><path stroke="#bce9dd60" d="M0 27H240"/><polyline fill="none" stroke="#92ffbc" stroke-width="2" points="${graph}"/></svg>
 CPU rendu ${d.cpuRenderMs} ms · GPU n.d.<br>
 ${d.drawCalls ?? 0} appels · ${d.triangles ?? 0} triangles<br>
 ${d.geometries ?? 0} géom. · ${d.textures ?? 0} textures<br>
 ${d.activeNPC} PNJ · ${d.animationGroups} groupes animés<br>
 ${d.resolution?.join(" × ") || "–"} · DPR ${d.devicePixelRatio}<br>
 Chargement ${d.loadMs[d.scene] ?? "–"} ms<br>
 Tâches longues ${d.longTasks ?? "n.d."} · Erreurs ${d.webglErrors.length}<br>
 Objets au chargement ${d.objectsAtLoad} · ${d.materialsAtLoad} matériaux<br>
 Tampon RGBA8 estimé ${(d.estimatedRGBA8Bytes / 1048576).toFixed(1)} Mio<br>
 En veille · ${d.suspended.join(" ")}<br>
 ${btn("Exporter JSON", "perfJSON")}`;
}
