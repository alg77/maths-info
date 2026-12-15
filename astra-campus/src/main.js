import { extra, level, nsi, labels } from "../scenarios/level.js";
import { diagram } from "./notebook.js";
import { launchLab } from "./lab.js";
import { venues, reward, stops, prizes } from "../scenarios/campus.js";
import { activityActions } from "./activities.js";
if (extra)
  for (let [id, [name, topic, clue]] of Object.entries(extra.rooms)) {
    const t = trades[id];
    t.machine = topic;
    t.worry = extra.bank[id][0].q;
    t.ready = clue;
    rooms[id] = [
      "Réparons ensemble cet atelier.",
      topic,
      "À toi de jouer !",
      clue,
    ];
  }
let cleanup = null;
function dispose(fn = null) {
  cleanup?.();
  cleanup = fn;
}
function plan(v) {
  return (
    50 +
    Math.sign(v) *
      (Math.min(18, Math.abs(v)) * 1.6 + Math.max(0, Math.abs(v) - 18) * 0.78)
  );
}
import { trades } from "../scenarios/trades.js";
import { workshop, points, stage } from "./workshop.js";
import { errands, selected } from "../scenarios/errands.js";
let smallJobs = {};
import { panel, qualityNames } from "./performance.js";
import { campaign, story } from "../scenarios/campaign.js";
let session;
import { optional, cavalier } from "../scenarios/bonus.js";
import { interior, portrait } from "./interior.js";
import { rooms, discoveries, rides } from "../scenarios/interiors.js";
import { groups } from "../scenarios/noel.js";
import { viewer, project } from "./solids.js";
import { validate, solution } from "./validate.js";
import { equivalent } from "./math.js";
import {
  places,
  defaults,
  generate,
  chapters,
  title,
  version,
} from "../scenarios/noel.js";
import { init } from "./world.js";
import { grid, correctGrid, attachGrid, remember } from "./geometry.js";
const $ = (q) => document.querySelector(q),
  main = $("main"),
  dlg = $("dialog"),
  tags = $("#tags"),
  canvas = $("#world");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
let cfg = structuredClone(defaults),
  p,
  bank,
  w,
  near,
  focus,
  toastTimer,
  cache;
function fresh() {
  return {
    cfg,
    graphics: cfg.graphics,
    diagnostic: cfg.diagnostic,
    room: "",
    teamSize: cfg.teamSize || 2,
    quests: {},
    version,
    x: 0,
    z: 6,
    pet: 1,
    skin: "#ffd6b5",
    hair: "#783935",
    hat: 0,
    color: "#be3546",
    name: "",
    screen: "home",
    at: {},
    secrets: [],
    extra: {},
    eyes: "#29233b",
    scarf: "#ffdfa0",
    done: {},
    draft: {},
    log: {},
    time: 0,
    docs: {},
    items: [],
    bonus: [],
    eco: false,
    flat: false,
  };
}
p = fresh();
try {
  cache = JSON.parse(localStorage.getItem(version));
  if (
    cache?.version !== version ||
    !cache.cfg ||
    !cache.log ||
    !cache.at ||
    !cache.items ||
    !cache.docs ||
    !cache.draft ||
    !cache.done ||
    !cache.bonus
  )
    cache = null;
  else cache.cfg = config(cache.cfg);
} catch {
  cache = null;
}
function save() {
  if (p.screen != "play" || p.preview) return;
  cache = structuredClone(p);
  delete cache.flight;
  delete cache.ride;
  delete cache.gesture;
  try {
    localStorage.setItem(version, JSON.stringify(cache));
  } catch {
    toast("Sauvegarde locale indisponible");
  }
}
function toast(t) {
  $("#notice").textContent = t;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#notice").textContent = ""), 3200);
}
let btn = (t, a, c = "") => `<button class="${c}" data-a="${a}">${t}</button>`;
let actions = {};
document.addEventListener("click", (e) => {
  let b = e.target.closest("[data-a]");
  if (!b) return;
  let [key, ...args] = b.dataset.a.split(":");
  actions[key](...args);
});
function show(name, h, sub = "Mission Noël") {
  dispose();
  if (w) {
    stop();
    w.suspend();
  }
  dlg.innerHTML =
    btn("✕", "close", "close") +
    '<div class="eyebrow">' +
    sub +
    "</div><h2>" +
    name +
    "</h2>" +
    h;
  if (!dlg.open) dlg.showModal();
  live.hidden = true;
  dlg.scrollTop = 0;
}
function close() {
  dispose();
  let demo = p?.preview && p.screen == "play" && bank?.N1?.[0]?.mechanic;
  dlg.close();
  w?.wake();
  if (demo) return home();
  focus = null;
  save();
}
function stop() {
  if (w) {
    for (let k in w.keys) w.keys[k] = false;
    w.stick.fill(0);
  }
}
onblur = stop;
onpagehide = save;
dlg.oncancel = (e) => {
  e.preventDefault();
  close();
};
function tag(id, v) {
  let b = $("#tag" + id);
  if (!b) return;
  if (p.room) {
    b.hidden = v.z > 1 || Math.abs(v.x) > 0.95 || Math.abs(v.y) > 0.94;
    b.style.left = 50 + v.x * 50 + "%";
    b.style.top = 50 - v.y * 50 + "%";
    b.classList.toggle("near", id === near);
    return;
  }
  b.classList.toggle("near", near == id);
  b.hidden =
    v.z > 1 ||
    Math.abs(v.x) > 0.94 ||
    Math.abs(v.y) > 0.91 ||
    (((1 - v.y) * innerHeight) / 2 < 115 && v.x < 0.1) ||
    (v.x > 0.6 && ((1 - v.y) * innerHeight) / 2 < 195);
  b.style.left = 50 + 50 * v.x + "%";
  b.style.top = 50 - 50 * v.y + "%";
}
canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  w?.perf.error("Contexte perdu");
  w?.suspend();
  p.flat = true;
  canvas.hidden = true;
  if (p.screen == "play") {
    delete p.ride;
    if (p.room) leaveRoom(false);
    save();
    hud();
  }
  toast("3D interrompue • accès 2D disponible");
});
try {
  w = init(canvas, () => p, tag);
  w.setRoomFactory(workshop);
} catch (err) {
  console.warn(err);
  p.flat = true;
}
const pets = ["🦌 Flocon", "🦊 Neige", "🐧 Frisson", "⛄ Givrou"];
import { sound, chime } from "./audio.js";
let musical = false;
actions.levels = () =>
  show(
    "Choisis ton aventure",
    '<div class="choices">' +
      Object.keys(labels)
        .map(
          (id, j) =>
            '<a href="' +
            (id === "5e" ? "index" : id) +
            '.html">' +
            labels[id] +
            "<small>" +
            [
              "L’étoile brisée",
              "La machine à cadeaux",
              "Un bug au pôle Nord",
              "Le traîneau piraté",
            ][j] +
            "</small></a>",
        )
        .join("") +
      "</div><p>Hors ligne, ouvre le dossier dist extrait de l’archive pour accéder aux quatre aventures.</p>",
  );
function home() {
  sound(false);
  musical = false;
  p.screen = "home";
  live.hidden = true;
  p.room = "";
  w?.unload();
  w?.refresh();
  p.flat = !w;
  canvas.hidden = false;
  tags.innerHTML = "";
  close();
  main.innerHTML = `<div class="veil"></div><div class="bar"><div class="brand"><svg viewBox="-20 -20 40 40">${[0, 72, 144, 216, 288].map((a) => '<ellipse transform="rotate(' + a + ')" rx="6" ry="9" cy="-9" fill="#ffb5c5"/>').join("")}<circle r="4" fill="#ffe992"/></svg>Sakura Escape</div><nav>${cfg.locked || location.pathname.includes("Sakura-Noel-") ? "" : btn("Niveaux", "levels", "glass")}${btn("⚙ &nbsp; Espace professeur", "teacher", "glass")}</nav></div>
<section class="hero"><div class="eyebrow">✦ &nbsp; ${labels[level]}</div><h1>${level === "Tle" ? "Cyber Noël" : "Mission Noël"}</h1><h2>${title}</h2><nav>${cache && (!cfg.locked || code(cache.cfg) === code(cfg)) ? btn("Reprendre ›", "resume", "start") : ""}${btn(cache ? "Nouvelle partie" : "Jouer &nbsp; →", "new", cache ? "glass" : "start")}</nav><p>De 1 à 4 élèves &nbsp; · &nbsp; Carnet papier requis</p></section>
<div class="bottom"><span class="badge" id="class"></span>${btn("Code de classe", "join", "glass")}${btn("☷ &nbsp; Carnet de mission", "paper", "glass")}</div>`;
  $("#class").textContent =
    cfg.profile + "  •  " + cfg.seed + "  •  " + code(cfg);
}
function start() {
  cfg = p.cfg;
  session = campaign(cfg);
  bank = session.bank;
  smallJobs = errands(cfg);
  p.sizes = Object.fromEntries(cfg.active.map((i) => [i, bank[i].length]));
  if (!w || p.flat) {
    if (p.room) {
      let [x, z] = pos(p.room);
      p.x = x;
      p.z = z + 0.9;
    }
    p.room = "";
  }
  w?.switchScene(p.room || "");
  p.screen = "play";
  if (!w) p.flat = true;
  canvas.hidden = p.flat;
  w?.reset();
  w?.dress();
  close();
  hud();
  save();
}
function pos(id) {
  if (features[id]) return features[id].slice(1, 3);
  let [, , x, z] = places[id];
  return [x, z + (id == "T" ? 0 : 3.26)];
}
const features = { ...rides, ...discoveries };
function label(i) {
  return features[i]?.[0] || places[i][0];
}
function ids() {
  return [
    ...cfg.active,
    ...(!extra && !p.flat && !cfg.active.includes("G3") ? ["G3"] : []),
    "F",
    "T",
    ...Object.keys(venues).filter(
      (i) => !(["A", "B"].includes(i) && cfg.recreation === "Fermée"),
    ),
    ...(cfg.attractions ? Object.keys(rides) : []),
    ...(cfg.bonus ? p.secrets : []),
  ];
}
function unlocked() {
  return !session.missing(p).length;
}
function mark(id) {
  if (id === "G3" && !cfg.active.includes(id)) return "Repos · ";
  if (features[id]) return p.extra[id] ? "✓ " : "";
  return p.done[id]
    ? "✓ "
    : id == "F" && !unlocked()
      ? "🔒 "
      : p.at[id] != null
        ? "◐ "
        : "";
}
function map(small = false) {
  return (
    '<div class="map ' +
    (small ? "small" : "") +
    '"><svg viewBox="0 0 100 100" class="paths">' +
    cfg.active
      .map((i) => {
        let [x, z] = pos(i);
        return (
          '<path d="M50 58L' +
          plan(x) +
          " " +
          plan(z) +
          '" fill="none" stroke="#fff" stroke-dasharray="1.5 1" stroke-width="1"/>'
        );
      })
      .join("") +
    "</svg>" +
    ids()
      .map((id) => {
        let [x, z] = pos(id);
        return (
          "<" +
          (small ? "span" : 'button data-a="visit:' + id + '"') +
          ' style="--pin:' +
          (places[id]?.[4] || "#4b5e80") +
          ";left:" +
          plan(x) +
          "%;top:" +
          plan(z) +
          '%">' +
          mark(id) +
          id +
          "</" +
          (small ? "span" : "button") +
          ">"
        );
      })
      .join("") +
    '<i class="dot"></i></div>'
  );
}
function hud() {
  tags.innerHTML = p.flat
    ? ""
    : ids()
        .map(
          (id) =>
            '<button hidden id="tag' +
            id +
            '" data-a="visit:' +
            id +
            '">' +
            mark(id) +
            id +
            " · " +
            label(id) +
            "</button>",
        )
        .join("");
  main.innerHTML =
    '<div class="bar"><nav>' +
    btn(
      "◆ " +
        cfg.active.filter((i) => p.done[i]).length +
        " / " +
        cfg.active.length,
      "bag",
      "glass",
    ) +
    btn("Carte", "map", "glass") +
    btn("Journal", "journal", "glass") +
    btn("?", "help", "glass") +
    btn("☰", "pause", "glass") +
    '<span class="badge" id="clock"></span></nav>' +
    (p.flat ? "" : map(true)) +
    "</div>" +
    (p.flat
      ? '<section style="position:absolute;inset:23% 5% 20%;overflow:auto" class="panel"><h3>Village • accès 2D</h3><div class="grid">' +
        ids()
          .map((id) => btn(mark(id) + label(id), "visit:" + id))
          .join("") +
        "</div></section>"
      : '<div class="bottom"><div class="joy"><b></b></div><nav>' +
        btn("Course", "run", p.run ? "sel" : "glass") +
        btn("↑ Saut", "jump", "glass") +
        '<button class="primary" data-a="interact" id="interact">Explorer</button></nav></div>');
  if (p.room && !p.flat) roomHUD();
  let joy = $(".joy");
  if (joy) {
    joy.onpointerdown = (e) => {
      joy.setPointerCapture(e.pointerId);
      joy.onpointermove(e);
    };
    joy.onpointermove = (e) => {
      if (!joy.hasPointerCapture(e.pointerId)) return;
      let b = joy.getBoundingClientRect(),
        x = e.clientX - b.x - b.width / 2,
        y = e.clientY - b.y - b.height / 2,
        f = Math.max(32, Math.hypot(x, y));
      w.stick[0] = x / f;
      w.stick[1] = y / f;
      joy.firstChild.style.transform =
        "translate(" + (x / f) * 30 + "px," + (y / f) * 30 + "px)";
    };
    joy.onlostpointercapture = () => {
      w.stick.fill(0);
      joy.firstChild.style.transform = "";
    };
  }
  tick();
}
function tick() {
  if (document.hidden || p.screen != "play" || p.flight || !$("#clock")) return;
  if (p.ride) return;
  if (p.room === "L" && p.print && main.querySelector(".objective"))
    main.querySelector(".objective").textContent = p.print.finished
      ? "Collecter l’objet imprimé"
      : "Impression · " + Math.floor((p.print.t / 8) * 100) + " %";
  if (!p.room && cfg.bonus && !dlg.open && !p.flat)
    for (let [k, [name, x, z]] of Object.entries(discoveries)) {
      if (!p.secrets.includes(k) && Math.hypot(p.x - x, p.z - z) < 4.4) {
        p.secrets.push(k);
        chime([740, 880, 988]);
        toast(
          (p.special ? prizes[p.special - 1] : pets[p.pet]) +
            " a trouvé un lieu secret · " +
            name,
        );
        save();
        return hud();
      }
    }
  if (p.room) {
    near = null;
    let min = 2.55;
    let text = "Postes";
    for (let [key, x, z, name] of points(p)) {
      let dist = Math.hypot(p.x - x, p.z - z);
      if (dist < min) {
        near = key;
        min = dist;
        text = "E · " + name;
      }
    }
    if ($("#interact") && $("#interact").textContent !== text)
      $("#interact").textContent = text;
    if (dlg.open)
      document.querySelectorAll(".map .dot").forEach((el) => {
        let [x, z] = pos(p.room);
        el.style.left = plan(x) + "%";
        el.style.top = plan(z) + "%";
      });
  } else {
    near = null;
    let min = 2.8;
    for (let id of ids()) {
      let [x, z] = pos(id),
        d = Math.hypot(x - p.x, z - p.z);
      if (d < min) {
        near = id;
        min = d;
      }
    }
    if ($("#interact")) {
      let message = near
        ? "E · " + (features[near]?.[0] || places[near][1])
        : "Explorer";
      if ($("#interact").textContent !== message)
        $("#interact").textContent = message;
    }
    document.querySelectorAll(".dot").forEach((el) => {
      el.style.left = plan(p.x) + "%";
      el.style.top = plan(p.z) + "%";
    });
  }
  let remaining = profiles[cfg.profile] * 60 - p.time;
  $("#clock").hidden = !cfg.timer || !profiles[cfg.profile];
  let clockText =
    remaining > 0
      ? Math.floor(remaining / 60) +
        ":" +
        String(remaining % 60).padStart(2, "0")
      : "Temps libre";
  if ($("#clock").textContent !== clockText)
    $("#clock").textContent = clockText;
  if (!$("#clock").hidden && remaining <= 0 && !p.warn && !dlg.open) {
    p.warn = true;
    show(
      "Fin du temps prévu",
      "<p>Ta progression est conservée. Continue librement ou présente ton bilan.</p>" +
        btn("Continuer", "close") +
        btn("Mon bilan", "report"),
    );
  }
}
let heartbeat, seconds;
function pulse() {
  clearInterval(heartbeat);
  clearInterval(seconds);
  heartbeat = null;
  seconds = null;
  if (document.hidden) {
    stop();
    save();
    if (musical) sound(false);
    return;
  }
  if (musical) sound(true);
  seconds = setInterval(clockTick, 1000);
  heartbeat = setInterval(() => {
    if (p.screen !== "play") return;
    if (!dlg.open) tick();
    else if (dlg.querySelector("#check,.delayAction")) cool();
  }, 230);
}
document.addEventListener("visibilitychange", pulse);
const live = document.createElement("section");
live.id = "metrics";
document.body.append(live);
live.hidden = true;
function diag() {
  const show = w && p.diagnostic && p.screen === "play" && !dlg.open;
  live.hidden = !show;
  if (show) live.innerHTML = panel(w.perf.snapshot(), btn);
}
Object.assign(actions, {
  hidePerf() {
    p.diagnostic = false;
    diag();
    save();
  },
  togglePerf() {
    p.diagnostic = !p.diagnostic;
    close();
    diag();
  },
  perfJSON() {
    if (w) download("Diagnostic-Sakura.json", w.perf.snapshot());
  },
  inspectPerf() {
    if (!apply()) return;
    p = fresh();
    p.preview = true;
    p.diagnostic = true;
    start();
    diag();
  },
});

function clockTick() {
  if (document.hidden) return;
  diag();
  if (p.screen === "play") {
    if (!p.tuto && !p.win) p.time++;
    if (!p.win && !p.tuto && p.time % 8 == 0) save();
  }
}
onkeydown = (e) => {
  if (dlg.open || p.screen != "play" || p.flight || e.ctrlKey || e.metaKey)
    return;
  if (p.ride) {
    if (e.key === "Escape") actions.dismount();
    return;
  }
  let k = e.key.toLowerCase(),
    a = {
      m: "map",
      i: "bag",
      j: "journal",
      e: "interact",
      h: "help",
      escape: "pause",
      " ": "jump",
    }[k];
  if (
    k == " " &&
    e.target.tagName == "BUTTON" &&
    e.target.matches(":focus-visible")
  )
    return;
  if (a && !e.repeat) {
    e.preventDefault();
    actions[a]();
  } else if (w) w.keys[k] = true;
};
onkeyup = (e) => {
  if (w) w.keys[e.key.toLowerCase()] = false;
};
function visit(id) {
  if (venues[id]) {
    if (
      ["A", "B"].includes(id) &&
      cfg.recreation !== "Libre" &&
      (!unlocked() || cfg.recreation === "Fermée")
    )
      return show(
        places[id][0],
        "Les loisirs ouvriront une fois les ateliers réparés.",
      );
    if (p.flat) return actions.venue(id);
    return enterRoom(id);
  }

  if (
    trades[id] &&
    !p.flat &&
    (cfg.active.includes(id) || id === "F" || id === "G3")
  ) {
    if (id === "F" && !unlocked()) return finale();
    return enterRoom(id);
  }
  if (p.room) leaveRoom();
  return oldVisit(id);
}
function oldVisit(id) {
  if (features[id]) return feature(id);
  if (!cfg.active.includes(id) && id != "T" && id != "F") return;
  let [x, z] = pos(id);
  p.x = x;
  p.z = z + 0.9;
  w?.reset();
  tick();
  if (id == "T") {
    hud();
    return actions.help();
  }
  if (id == "F") return finale();

  p.tuto = 0;
  p.at[id] ??= 0;
  hud();
  save();
  let task = bank[id][p.at[id]] || bank[id].at(-1);
  if (p.done[id] || (task.doc && !p.docs[task.doc[0]]) || !p.at[id])
    return show(
      places[id][0],
      interior(id, task, p, btn),
      id + " · " + places[id][6],
    );
  if (task.combine && !p.items.includes("Générateur assemblé"))
    return show(
      "Générateur",
      "<p>Monte l’engrenage et utilise la clé du coffre.</p>" +
        btn("Combiner la clé et l’engrenage", "combine"),
    );
  return openTask(id);
}
let id, e, d, stat;
function openTask(i) {
  id = i;
  e = bank[id][p.at[id]];
  let key = id + "-" + p.at[id];
  stat = p.log[key] ??= { tries: 0, hints: 0, fail: 0 };
  d = p.draft[key] ??= { values: [], pts: [], edges: [] };
  draw();
}
function bar(s) {
  let [a, b] = s.split("/").map(Number);
  return (
    '<span class="barFrac">' +
    Array.from(
      { length: b },
      (_, i) => '<i class="' + (i < a ? "choc" : "") + '"></i>',
    ).join("") +
    "</span>"
  );
}
function control(label, i) {
  let list =
    label == "Égalité"
      ? ["Vraie", "Fausse"]
      : label == "Triangle"
        ? ["Constructible", "Aplati", "Impossible"]
        : label == "Solide"
          ? [
              "Prisme triangulaire",
              "Pavé droit",
              "Cylindre",
              "Cube",
              "Prisme pentagonal",
            ]
          : null;
  return (
    "<label>" +
    label +
    (list
      ? '<select data-n="' +
        i +
        '"><option value="">Choisir…</option>' +
        list
          .map(
            (x) =>
              "<option " +
              (x === d.values[i] ? "selected" : "") +
              ">" +
              x +
              "</option>",
          )
          .join("") +
        "</select>"
      : field(i)) +
    "</label>"
  );
}
function draw() {
  if (__NSI__ && e.lab)
    return launchLab({
      e,
      d,
      stat,
      show,
      save,
      esc,
      dispose,
      advance,
      flat: p.flat,
    });
  let scroll = dlg.open && $("#check") ? dlg.scrollTop : 0;
  let n = d.step || 0,
    h =
      (e.doc ? '<div class="note">' + e.doc.join(" • ") + "</div>" : "") +
      "<p>" +
      (e.forms
        ? '<div class="calc">' + e.forms.slice(0, n + 1).join(" = ") + "</div>"
        : e.q) +
      "</p>";
  let tileText = (t) =>
    e.mechanic == "blocks"
      ? "<code>" +
        esc(t).replace(
          /def|return|print/g,
          (v) => "<strong>" + v + "</strong>",
        ) +
        "</code>"
      : t;
  if (e.diagram) h += diagram(e.diagram);
  if (e.caval) h += cavalier(false);
  let folded = e.net && (stat.fail || stat.tries || stat.hints >= 3);
  if (id === "D1" && !e.mechanic)
    h +=
      '<div class="weigh">' +
      e.labels
        .map(
          (l, i) =>
            '<div><div class="pan"><i></i></div><b id="mass' +
            i +
            '">' +
            esc(d.values[i] || 0) +
            " g</b><div>" +
            btn("−", "mass:" + i + ":-10") +
            btn("+10", "mass:" + i + ":10") +
            btn("+50", "mass:" + i + ":50") +
            "</div></div>",
        )
        .join("") +
      "</div>";
  if (e.shape || folded) h += '<div id="viewer"></div>';
  if (e.type === "temperature")
    h +=
      '<div class="temp"><output>' +
      (d.values[0] ?? -3) +
      ' °C</output><input type="range" min="-10" max="10" value="' +
      (d.values[0] ?? -3) +
      '" aria-label="Température finale"><div>−10 °C &nbsp; · &nbsp; 0 °C &nbsp; · &nbsp; +10 °C</div></div>';
  if (e.type == "values")
    h += '<div class="answer">' + e.labels.map(control).join("") + "</div>";
  if (e.type == "steps")
    h +=
      '<div class="note">' +
      (n
        ? "Résultats obtenus • " + e.answer.slice(0, n).join(" → ") + "<br>"
        : "") +
      'Choisis le prochain signe dans l’ordre de l’expression, puis saisis le résultat de cette opération.</div><div class="row">' +
      e.forms[n]
        .split(/([+×÷−])/)
        .map((token, j) =>
          j % 2
            ? btn(token, "op:" + (j - 1) / 2, d.op === (j - 1) / 2 ? "sel" : "")
            : token,
        )
        .join("") +
      " → " +
      field(0) +
      "</div>";
  if (e.type == "tiles") {
    d.sel ??= [];
    if (e.ghost) h += grid(e);
    if (e.bars) h += bar(e.bars);
    h +=
      '<small>Choisis les pièces dans l’ordre. Touche une pièce posée pour la retirer.</small><nav class="slot">' +
      d.sel
        .map((i, j) => btn(tileText(e.tiles[i]), "remove:" + j, "sel"))
        .join("") +
      "</nav><nav>" +
      e.tiles
        .map((t, i) =>
          d.sel.includes(i)
            ? ""
            : btn((e.bars ? bar(t) : "") + tileText(t), "pick:" + i),
        )
        .join("") +
      "</nav>";
    if (e.result != null) h += "<p>Résultat " + field(0) + "</p>";
    if (e.net && !folded)
      h += "<p>Le pliage sera disponible après un essai.</p>";
  }
  if (e.type == "grid")
    h +=
      '<div class="gridwork' +
      (d.large ? " big" : "") +
      '">' +
      grid(e, d) +
      "</div>" +
      "<nav>" +
      [
        ["point", "Points"],
        ["line", "Segments"],
        ["move", "Déplacer"],
        ["rubber", "Gomme"],
        ...(cfg.midtool ? [["mid", "Milieu"]] : []),
      ]
        .map(([m, l]) =>
          btn(l, "tool:" + m, (d.mode || "point") === m ? "sel" : ""),
        )
        .join("") +
      '<label>Repère <select id="snap">' +
      [
        ["unit", "Carreaux"],
        ["half", "Demi-carreaux"],
        ["edge", "Sur segment"],
        ["free", "Libre"],
      ]
        .map(
          ([m, l]) =>
            '<option value="' +
            m +
            '" ' +
            (m === (d.snap || (e.figure ? "half" : "unit")) ? "selected" : "") +
            ">" +
            l +
            "</option>",
        )
        .join("") +
      "</select></label>" +
      btn("Annuler", "undo") +
      btn(d.large ? "Réduire" : "Agrandir", "magnify") +
      btn("Effacer", "erase") +
      (e.circle ? btn("Cercle", "circle", d.circle ? "sel" : "") : "") +
      "</nav><small>" +
      ({
        line: d.first
          ? "Choisis la seconde extrémité."
          : "Choisis deux extrémités ou fais glisser.",
        mid: "Choisis les extrémités du segment à partager.",
        rubber: "Touche un point ou un trait à retirer.",
        move: "Glisse le point, ou touche-le puis touche sa destination.",
      }[d.mode] ||
        "Place les points nommés dans l’ordre demandé. Tu peux ensuite ajouter des repères.") +
      "</small>";
  if (h.includes("data-n=") && h.includes('<input aria-label="Réponse'))
    h +=
      '<div class="key row">' +
      [
        ..."1234567890,/",
        ...(extra ? ["−", "+"] : []),
        ...(e.algebra ? [..."x()+−×²³"] : []),
        "⌫",
      ]
        .map((k) => btn(k, "key:" + k))
        .join("") +
      "</div>";
  show(
    e.title,
    h +
      '<div class="err" role="status"></div><aside id="hint" hidden></aside><footer>' +
      (cfg.hints
        ? btn(
            (p.special ? prizes[p.special - 1] : pets[p.pet]) +
              " • Indice " +
              stat.hints +
              "/" +
              cfg.hints,
            "hint",
          )
        : "") +
      '<button data-a="check" class="primary" id="check">Valider ✓</button></footer>',
    (e.level ||
      (optional[id] ? "Défi facultatif" : id + " · " + places[id][1])) +
      " • " +
      ((p.at[id] || 0) + 1) +
      " / " +
      (bank[id]?.length || 1),
  );
  if (e.type == "tiles") {
    for (let b of dlg.querySelectorAll('button[data-a^="pick:"]')) {
      let start;
      b.style.touchAction = "none";
      b.onpointerdown = (ev) => {
        start = [ev.clientX, ev.clientY];
        b.setPointerCapture(ev.pointerId);
      };
      b.onpointermove = (ev) => {
        if (start) {
          b.style.zIndex = 2;
          b.style.position = "relative";
          b.style.transform =
            "translate(" +
            (ev.clientX - start[0]) +
            "px," +
            (ev.clientY - start[1]) +
            "px)";
        }
      };
      b.onpointercancel = () => {
        start = null;
        b.style.transform = "";
      };
      b.onpointerup = (ev) => {
        let r = $(".slot").getBoundingClientRect();
        b.onpointercancel();
        if (
          ev.clientY >= r.top &&
          ev.clientY <= r.bottom &&
          ev.clientX >= r.left &&
          ev.clientX <= r.right
        )
          actions.pick(b.dataset.a.split(":")[1]);
      };
    }
  }
  if (e.type === "temperature") {
    const slider = dlg.querySelector(".temp input");
    slider.oninput = () => {
      d.values[0] = slider.value;
      dlg.querySelector("output").textContent = slider.value + " °C";
    };
  }
  if ($("#viewer")) viewer($("#viewer"), e.shape || e.net, !!e.net);
  if (e.type == "grid") {
    attachGrid(dlg.querySelector(".board"), e, d, draw, cfg.midtool);
    $("#snap").onchange = (ev) => {
      d.snap = ev.target.value;
      draw();
    };
  }
  focus =
    dlg.querySelector('input[data-n="' + (d.active || 0) + '"]') ||
    dlg.querySelector("input[data-n]");
  dlg.querySelectorAll("[data-n]").forEach((el) => {
    el.onfocus = () => {
      if (el.tagName == "INPUT") {
        d.active = el.dataset.n;
        focus = el;
      }
    };
    el.oninput = () => {
      d.values[el.dataset.n] = el.value;
      let mass = $("#mass" + el.dataset.n);
      if (mass) {
        mass.textContent = (el.value || 0) + " g";
        mass.previousElementSibling.firstChild.style.height =
          Math.min(100, Math.max(0, Number(el.value) / 5)) + "%";
      }
      save();
    };
    el.onkeydown = (ev) => {
      if (ev.key == "Enter") $("#check").click();
    };
  });
  if (e.type === "grid" || e.type === "tiles") save();
  dlg
    .querySelectorAll(".weigh b")
    .forEach(
      (el, i) =>
        (el.previousElementSibling.firstChild.style.height =
          Math.min(100, Number(d.values[i] || 0) / 5) + "%"),
    );
  if (stat.hints) displayHint();
  dlg.scrollTop = scroll;
  cool();
}
function displayHint() {
  $("#hint").hidden = false;
  $("#hint").textContent =
    (p.special ? prizes[p.special - 1] : pets[p.pet]) +
    " • " +
    [
      "Observe les données et le matériel. " +
        (e.doc
          ? "Relis le document."
          : e.type == "grid"
            ? "Repère les sommets nommés."
            : "Que faut-il obtenir en premier ?"),
      e.hint,
      e.hint +
        " " +
        (e.why ||
          (e.type == "grid"
            ? "Trace d’abord les lignes utiles sur ton carnet."
            : e.type == "steps"
              ? "Commence par le signe " + e.ops[0][e.order[0]]
              : "Premier élément : " + e.answer[0])),
      solution(e),
    ][stat.hints - 1];
}
Object.assign(actions, {
  mass(i, delta) {
    let el = dlg.querySelector('[data-n="' + i + '"]');
    el.value = Math.max(0, (Number(el.value) || 0) + Number(delta));
    el.oninput();
    focus = el;
    d.active = i;
  },
  key: (k) => {
    if (focus) {
      focus.value = k == "⌫" ? focus.value.slice(0, -1) : focus.value + k;
      focus.oninput();
    }
  },
  circle: () => {
    d.circle = !d.circle;
    draw();
  },
  pick: (i) => {
    d.sel.push(+i);
    draw();
  },
  remove: (j) => {
    d.sel.splice(+j, 1);
    draw();
  },
  hint: () => {
    stat.hints = Math.min(cfg.hints, stat.hints + 1);
    draw();
    $("#hint").scrollIntoView();
    save();
  },
});
function field(i) {
  return (
    '<input aria-label="Réponse ' +
    (i + 1) +
    '" data-n="' +
    i +
    '" value="' +
    esc(d.values[i] || "") +
    '">'
  );
}
function cool() {
  const gate = dlg.querySelector(".delayAction");
  if (gate) {
    let wait = Math.ceil(
      ((p.log[gate.dataset.stat]?.until || 0) - Date.now()) / 1000,
    );
    gate.disabled = wait > 0;
    gate.textContent =
      wait > 0 ? "Patiente " + wait + " s" : gate.dataset.caption;
  }
  if (!$("#check")) return;
  let t = Math.ceil(((stat.until || 0) - Date.now()) / 1000);
  $("#check").disabled = t > 0;
  $("#check").textContent = t > 0 ? "Patiente " + t + " s" : "Valider ✓";
}
pulse();
function check() {
  if (Date.now() < stat.until) return;
  let n = d.step || 0,
    ok = validate(e, d);
  stat.tries++;
  if (!ok) {
    if (e.net && stat.tries == 1) draw();
    $(".err").textContent =
      e.type === "steps"
        ? d.op !== e.order[n]
          ? "Vérifie quelle opération passe en premier."
          : "Le signe est bon. Vérifie le calcul de cette seule opération."
        : e.type === "grid"
          ? d.pts.length < e.answer.length
            ? "Il reste des points à placer."
            : JSON.stringify(e.answer) !== JSON.stringify(d.pts)
              ? "Vérifie les positions des points et leur ordre."
              : "Les points sont bien placés. Vérifie les traits demandés."
          : e.frac
            ? "Vérifie les deux écritures intermédiaires et écris le résultat sous forme de fraction."
            : e.simple &&
                equivalent(
                  d.sel.map((i) => e.tiles[i]).join(""),
                  e.answer.join(""),
                )
              ? "Expression équivalente ! Simplifie encore l’écriture."
              : "Regarde encore. " +
                (cfg.hints ? "Ton compagnon peut t’aider." : "");
    $(".err").scrollIntoView({ block: "nearest" });
    if (++stat.fail >= 3) {
      stat.fail = 0;
      stat.until = Date.now() + cfg.delay * 1000;
      cool();
    }
    save();
    return;
  }
  stat.fail = 0;
  if (e.type == "steps" && n < e.order.length - 1) {
    d.step = n + 1;
    d.values = [];
    d.op = null;
    save();
    return draw();
  }
  stat.passed = true;
  advance();
}
function beams(e) {
  const [a, b, c] = e.q.match(/\d+/g).map(Number),
    x = (a * a + c * c - b * b) / (2 * c),
    height = Math.sqrt(Math.max(0, a * a - x * x)),
    u = c > a + b ? a : x,
    v = c > a + b ? c - b : x;
  return (
    '<svg class="solid beams" viewBox="-1 -5 10 6"><path d="M0 0H' +
    c +
    '" stroke="#926045" stroke-width=".2"/><path d="M0 0L' +
    u +
    " " +
    -height +
    "M" +
    c +
    " 0L" +
    v +
    " " +
    -height +
    '" stroke="#226b63" stroke-width=".18" fill="none"/></svg>'
  );
}
function advance() {
  chime();
  if (e.mini) {
    p.quests[e.id] = "done";
    const giftName = reward(p, Object.keys(smallJobs).indexOf(e.id));
    stat.passed = true;
    const badge = "★ " + e.title;
    if (!p.items.includes(badge)) p.items.push(badge);
    hud();
    save();
    return show(
      "Badge obtenu · " + e.title,
      (e.v ? grid(e, {}, true) : "") +
        "<p>" +
        solution(e) +
        "</p>Vestiaire · " +
        giftName +
        "<footer>" +
        btn("Équiper", "wardrobe") +
        btn("Retour", "close", "primary") +
        "</footer>",
    );
  }
  if (optional[id]) {
    if (!p.extra[id]) {
      p.extra[id] = true;
      p.bonus.push(e.title);
    }
    let gift = discoveries[id]?.[4];
    if (gift) {
      p.accessory = gift;
      w?.dress();
    }
    save();
    hud();
    return show(
      "Défi réussi !",
      (e.caval ? cavalier(true) : e.v ? grid(e, {}, true) : "") +
        "<p>" +
        solution(e) +
        "</p>" +
        (gift
          ? "<p>Ton compagnon porte désormais l’accessoire « " +
            gift +
            " ».</p>"
          : "") +
        btn("Au village", "close", "primary"),
    );
  }
  if (e.mechanic) {
    let answer = solution(e);
    home();
    return show(
      "Exemple résolu",
      answer + "<p>" + btn("Autres exemples", "demos") + "</p>",
    );
  }
  if (e.reward && !p.items.includes(e.reward)) p.items.push(e.reward);
  if (id == "N1" && e.type == "steps" && !p.items.includes("Engrenage doré"))
    p.items.push("Engrenage doré");
  let finished = session.next(p, id);
  if (level === "4e" && finished && id === "G2") {
    p.print = { index: 2, t: 0 };
    p.items.push("Impression lancée au Fab Lab L");
  }

  hud();
  save();
  let h =
    e.title === "Charpente"
      ? beams(e)
      : e.type == "grid"
        ? grid(e, {}, true)
        : e.balance
          ? '<div class="balance" style="--angle:' +
            (e.answer[0] == e.answer[1] ? 0 : 12) +
            'deg"><span>' +
            e.answer[0] +
            "</span><span>" +
            e.answer[1] +
            "</span></div>"
          : e.net
            ? '<div id="viewer"></div>'
            : "";
  show(
    finished
      ? id == "G3"
        ? "◆ Cristal doré retrouvé !"
        : "◆ Cristal retrouvé !"
      : "Bien joué !",
    h +
      (level === "4e" && id === "N1"
        ? '<div class="thermo">−8 °C → +5 °C → −4 °C → −11 °C</div>'
        : level === "4e" && id === "G2"
          ? "<p>Impression lancée ! Va au Fab Lab L pour voir l’étoile prendre forme.</p>"
          : "") +
      "<p>" +
      solution(e) +
      "</p>" +
      (finished
        ? "<aside>" +
          places[id][1] +
          " • " +
          places[id][5] +
          "</aside>" +
          rotationNote() +
          (p.room
            ? btn("Observer l’atelier", "close", "primary") +
              btn(
                unlocked() ? "Au hangar" : "Sortir",
                unlocked() ? "visit:F" : "exitRoom",
              )
            : btn(
                unlocked() ? "Au hangar" : "Au village",
                unlocked() ? "visit:F" : "close",
                "primary",
              ))
        : p.room
          ? btn("Voir la réparation", "close", "primary") +
            btn("Étape suivante", "station:work")
          : btn("Continuer →", "visit:" + id, "primary")),
    id + " • " + e.title,
  );
  if (e.net) viewer($("#viewer"), e.net, true);
  if (e.type == "grid" && e.axis && !p.eco && $(".imagePts")) {
    let scale =
      e.axis == "x"
        ? "scaleX(-1)"
        : e.axis == "y"
          ? "scaleY(-1)"
          : "rotate(180deg)";
    $(".imagePts").animate(
      [
        { transform: scale, opacity: 0.45 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 1200, easing: "ease-in-out" },
    );
  }
}
Object.assign(actions, {
  inspect(i) {
    $("#found").textContent = rooms[i][1];
  },
  bench(i) {
    let t = bank[i][p.at[i]];
    if (!t) return actions.bag();
    if (t.doc && !p.docs[t.doc[0]])
      $("#found").textContent =
        "Il manque le document « " +
        t.doc[0] +
        " ». Inspecte les trois rangements.";
    else openTask(i);
  },
  search(i, j) {
    let t = bank[i][p.at[i]];
    if (!t?.doc || p.docs[t.doc[0]]) {
      $("#found").textContent = [
        rooms[i][2],
        "Un grelot. Il suffit de le secouer…",
        rooms[i][1],
      ][j];
      if (j == 1) chime([988, 1175]);
      return;
    }
    if (+j != (p.at[i] + cfg.seed.length) % 3) {
      $("#found").textContent = [
        "Une chaussette orpheline…",
        "Des miettes de biscuit.",
        "Un bonnet bien trop petit.",
      ][j];
      return;
    }
    p.docs[t.doc[0]] = t.doc[1];
    save();
    visit(i);
  },
  combine() {
    if (["Clé mécanique", "Engrenage doré"].every((x) => p.items.includes(x))) {
      p.items.push("Générateur assemblé");
      if (p.room === "N1") return openTask("N1");
      visit("N1");
    }
  },
  home,
  close,
  visit,
  open: openTask,
  check,
  op: (i) => {
    d.op = +i;
    draw();
  },
  tool: (t) => {
    d.mode = t;
    delete d.moving;
    d.line = t === "line";
    d.first = null;
    draw();
  },
  magnify() {
    d.large = !d.large;
    draw();
  },
  erase() {
    remember(d);
    delete d.moving;
    d.mode = "point";
    d.marks = [];
    d.first = null;
    d.pts = [];
    d.edges = [];
    d.circle = false;
    d.line = false;
    draw();
  },
  undo: () => {
    if (d.first) d.first = null;
    else if (d.history?.length) Object.assign(d, d.history.pop());
    delete d.moving;
    draw();
  },
  new() {
    p = fresh();
    start();
  },
  resume() {
    const locked = cfg.locked;
    p = structuredClone(cache);
    if (locked) p.cfg = cfg;
    start();
  },
  map() {
    show(
      "Carte du village",
      map() +
        "<p>" +
        ids()
          .map((i) => btn(i + " · " + label(i), "visit:" + i, "legendBtn"))
          .join(" ") +
        "</p>",
    );
    tick();
  },
  help() {
    show(
      "Cannelle",
      "Approche un lutin et appuie sur E ou choisis un lieu sur la carte.",
    );
  },
  interact() {
    if (p.room) return near ? actions.station(near) : actions.stations();
    near ? visit(near) : actions.map();
  },
  jump() {
    w?.jump();
  },
  run() {
    p.run = !p.run;
    hud();
  },
  pause() {
    show("Pause", btn("Retour accueil", "home"));
  },
});
import { profiles, config, code, encode, decode } from "./config.js";
import { booklet, fullBooklet, crystals } from "./documents.js";
import { report, table, csv } from "./report.js";
function printHTML(h) {
  let open = dlg.open;
  dlg.close();
  $("article").innerHTML = h;
  window.onafterprint = () => {
    if (open && !dlg.open) dlg.showModal();
  };
  window.print();
}
function download(name, data) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([typeof data == "string" ? data : JSON.stringify(data, null, 2)], {
      type: name.endsWith("csv") ? "text/csv" : "application/json",
    }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
let results = [];
actions.shortNSI = () => {
  cfg = config({
    ...cfg,
    active: ["N1", "G1", "N2"],
    profile: "Standard",
    printBonus: [],
  });
  home();
  teacher();
};
function teacher() {
  let quantities = Object.entries(groups)
    .map(
      ([id, g]) =>
        "<fieldset><legend>" +
        id +
        " · " +
        places[id][6] +
        "</legend>" +
        g
          .map(
            ([key, l, max]) =>
              "<label>" +
              l +
              ' <select data-quantity="' +
              key +
              '"><option value="">Profil</option>' +
              Array.from({ length: max + 1 }, (_, n) =>
                !n && key === "steps"
                  ? ""
                  : "<option " +
                    (cfg.counts[key] === n ? "selected" : "") +
                    ">" +
                    n +
                    "</option>",
              ).join("") +
              "</select></label>",
          )
          .join(" ") +
        "</fieldset>",
    )
    .join("");
  const select = (key, values, label) =>
    "<label>" +
    label +
    ' <select id="' +
    key +
    '">' +
    values
      .map(
        (x) =>
          "<option " +
          (cfg[key] === x ? "selected" : "") +
          ">" +
          x +
          "</option>",
      )
      .join("") +
    "</select></label>";
  let check = (type, id, label, v) =>
    '<label><input type="checkbox" name="' +
    type +
    '" value="' +
    id +
    '" ' +
    (v ? "checked" : "") +
    ">" +
    label +
    "</label>";
  show(
    "Préparer la séance",
    `<p class="muted">${labels[level]} · Réglages locaux sans authentification. ${extra ? "Coche uniquement les chapitres étudiés. Le profil règle la durée du minuteur." : ""}</p>
${level === "Tle" ? btn("Séance courte · 55 min", "shortNSI") + " <small>Arène, pile et file. Prévoir 40 min de jeu. Réimprime le carnet après ce changement.</small>" : extra ? "" : btn("Séance collège – 55 minutes", "college") + " <small>40 min de jeu et 15 min de mise en route et de bilan.</small>"}
<div class="panel"><div class="row"><label>Profil <select id="profile">${Object.entries(
      profiles,
    )
      .map(
        ([k, v]) =>
          '<option value="' +
          k +
          '" ' +
          (cfg.profile == k ? "selected" : "") +
          ">" +
          k +
          (v ? " · " + v + " min" : "") +
          "</option>",
      )
      .join(
        "",
      )}</select></label><label>Graine <input id="seed" maxlength="40" value="${esc(cfg.seed)}"></label></div>
<div class="grid">${chapters.map((i) => check("active", i, i + " • " + places[i][6], cfg.active.includes(i))).join("")}</div>
<details><summary>Affichage et performances</summary><nav>${select("recreation", ["Après les missions", "Libre", "Fermée"], "Arcade et tournoi")}${check("locked", 1, "Verrouiller ce niveau", cfg.locked)}${select("graphics", qualityNames, "Qualité")}${select("density", ["Réduite", "Normale", "Dense"], "Animations")}${select("workers", [2, 3, 4], "Employés")}${check("reduced", 1, "Finale courte", cfg.reduced)}${check("fixedQuality", 1, "Imposer le profil", cfg.fixedQuality)}${check("diagnostic", 1, "Afficher les mesures en jeu", cfg.diagnostic)}${w ? btn("Diagnostic du village", "inspectPerf") : "WebGL indisponible"}</nav></details>
<details><summary>Équipes, rôles et carnet individuel</summary><nav>${select("teamSize", [0, 1, 2, 3, 4], "Effectif (0 = libre)")}${check("rotate", 1, "Proposer la rotation", cfg.rotate)}${select("writing", ["Essentielle", "Guidée"], "Trace écrite")}${select("theme", ["SakuraMaths", "Glacier"], "Thème")}${check("mono", 1, "Noir et blanc", cfg.mono)}</nav>Un carnet par élève. Les résultats numériques portent sur l’équipe.</details>
<details><summary>Défis des lutins et sélection papier</summary>${check("mini", 1, "Activer les mini-quêtes", cfg.mini)}<div class="grid">${[...chapters, "F"].map((i) => check("miniRooms", i, places[i][0], cfg.miniRooms.includes(i))).join("")}</div><p>Choisis jusqu’à trois défis à imprimer. Sans sélection, la graine les détermine. Seuls les lieux et défis actifs seront retenus.</p><div class="grid">${Object.values(
      errands({
        ...cfg,
        active: chapters,
        tri: cfg.tri.length ? cfg.tri : [0],
      }),
    )
      .map((e) =>
        check(
          "printBonus",
          e.id,
          e.building + " · " + e.title,
          cfg.printBonus.includes(e.id),
        ),
      )
      .join("")}</div></details>
<div ${extra ? "hidden" : ""}><details><summary>Difficulté et quantités</summary><nav><select id="difficulty">${["Progressive", "Guidée", "Défi"].map((t) => "<option " + (cfg.difficulty == t ? "selected" : "") + ">" + t + "</option>").join("")}</select><label>Circuits N2 <input id="circuits" type=number min=0 max=8 value="${cfg.circuits}"></label><label>Commandes D1 <input id="recipes" type=number min=0 max=2 value="${cfg.recipes}"></label></nav><small>0 conserve le profil. Guidée fixe des nombres simples. Défi ajoute un calcul à crochets et des fractions de dénominateurs différents.</small>${quantities}</details>
<details><summary>G3 • compétences étudiées</summary><div class="grid">${["Inégalité triangulaire", "Médiatrice", "Cercle circonscrit", "Hauteur", "Médiane", "Centre de gravité", "Équidistance"].map((l, i) => check("tri", i, l, cfg.tri.includes(i))).join("")}${check("midtool", 1, "Autoriser l’outil milieu", cfg.midtool)}</div></details>
</div><nav>${check("timer", 1, "Chrono", cfg.timer)}${check("bonus", 1, "Coffres bonus", cfg.bonus)}${check("attractions", 1, "Attractions", cfg.attractions)}<label>Indices <input type=number min=0 max=4 id="hints" value="${cfg.hints}" style="width:65px"></label><label>Délai (s) <input type=number min=0 max=30 id="delay" value="${cfg.delay}" style="width:75px"></label></nav>
<div class="err"></div><nav>${btn("Appliquer", "apply", "primary")}${btn("Exporter JSON", "exportCfg")}${btn("Lien ou code", "link")}</nav>
<details><summary>Importer une configuration JSON</summary><input type=file id="load" accept=".json" style="width:100%"></details></div>
<h3>Parcours appliqué • ${code(cfg)}</h3><nav>${btn("Carnet", "paper")}${btn("Corrigé", "paper:yes")}${btn("Solutions intégrales", "paper:all")}${btn("Jouer", "new", "primary")}</nav>
<details><summary>Tester une mission hors sauvegarde</summary><nav>${cfg.active.map((i) => btn(i, "test:" + i)).join("")}</nav>${w ? '<label>Intérieur <select id="previewRoom">' + [...cfg.active, "F"].map((i) => '<option value="' + i + '">' + places[i][0] + "</option>").join("") + "</select></label><nav>" + ["Panne", "Intermédiaire", "Restauré", "Mini-quêtes", "Finale"].map((n, j) => btn(n, "preview:" + j)).join("") + "</nav>" : ""}<p>En jeu, ouvre ☰ pour débloquer une étape. Applique les modifications pour actualiser la liste.</p></details>
${btn("Autres niveaux • démonstrations", "demos")}<details><summary>Bilan de classe local</summary><p>Choisis les bilans JSON des équipes.</p><input type=file multiple id="results" accept=".json" style="width:100%"><div id="classTable"></div></details>
${cache ? btn("Effacer la partie enregistrée", "clear") : ""}`,
    "Espace professeur",
  );
  if (extra) {
    for (const k of ["theme", "writing"])
      $("#" + k).closest("label").hidden = true;
    dlg.querySelector('[data-a="demos"]').hidden = true;
  }
  dlg.querySelector(".panel").onchange = (ev) => {
    if (ev.target.type !== "file")
      dlg.querySelector(".err").textContent =
        "Applique les modifications. Si tu changes les exercices ou les défis, régénère les carnets et le corrigé.";
  };
  $("#load").onchange = async (ev) => {
    try {
      cfg = config(JSON.parse(await ev.target.files[0].text()));
      home();
      teacher();
    } catch {
      alert("Configuration invalide");
    }
  };
  $("#results").onchange = async (ev) => {
    try {
      results = await Promise.all(
        [...ev.target.files].map(async (f) => JSON.parse(await f.text())),
      );
      for (let r of results)
        if (
          r.version !== version ||
          code(r.config) !== r.code ||
          !Array.isArray(r.rows)
        )
          throw Error();
      $("#classTable").innerHTML =
        table(results, esc) + btn("CSV classe", "classCSV");
    } catch {
      results = [];
      $("#classTable").textContent = "Un fichier est incompatible.";
    }
  };
}
function apply() {
  let list = (k) =>
    [...dlg.querySelectorAll('[name="' + k + '"]:checked')].map((e) => e.value);
  try {
    if (list("printBonus").length > 3)
      throw Error("Sélectionne trois défis papier au maximum.");
    cfg = config({
      ...cfg,
      teamSize: +$("#teamSize").value,
      rotate: !!list("rotate").length,
      mini: !!list("mini").length,
      miniRooms: list("miniRooms"),
      printBonus: list("printBonus"),
      mono: !!list("mono").length,
      writing: $("#writing").value,
      theme: $("#theme").value,
      graphics: $("#graphics").value,
      recreation: $("#recreation").value,
      locked: !!list("locked").length,
      density: $("#density").value,
      workers: +$("#workers").value,
      fixedQuality: !!list("fixedQuality").length,
      diagnostic: !!list("diagnostic").length,
      difficulty: $("#difficulty").value,
      circuits: +$("#circuits").value,
      recipes: +$("#recipes").value,
      active: list("active"),
      tri: list("tri").map(Number),
      midtool: !!list("midtool").length,
      reduced: !!list("reduced").length,
      timer: !!list("timer").length,
      bonus: !!list("bonus").length,
      attractions: !!list("attractions").length,
      counts: Object.fromEntries(
        [...dlg.querySelectorAll("[data-quantity]")]
          .filter((el) => el.value !== "")
          .map((el) => [el.dataset.quantity, +el.value]),
      ),
      profile: $("#profile").value,
      seed: $("#seed").value,
      hints: +$("#hints").value,
      delay: +$("#delay").value,
    });
    home();
    teacher();
    return true;
  } catch (err) {
    $(".err").textContent = err.message;
    return false;
  }
}
function gems(order) {
  return (
    '<div class="gemband">' +
    cfg.active

      .map((k, n) => {
        let i = order ? order[n] : k;
        return (
          '<span><i style="--hue:' +
          (i && p.done[i] ? places[i][4] : "#c6cddd") +
          '"></i>' +
          (i || n + 1) +
          "</span>"
        );
      })
      .join("") +
    "</div>"
  );
}
function bag(journal = false) {
  show(
    journal ? "Journal de quête" : "Sac magique",
    "<p>" +
      esc(p.name) +
      " · " +
      code(cfg) +
      "</p><nav>" +
      "</nav>" +
      rolePanel() +
      "<nav>" +
      btn("Vestiaire", "wardrobe") +
      btn("Place centrale", "visit:T") +
      btn("Bilan", "report") +
      btn("Hangar", "visit:F") +
      "</nav>" +
      gems() +
      '<div class="panel">' +
      cfg.active
        .map(
          (i) =>
            "<p>" +
            btn(
              mark(i) + i + " • " + places[i][0],
              "visit:" + i,
              p.done[i] ? "sel" : "",
            ) +
            " " +
            (p.at[i] || 0) +
            " / " +
            bank[i].length +
            (p.done[i] ? "<br>" + places[i][5] : "") +
            "</p>",
        )
        .join("") +
      "</div>" +
      questList() +
      "<h3>Objets</h3>" +
      (p.items.join(" • ") || "Explore les ateliers.") +
      Object.entries(p.docs)
        .map(([k, v]) => "<aside>" + k + " • " + v + "</aside>")
        .join("") +
      (cfg.bonus
        ? "<h3>Secrets · " +
          p.secrets.length +
          " / 4</h3><nav>" +
          btn("✧ Automatismes", "bonus") +
          btn("Médaillon", "challenge:Medal") +
          btn("Cube caché", "challenge:Caval") +
          btn("Lieux secrets", "secrets") +
          "</nav><nav>" +
          Object.keys(discoveries)
            .filter((i) => p.extra[i])
            .map((i) =>
              btn(
                discoveries[i][4],
                "wear:" + i,
                p.accessory === discoveries[i][4] ? "sel" : "",
              ),
            )
            .join("") +
          "</nav>"
        : "") +
      " " +
      btn("Carnet papier", "paper"),
  );
}
function summary() {
  let r = report(p, bank);
  show(
    p.win ? "Noël est sauvé !" : "Bilan de mission",
    '<div id="summary"><h3>' +
      esc(p.name) +
      " · " +
      r.code +
      "</h3><p>" +
      Math.floor(r.secondes / 60) +
      " min " +
      (r.secondes % 60) +
      " s · " +
      (p.win ? "Étoile restaurée" : "Mission en cours") +
      " · " +
      r.bonus.length +
      " automatismes ou secrets · " +
      Object.values(p.quests).filter((x) => x === "done").length +
      " mini-quête(s)</p><p>" +
      p.teamSize +
      " élève(s) · " +
      r.portee +
      "</p>" +
      table([r], esc, true) +
      "</div><footer>" +
      btn("Imprimer", "printReport") +
      btn("CSV", "out:csv") +
      btn("JSON", "out:json") +
      (p.win && !p.flat ? btn("Revoir le vol", "cinema") : "") +
      btn("Village", "close", "primary") +
      "</footer>",
  );
}
let avatar;
const colors = ["#be3546", "#285980", "#336e4d", "#764ba7", "#dc7356"],
  skins = ["#ffdfc5", "#f5c298", "#e0a57b", "#bb805e", "#8d543c", "#5d372c"],
  hairs = ["#59313d", "#29233b", "#d28a3a", "#f7dc9f", "#9055a1"];
function setup() {
  if ($("#team")) avatar.name = $("#team").value;
  if ($("#size")) avatar.teamSize = +$("#size").value;
  let sw = (key, arr) =>
    arr
      .map(
        (c, i) =>
          '<button aria-label="' +
          key +
          " " +
          (i + 1) +
          '" style="background:' +
          c +
          '" class="swatch ' +
          (avatar[key] == c ? "sel" : "") +
          '" data-a="sw:' +
          key +
          ":" +
          c +
          '"></button>',
      )
      .join("");
  show(
    "Ta brigade",
    `<label>Équipe <input id="team" maxlength=28 placeholder="Pseudonyme" value="${esc(avatar.name)}"></label> ${btn("Au hasard", "random")} <label>Effectif <select id="size" ${cfg.teamSize ? "disabled" : ""}>${[1, 2, 3, 4].map((n) => "<option " + (avatar.teamSize === n ? "selected" : "") + ">" + n + "</option>").join("")}</select></label>
<div class="fitting"><div class="panel"><div class="row">Teint ${sw("skin", skins)}</div><div class="row">Cheveux ${sw("hair", hairs)}</div><div class="row">Tenue ${sw("color", colors)}${btn(avatar.hat ? "Bonnet" : "Chapeau", "hat")}</div></div>${portrait(avatar)}</div>
<details><summary>Coiffure, lunettes, yeux et écharpe</summary><nav>${btn("Tresses", "toggle:braid", avatar.braid ? "sel" : "")}${btn("Lunettes", "toggle:glasses", avatar.glasses ? "sel" : "")}</nav><div class="row">Yeux ${sw("eyes", ["#29233b", "#08655d", "#4b3324", "#394b8c"])}</div><div class="row">Écharpe ${sw("scarf", colors.concat("#ffdfa0"))}</div></details>
<h3>Ton compagnon</h3><div class="avatar">${pets.map((v, i) => btn("<b>" + v.split(" ")[0] + "</b>" + v.split(" ")[1], "pet:" + i, avatar.pet == i ? "sel" : "")).join("")}</div>
<p>Un carnet par élève • ${code(cfg)}. ${cache ? "Le départ remplacera la sauvegarde locale." : ""}</p>
<nav>${btn("Accès 2D", "begin:flat")}${btn("Passer le tuto", "begin:skip")}${btn("C’est parti !", "begin:go", "primary")}</nav>`,
    "Apprenti lutin · " + cfg.profile,
  );
}
function tutorial() {
  show(
    "Le Père Noël t’appelle",
    "<p>« " +
      (extra
        ? extra.intro
        : "Une explosion a brisé l’étoile qui fait voler mon traîneau ! Pistache testait sa machine. Retrouve les cristaux et découvre ce qui s’est passé.") +
      " »</p><p>Avance vers Cannelle, à gauche du sapin. Utilise ZQSD, WASD, les flèches ou le joystick. Appuie sur E près d’elle ou touche son étiquette.</p>" +
      rolePanel() +
      btn("En route !", "close", "primary"),
  );
}
function help() {
  if (p.tuto === 1) {
    p.tuto = 2;
    return show(
      "Cannelle",
      "<p>« Tu as trouvé mon grelot ! Enfin, le tien maintenant. »</p>" +
        btn("Ramasser le grelot", "bell"),
    );
  }
  if (p.tuto === 2) return actions.bell();
  show(
    "Cannelle",
    "<p>« Pas de panique, les rennes ont encore des biscuits. Choisis ton premier atelier ! »</p><p>Déplace-toi avec les flèches, ZQSD, WASD ou le joystick. Touche le sol pour marcher. Glisse pour tourner, pince ou utilise la molette pour zoomer. Maj pour courir, Espace pour sauter.</p><p>E pour parler, M pour voyager, I pour le sac, J pour le journal, H pour l’aide, Échap pour le menu. Tu peux quitter et reprendre un défi. Note tes raisonnements dans le carnet.</p>" +
      btn("Ouvrir la carte", "map", "primary"),
  );
}
Object.assign(actions, {
  teacher,
  apply,
  paper: (t) => {
    if (!$("#profile") || apply())
      printHTML(
        t === "all" ? fullBooklet(cfg, true, esc) : booklet(cfg, !!t, esc),
      );
  },
  exportCfg() {
    if (apply()) download(code(cfg) + ".json", cfg);
  },
  link() {
    if (!apply()) return;
    let c = encode(cfg);
    show(
      "Partager le parcours",
      '<p>Sur le site hébergé, copie le lien. Hors ligne, transmets le code à saisir depuis l’accueil.</p><input readonly style="width:100%" value="' +
        esc(
          location.protocol == "file:"
            ? c
            : location.href.split("#")[0] + "#" + c,
        ) +
        '"><p>' +
        code(cfg) +
        "</p>",
    );
    $("dialog input").select();
  },
  join() {
    let s = prompt("Colle le code ou le lien de classe");
    if (s)
      try {
        cfg = decode(s);
        home();
      } catch {
        alert("Code non reconnu");
      }
  },
  college() {
    cfg = structuredClone(defaults);
    home();
    teacher();
  },
  preview(v) {
    let i = v === "4" ? "F" : $("#previewRoom").value;
    if (!apply() || (i !== "F" && !cfg.active.includes(i))) return;
    p = fresh();
    p.preview = true;
    p.name = "Visite professeur";
    start();
    if (i === "F") {
      for (let k of cfg.active) {
        p.at[k] = bank[k].length;
        p.done[k] = true;
      }
      p.truth = v === "1";
      p.win = v === "2" || v === "3";
    } else {
      p.at[i] = ["2", "3"].includes(v)
        ? bank[i].length
        : v === "1"
          ? Math.floor(bank[i].length / 2)
          : 0;
      if (p.at[i] === bank[i].length) p.done[i] = true;
      if (v === "1") {
        if (bank[i].length === 1) p.demoMid = true;
        p.items.push("Clé mécanique", "Engrenage doré");
        for (let t of bank[i].slice(0, p.at[i] + 1))
          if (t.doc) p.docs[t.doc[0]] = t.doc[1];
      }
    }
    visit(i);
    if (v === "3") {
      if (enabled(i)) actions.station("chief");
      else toast("Mini-quêtes désactivées pour ce lieu.");
    }
    if (v === "4") finale();
  },
  test: (i) => {
    if ($("#profile") && !apply()) return;
    if (!cfg.active.includes(i)) return;
    p = fresh();
    p.preview = true;
    p.name = "Test";
    start();
    visit(i);
  },
  clear() {
    if (confirm("Supprimer la sauvegarde de cet appareil ?")) {
      localStorage.removeItem(version);
      cache = null;
      home();
    }
  },
  classCSV: () => download("classe.csv", csv(results)),
  report: summary,
  out: (ext) => {
    let r = report(p, bank);
    download("bilan-" + r.code + "." + ext, ext == "csv" ? csv([r]) : r);
  },
  printReport: () => printHTML($("#summary").innerHTML),
  bag: () => bag(),
  journal: () => bag(true),
  help,
  new() {
    if ($("#profile") && !apply()) return;
    avatar = fresh();
    avatar.eco = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setup();
  },
  toggle(k) {
    avatar[k] = !avatar[k];
    setup();
    dlg.querySelector("details").open = true;
  },
  sw: (k, v) => {
    avatar[k] = v;
    setup();
    if (["eyes", "scarf"].includes(k)) dlg.querySelector("details").open = true;
  },
  pet: (i) => {
    avatar.pet = +i;
    setup();
  },
  hat() {
    avatar.hat = 1 - avatar.hat;
    setup();
  },
  random() {
    let pick = (a) => a[Math.floor(Math.random() * a.length)];
    Object.assign(avatar, {
      skin: pick(skins),
      hair: pick(hairs),
      color: pick(colors),
      pet: pick([0, 1, 2, 3]),
      hat: pick([0, 1]),
      braid: pick([true, false]),
      glasses: pick([true, false]),
      scarf: pick(colors),
    });
    setup();
  },
  begin(mode) {
    avatar.name = $("#team").value.trim() || "Brigade polaire";
    avatar.teamSize = cfg.teamSize || +$("#size").value;
    p = avatar;
    p.flat = mode == "flat";
    p.tuto = mode == "go" ? 1 : 0;
    start();
    if (p.tuto && p.flat) help();
    else if (p.tuto) tutorial();
    else if (!p.flat) actions.map();
  },
  bell() {
    if (!p.items.includes("Grelot")) p.items.push("Grelot");
    show(
      "Réveille le grelot",
      'Combien font 10 % de 80 ? <input id="bell" inputmode="numeric">' +
        btn("Essayer", "soundBell") +
        '<p class="err"></p>',
    );
  },
  soundBell() {
    if ($("#bell").value.trim() == "8") {
      p.tuto = 0;
      help();
    } else $(".err").textContent = "Divise 80 par 10.";
  },
  pause() {
    show(
      "Menu de séance",
      "<p>" +
        esc(p.name) +
        " • " +
        code(cfg) +
        (p.preview ? " • Test sans sauvegarde" : "") +
        "</p><nav>" +
        btn("Reprendre", "close", "primary") +
        btn("Bilan", "report") +
        btn("Recentrer", "reset") +
        (!p.flat ? btn("Danser", "dance") : "") +
        btn(musical ? "Couper le son" : "Activer le son", "music") +
        (cfg.fixedQuality
          ? "Profil imposé · " + p.graphics
          : qualityNames
              .map((v) => btn(v, "quality:" + v, p.graphics === v ? "sel" : ""))
              .join("")) +
        (w
          ? btn(
              p.diagnostic ? "Masquer le diagnostic" : "Diagnostic",
              "togglePerf",
            ) + btn("Exporter les mesures", "perfJSON")
          : "") +
        (w ? btn(p.flat ? "Village 3D" : "Accès 2D", "flat") : "") +
        btn("Accueil", "leave") +
        "</nav><details><summary>Intervention professeur • locale, sans verrou</summary><p>Débloquer l’étape actuelle, avec mention au bilan.</p><nav>" +
        cfg.active
          .filter((i) => !p.done[i])
          .map((i) => btn(i, "skip:" + i))
          .join("") +
        "</nav></details>",
    );
  },
  skip(i) {
    if (!confirm("Débloquer cette étape de " + i + " ?")) return;
    if (p.room && i !== p.room) leaveRoom(false);
    p.tuto = 0;
    p.at[i] ??= 0;
    openTask(i);
    stat.skip = true;
    advance();
  },
  music() {
    musical = !musical;
    sound(musical);
    close();
  },
  reset() {
    w?.reset();
    close();
  },
  quality(k) {
    if (!cfg.fixedQuality) p.graphics = k;
    save();
    close();
  },
  eco() {
    p.eco = !p.eco;
    close();
  },
  flat() {
    if (p.room) leaveRoom(false);
    p.flat = !p.flat;
    w?.refresh();
    canvas.hidden = p.flat;
    hud();
    close();
  },
  leave() {
    save();
    canvas.hidden = false;
    home();
  },
});
function finale() {
  if (!unlocked())
    return show(
      "Hangar fermé",
      "Il manque les cristaux de " +
        cfg.active.filter((i) => !p.done[i]).join(", ") +
        ".",
    );
  if (p.win) return summary();
  p.sequence ??= [];
  p.set ??= [];
  let h = cfg.active.map((i) => "<li>" + places[i][5] + "</li>").join("");
  const key = p.truth ? "F1" : "F0",
    r = (p.log[key] ??= {
      tries: 0,
      hints: 0,
      title: p.truth ? "Ordre des cristaux" : "Ordre des événements",
    });
  const clues = p.truth
    ? [
        "Calcule chaque valeur sur le carnet avant de classer.",
        "Compare les résultats deux par deux. Une fraction inférieure à 1 vient avant un entier positif.",
        "Le premier cristal est " + session.pack.final.order[0] + ".",
        session.pack.final.order.join(" → "),
      ]
    : [
        "Observe les horaires.",
        "Repère la cause et la conséquence.",
        story[0],
        story.join(" "),
      ];
  const assistance =
    (r.hints
      ? "<aside>" +
        (p.special ? prizes[p.special - 1] : pets[p.pet]) +
        " · " +
        clues[r.hints - 1] +
        "</aside>"
      : "") +
    (cfg.hints ? btn("Indice " + r.hints + "/" + cfg.hints, "finalHint") : "");
  if (!p.truth)
    show(
      title,
      "<ul>" +
        h +
        "</ul><aside>" +
        (extra
          ? "Enregistreur · 18 h 00 · " + story[0] + " 18 h 05 · " + story[2]
          : "Enregistreur du traîneau • 18 h, la machine démarre. Une minute après, une voix murmure « Un peu de magie en plus, pour vous ! » Puis vient l’explosion. C’était Étincelle.") +
        '</aside>Reconstitue la scène dans l’ordre.<div class="slot">' +
        p.sequence.map((i) => story[i]).join("<br>") +
        "</div><nav>" +
        [2, 0, 1]
          .filter((i) => !p.sequence.includes(i))
          .map((i) => btn(story[i], "seq:" + i))
          .join("") +
        '</nav><div class="err"></div><footer>' +
        btn("Recommencer", "seq:reset") +
        assistance +
        gateButton(key, "Vérifier", "truth") +
        "</footer>",
    );
  else
    show(
      "Rallume l’étoile",
      (extra
        ? "<p>Les ateliers sont prêts à reprendre la tournée.</p>"
        : "<p>La magie d’Étincelle et la machine ont agi ensemble. « Tu voulais nous aider ? Viens donc piloter les lumières ! »</p>") +
        '<p>Place les cristaux dans l’ordre croissant des résultats.</p><div class="slot">' +
        gems(p.set) +
        "</div><nav>" +
        session.pack.final.crystals
          .filter(([i]) => !p.set.includes(i))
          .map(([i, q]) => btn("◆ " + i + " · " + q, "set:" + i))
          .join("") +
        '</nav><div class="err"></div><footer>' +
        btn("Retirer les cristaux", "set:reset") +
        assistance +
        gateButton(key, "Décoller !", "win") +
        "</footer>",
    );
}
function gateButton(key, caption, action) {
  return (
    '<button class="primary delayAction" data-caption="' +
    caption +
    '" data-a="' +
    action +
    '" data-stat="' +
    key +
    '">' +
    caption +
    "</button>"
  );
}
function failed(r, message) {
  $(".err").textContent = message;
  if (r.tries % 3 === 0) r.until = Date.now() + 1000 * cfg.delay;
  cool();
  save();
}
let endTimer;
Object.assign(actions, {
  finalHint() {
    let r = p.log[p.truth ? "F1" : "F0"];
    r.hints = Math.min(cfg.hints, r.hints + 1);
    finale();
    save();
  },
  seq(x) {
    if (x == "reset") p.sequence = [];
    else p.sequence.push(+x);
    finale();
  },
  truth() {
    let r = p.log.F0;
    if (Date.now() < r.until) return;
    r.tries++;
    if (p.sequence.join() === "0,1,2") {
      p.truth = true;
      p.log.F0.passed = true;
      save();
      finale();
    } else failed(r, "Relis les horaires de l’enregistreur.");
  },
  set(i) {
    if (i == "reset") p.set = [];
    else p.set.push(i);
    finale();
  },
  win() {
    let r = p.log.F1;
    if (Date.now() < r.until) return;
    r.tries++;
    if (p.set.join() != session.pack.final.order.join()) {
      failed(r, "Vérifie les valeurs et le nombre de cristaux.");
      return;
    }
    p.log.F1.passed = true;
    p.win = true;
    if (p.room) leaveRoom(false);
    w?.dress();
    chime([523, 659, 784, 1047, 988, 1047]);
    actions.cinema();
  },
  cinema() {
    if (p.room) leaveRoom(false);
    p.x = 0;
    p.z = 5;
    p.tuto = 0;
    w?.reset();
    p.flight = performance.now();
    close();
    tags.innerHTML = "";
    main.innerHTML =
      '<section class="cut"><div class="spark">✦ Joyeux Noël, ' +
      esc(p.name) +
      " ! ✦</div><p id=caption>La tournée de Noël peut commencer !</p>" +
      btn("Passer au bilan", "end") +
      "</section>";
    if (
      p.flat ||
      p.eco ||
      cfg.reduced ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      endTimer = setTimeout(actions.end, 3300);
  },
  end() {
    clearTimeout(endTimer);
    delete p.flight;
    hud();
    summary();
  },
});
function feature(i) {
  if (p.room) leaveRoom();
  const [name, x, z, story] = features[i];
  p.x = x;
  p.z = z + 1;
  w?.reset();
  save();
  if (discoveries[i])
    return show(
      name,
      (i === "X3" && !p.extra.X3
        ? "Un coffre à lampes protège le carnet de Pistache."
        : story) +
        "<footer>" +
        btn(
          p.extra[i] ? "Rejouer" : "Ouvrir le coffre",
          "challenge:" + i,
          "primary",
        ) +
        (i === "X2" ? btn("Raccourci vers la place", "visit:T") : "") +
        "</footer>",
    );
  if (i === "R1")
    return show(
      name,
      "La glace est glissante. Invente ta danse ou reproduis une chorégraphie." +
        "<footer>" +
        btn("Patiner", "close", "primary") +
        btn("Reflet", "challenge:IceA") +
        btn("Demi-tour", "challenge:IceB") +
        "</footer>",
    );
  if (i === "R3" && !Object.keys(p.done).length)
    return show(name, "Restaure un atelier pour remettre la roue en marche.");
  if (p.flat)
    return show(
      name,
      "Le trajet animé se fait dans le village 3D. Choisis un arrêt sur le plan." +
        btn("Plan", "map"),
    );
  show(
    name,
    (i === "R3"
      ? "Regarde les toits du village depuis une nacelle."
      : "Le petit train fait le tour du village. Tu peux descendre à la gare à tout moment.") +
      "<footer>" +
      btn("Monter", "ride:" + i, "primary") +
      "</footer>",
  );
}
Object.assign(actions, {
  secrets() {
    show(
      "Le carnet des explorateurs",
      "Cherche près des cristaux au nord-ouest, de l’arche au sud, des fioles à l’est et du bonhomme de neige au sud-ouest. Ton compagnon signalera chaque découverte.<nav>" +
        Object.keys(discoveries)
          .map((i, j) =>
            p.flat || p.secrets.includes(i)
              ? btn(label(i), "discover:" + i)
              : "",
          )
          .join("") +
        "</nav>",
    );
  },
  discover(i) {
    if (!p.secrets.includes(i)) p.secrets.push(i);
    hud();
    feature(i);
  },
  wear(i) {
    p.accessory = p.accessory === discoveries[i][4] ? null : discoveries[i][4];
    w?.dress();
    save();
    actions.bag();
  },
  challenge(i) {
    id = i;
    e = optional[i];
    stat = p.log[i] ??= { tries: 0, hints: 0, fail: 0 };
    d = p.draft[i] ??= { values: [], pts: [], edges: [] };
    if (p.extra[i]) {
      d = p.draft[i] = { values: [], pts: [], edges: [] };
    }
    draw();
  },
  ride(i) {
    if (stops.includes(i)) {
      p.stop = p.origin = i;
      p.ride = "R2";
    } else p.ride = i;
    close();
    tags.innerHTML = "";
    main.innerHTML =
      '<div class="bottom"><span id="stopName" class="badge"></span>' +
      btn(
        p.ride === "R2" ? "Descendre à la gare proche" : "Quitter la nacelle",
        "dismount",
        "primary",
      ) +
      "</div>";
  },
  dismount() {
    if (p.ride === "R2") {
      let [x, z] = pos(p.stop);
      p.x = x;
      p.z = z;
    }
    delete p.ride;
    w?.reset();
    hud();
    save();
  },
  dance() {
    p.gesture = performance.now();
    chime([587, 784, 988]);
    close();
  },
});
let bonusList = [
  ["Périmètre du carré de côté 7 cm", 28],
  ["Combien de nombres parmi 2, 3, 5, 9 et 10 divisent 90 ?", 5],
  ["Écris trois huitièmes en fraction", "3/8"],
  ["Écriture décimale de 3/4", 0.75],
  ["Plus grande fraction entre 2/3 et 5/6", "5/6"],
  ["1/2 + 1/5", "7/10"],
  ["5/6 − 1/6", "2/3"],
  ["Un quart de 36", 9],
  ["1 % de 500", 5],
  ["10 % de 130", 13],
  ["50 % de 42", 21],
  ["25 × 16", 400],
  ...Array.from({ length: 13 }, (_, i) => [i + "²", i * i]),
];
import { equal } from "./math.js";
Object.assign(actions, {
  bonus() {
    let t = bonusList[p.shortIndex || 0];
    if (!t)
      return show(
        "Tous les coffres sont ouverts !",
        "Tu as gagné une collection de flocons.",
      );
    show(
      "Coffre " + ((p.shortIndex || 0) + 1),
      "Essaie sans calculatrice.<p>" +
        t[0] +
        (t[0].endsWith("²") && +t[0].slice(0, -1)
          ? '<div class="squares" style="--n:' + t[0].slice(0, -1) + '"></div>'
          : "") +
        '</p><input id="short">' +
        gateButton("Bonus" + (p.shortIndex || 0), "Ouvrir", "short") +
        '<div class="err"></div>',
    );
  },
  short() {
    let t = bonusList[p.shortIndex || 0];
    let val = $("#short").value.trim();
    let r = (p.log["Bonus" + (p.shortIndex || 0)] ??= {
      tries: 0,
      hints: 0,
      title: t[0],
    });
    if (Date.now() < r.until) return;
    r.tries++;
    if (
      equal(val, t[1]) &&
      (!t[0].includes("décimale") || !val.includes("/")) &&
      (!t[0].includes("en fraction") || val.includes("/"))
    ) {
      r.passed = true;
      p.shortIndex = (p.shortIndex || 0) + 1;
      p.bonus.push(t[0]);
      p.items.push("❄ " + p.bonus.length);
      save();
      actions.bonus();
    } else failed(r, "Essaie encore.");
  },
});
function rolePanel() {
  return (
    "<aside>" +
    roles() +
    "<br><small>Le pilote se déplace, l’enquêteur repère les indices, le coordinateur vérifie les calculs et le rapporteur explique. Chacun remplit son carnet.</small></aside>"
  );
}
function roles() {
  let a = [
    [],
    ["Pilote, enquêteur, coordinateur et rapporteur"],
    ["Pilote et enquêteur", "Coordinateur et rapporteur"],
    ["Pilote", "Enquêteur", "Coordinateur et rapporteur"],
    ["Pilote", "Enquêteur", "Coordinateur", "Rapporteur"],
  ][p.teamSize];
  let offset = cfg.rotate ? Object.keys(p.done).length : 0;
  return a
    .map((v, j) => "Élève " + (j + 1) + " · " + a[(j + offset) % a.length])
    .join(" / ");
}
function rotationNote() {
  return cfg.rotate && p.teamSize > 1
    ? "<p>On échange les rôles ! " + roles() + "</p>"
    : "";
}
function enabled(i) {
  return (
    cfg.mini && cfg.miniRooms.includes(i) && (i === "F" ? p.win : p.done[i])
  );
}
function quests(i, j) {
  return !enabled(i)
    ? []
    : Object.values(smallJobs).filter(
        (t) => t.building === i && (j == null || t.worker === j),
      );
}
function questList() {
  let list = [...cfg.active, "F"].flatMap((i) => quests(i));
  return list.length
    ? "<h3>Défis des lutins</h3><nav>" +
        list
          .map((e) =>
            btn(
              (p.quests[e.id] === "done" ? "✓ " : "☆ ") +
                e.building +
                " · " +
                e.title,
              "offer:" + e.id,
            ),
          )
          .join("") +
        "</nav>"
    : "";
}
function enterRoom(i) {
  if (p.room !== i) {
    p.room = i;
    p.x = 0;
    p.z = 4.75;
    p.tuto = 0;
    if (cfg.active.includes(i)) p.at[i] ??= 0;
    w.reset();
    w.switchScene(i);
  }
  close();
  hud();
  save();
}
function leaveRoom(redraw = true) {
  let i = p.room;
  if (!i) return;
  let [x, z] = pos(i);
  p.x = x;
  p.z = z + 0.9;
  p.room = "";
  w?.unload();
  w?.reset();
  p.needed = null;
  if (redraw) {
    close();
    hud();
    save();
  }
}
function roomHUD() {
  let i = p.room,
    t = trades[i],
    task = bank[i]?.[p.at[i]],
    restored = i === "F" ? p.win : p.done[i] || !cfg.active.includes(i);
  p.needed = task?.doc && !p.docs[task.doc[0]] ? task.doc[0] : null;
  const goal = venues[i]
    ? t.machine
    : restored
      ? quests(i).some((e) => !["declined", "done"].includes(p.quests[e.id]))
        ? "Parle aux lutins étoilés"
        : "Production en cours"
      : p.needed
        ? "Retrouve « " + p.needed + " » dans les rangements."
        : task?.title || "Remonte le fil des événements";
  tags.innerHTML = points(p)
    .map(([k, x, z, name]) => {
      const job =
        k.startsWith("staff") &&
        quests(i, +k.slice(-1)).some(
          (e) => !["done", "declined"].includes(p.quests[e.id]),
        );
      return (
        '<button hidden class="pin ' +
        (job ? "available" : k === "work" ? "machine" : "") +
        '" id="tag' +
        k +
        '" data-a="station:' +
        k +
        '">' +
        (job ? "★ " : "") +
        name +
        "</button>"
      );
    })
    .join("");
  main.querySelector(".map")?.remove();
  main
    .querySelector(".bar")
    .insertAdjacentHTML(
      "beforeend",
      "<nav>" +
        btn("Postes", "stations", "glass") +
        btn("Sortir ↗", "exitRoom", "glass") +
        "</nav>",
    );
  main.insertAdjacentHTML(
    "beforeend",
    '<button class="objective" data-a="station:work"><b>' +
      places[i][0] +
      " · " +
      (restored ? "✓" : (p.at[i] || 0) + " / " + (p.sizes[i] || 2)) +
      "</b><br>" +
      goal +
      "</button>",
  );
}
Object.assign(actions, {
  exitRoom() {
    leaveRoom();
  },
  stations() {
    const t = trades[p.room];
    show(
      places[p.room][0],
      "<nav>" +
        points(p)
          .map(([key, , , name]) => btn(name, "station:" + key))
          .join("") +
        "</nav><h3>Postes de travail</h3><nav>" +
        t.jobs.map((name, j) => btn(name, "toolInfo:" + j)).join("") +
        "</nav>",
    );
  },
  toolInfo(n) {
    if (p.room === "A") return actions.arc(n);
    if (venues[p.room]) return actions.venue(p.room);
    const i = p.room,
      t = trades[i],
      j = +n;
    const active = stage(p, i) > j / 4;
    show(
      t.jobs[j],
      "<p>" +
        (active ? "Ce poste fonctionne." : t.worry) +
        "</p><p>" +
        (i === "G3" && !cfg.active.includes(i)
          ? "Les rennes se reposent."
          : rooms[i]?.[1] || "Le traîneau attend ses cristaux.") +
        "</p><nav>" +
        (j < cfg.workers
          ? btn("Parler à " + t.names[j], "station:staff" + j)
          : "") +
        btn(t.machine, "station:work", "primary") +
        "</nav>",
      places[i][0],
    );
  },
  station(key) {
    const i = p.room,
      t = trades[i],
      task = bank[i]?.[p.at[i]],
      f = stage(p, i);
    if (key === "exit") return leaveRoom();
    if (venues[i] && (key === "work" || key === "chief"))
      return actions.venue(i);
    if (i === "A" && key.startsWith("staff")) return actions.arc(key.at(-1));
    if (key.startsWith("find")) {
      const j = +key.slice(-1);
      if (dlg.open) close();
      if (!task?.doc || p.docs[task.doc[0]]) return toast("Rien de nouveau.");
      if (j !== (p.at[i] + cfg.seed.length) % 3)
        return toast(
          ["Un gant tout seul…", "Quelques miettes…", "Un vieux catalogue…"][j],
        );
      p.docs[task.doc[0]] = task.doc[1];
      hud();
      save();
      chime();
      return show(
        task.doc[0],
        "<p>" +
          task.doc[1] +
          "</p><footer>" +
          btn("Revenir dans la pièce", "close", "primary") +
          btn(t.machine, "station:work") +
          "</footer>",
      );
    }
    if (key === "work") {
      if (i === "F") return finale();
      if (!task || f === 1) return actions.station("chief");
      if (p.needed)
        return show(
          t.machine,
          "Il faut d’abord retrouver « " +
            p.needed +
            " ». Fouille les rangements indiqués.<footer>" +
            btn("Explorer", "close", "primary") +
            btn("Postes", "stations") +
            "</footer>",
        );
      if (task.combine && !p.items.includes("Générateur assemblé"))
        return show(
          "Générateur",
          "<p>Monte l’engrenage et utilise la clé du coffre.</p>" +
            btn("Combiner la clé et l’engrenage", "combine"),
        );
      return openTask(i);
    }
    let j = key === "chief" ? null : +key.slice(-1),
      person = j == null ? places[i][1] : t.names[j],
      job = j == null ? "" : t.jobs[j] + " · ";
    let msg =
      f >= 1
        ? t.ready
        : f > 0
          ? "Les réparations avancent ! " +
            (p.needed
              ? "Recherche le document manquant."
              : "On s’occupe de la suite ?")
          : t.worry;
    if (i === "G3" && !cfg.active.includes(i))
      msg =
        "Les rennes se reposent. Tout est prêt, tu peux poursuivre ton enquête.";
    else if (f > 0 && f < 1 && j != null)
      msg =
        f > j / 4
          ? "Mon poste fonctionne à nouveau !"
          : "Encore un peu de patience, mon poste attend la suite des réparations.";
    let options = quests(i, j)
      .map((e) =>
        btn(
          (p.quests[e.id] === "done" ? "✓ " : "★ ") + e.title,
          "offer:" + e.id,
        ),
      )
      .join("");
    show(
      person,
      '<div class="speech">' +
        portrait({
          skin: "#f6c092",
          hair: "#624133",
          color: t.trim,
          hat: true,
        }) +
        "<p>" +
        job +
        msg +
        "</p></div><nav>" +
        options +
        (f < 1
          ? btn(t.machine, "station:work", "primary")
          : btn("Observer", "close", "primary")) +
        "</nav>",
      places[i][0],
    );
  },
  offer(k) {
    const q = smallJobs[k];
    if (!q || !enabled(q.building)) return;
    show(
      q.title,
      "<p>" +
        q.q +
        "</p>" +
        (p.quests[k] === "done"
          ? "<aside>✓ " + solution(q) + "</aside>"
          : "<nav>" +
            btn("Accepter", "accept:" + k, "primary") +
            btn("Plus tard", "defer:" + k) +
            btn("Refuser", "decline:" + k) +
            "</nav>"),
      "Défi bonus · " +
        places[q.building][0] +
        " · " +
        trades[q.building].names[q.worker],
    );
  },
  defer(k) {
    p.quests[k] = "later";
    close();
  },
  decline(k) {
    p.quests[k] = "declined";
    hud();
    close();
  },
  accept(k) {
    let q = smallJobs[k];
    if (!q || !enabled(q.building)) return;
    p.quests[k] = "accepted";
    id = "mini" + k;
    e = q;
    stat = p.log[id] ??= { tries: 0, hints: 0, fail: 0, title: q.title };
    d = p.draft[id] ??= { values: [], pts: [], edges: [] };
    draw();
  },
});
Object.assign(
  actions,
  activityActions({
    state: () => p,
    show,
    btn,
    save,
    close,
    canvas,
    dress: () => w?.dress(),
    hud,
    dispose,
    toast,
  }),
);
if (["#terminale", "#premiere", "#4e"].includes(location.hash))
  location.replace(
    { "#terminale": "Tle", "#premiere": "1re", "#4e": "4e" }[location.hash] +
      ".html",
  );
else if (location.hash)
  try {
    cfg = decode(location.hash);
    if (cfg.locked && cache && code(cache.cfg) === code(cfg)) cache.cfg = cfg;
  } catch {
    toast("Code non reconnu");
  }
home();
import { demos } from "../scenarios/extensions.js";
Object.assign(actions, {
  demo(i) {
    let t = demos[i];
    p = fresh();
    p.preview = true;
    p.name = "Démonstration";
    p.flat = true;
    start();
    bank = { ...bank, N1: [t] };
    p.at.N1 = 0;
    openTask("N1");
  },
  demos() {
    show(
      "Atelier des extensions",
      "<p>Exemples techniques indépendants de la progression de 5ᵉ. Aucun programme n’est exécuté.</p>" +
        demos
          .map(
            (t, i) =>
              "<p>" + btn(t.level + " · " + t.title, "demo:" + i) + "</p>",
          )
          .join(""),
    );
  },
});
