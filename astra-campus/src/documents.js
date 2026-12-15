import { level, extra, nsi, labels } from "../scenarios/level.js";
import { notebook } from "./notebook.js";
import { generate, places, version } from "../scenarios/noel.js";
import { solution } from "./validate.js";
import { grid } from "./geometry.js";
import { project } from "./solids.js";
import { code } from "./config.js";

export function fullBooklet(cfg, teacher, esc) {
  if (extra) return booklet(cfg, teacher, esc);
  const bank = generate(cfg);
  const classic =
    cfg.profile === "Standard" &&
    cfg.active.join() === "N1,G1,N2,G2,N3,D1" &&
    cfg.difficulty !== "Défi" &&
    !Object.keys(cfg.counts).length &&
    cfg.circuits <= 2 &&
    cfg.recipes <= 1;
  const tag = code(cfg);
  function banner(j) {
    return (
      `<header class="folio"><b>Sakura Escape &nbsp; / &nbsp; 5ᵉ &nbsp; · &nbsp; ${teacher ? "CORRIGÉ" : "CARNET DE MISSION"}</b><span>${cfg.profile} &nbsp; · &nbsp; ${esc(cfg.seed)} &nbsp; · &nbsp; ${tag}</span></header>` +
      (!j
        ? `<h2>Mission Noël <span>Le mystère de l’étoile brisée</span></h2>
   ${teacher ? "<p>Accepter les raisonnements équivalents quand la forme reste libre. Vérifier les traces écrites en classe.</p>" : "<p>Équipe ____________________________________________ &nbsp; Classe ______________</p><p>Coche tes réussites. Garde une trace des calculs et des constructions. Changez de rôle après chaque cristal.</p>"}`
        : "")
    );
  }
  function card(t, n) {
    let pic = t.v
      ? grid(t, {}, teacher && t.type === "grid")
      : t.shape
        ? project(t.shape, 1, 0.47, 0.68)
        : t.net && teacher
          ? project(t.net, 0, 0, 0)
          : "";
    let cls =
      t.shape || t.net
        ? "model"
        : t.ghost
          ? "recognition"
          : t.v
            ? "drawing"
            : t.id.startsWith("N1")
              ? "machine"
              : t.id.startsWith("N2")
                ? "literal"
                : "";
    let info = t.doc
      ? (teacher
          ? t.doc.join(" · ")
          : "Retrouve « " + t.doc[0] + " » dans le jeu.") + " "
      : "";
    let words =
      t.type === "steps"
        ? "Écris chaque étape sur une nouvelle ligne."
        : t.labels && !t.v
          ? t.labels.join("   /   ")
          : t.tiles &&
              !t.ghost &&
              !t.simple &&
              !t.doc &&
              t.title !== "Générateur"
            ? "Au choix · " + t.tiles.join("   |   ")
            : "";
    if (t.title === "File de commandes")
      words = "À classer · " + t.tiles.join("  |  ");
    if (t.title === "Tablettes jumelles")
      words = "Tablettes · " + t.tiles.join("  |  ");
    if (t.title === "Générateur") words = "Décompose le second facteur.";
    let correction = teacher
      ? '<p class="sol">' + (t.why ? "" : t.hint + " ") + solution(t) + "</p>"
      : "";
    let spaces = teacher
      ? ""
      : '<div class="ruled"><i></i>' +
        (t.frac ||
        t.type === "steps" ||
        t.title === "Générateur" ||
        t.algebra ||
        (t.v && !t.ghost)
          ? "<i></i>"
          : "") +
        "</div>";
    if (t.id.startsWith("D1")) {
      words =
        "<table><tr><th>Biscuits</th><th>Farine (g)</th><th>Beurre (g)</th><th>Sucre (g)</th></tr><tr><td>12</td>" +
        [180, 60, 40]
          .map((v) => "<td>" + (teacher ? v : "") + "</td>")
          .join("") +
        "</tr><tr><td>" +
        t.q.match(/\d+/)[0] +
        "</td>" +
        t.answer.map((v) => "<td>" + (teacher ? v : "") + "</td>").join("") +
        "</tr></table>";
    }
    return `<section class="taskpaper ${cls}">${pic}<b><em></em>${n + 1} · ${t.title}</b> &nbsp;${info}${t.q}${words ? '<div class="info">' + words + "</div>" : ""}${correction}${spaces}</section>`;
  }
  const heading = (i) =>
    `<h3><span>${i}</span> ${places[i][0]} &nbsp; · &nbsp; ${places[i][6]}</h3>` +
    (i === "N1"
      ? "<small>Travaille sans calculatrice.</small>"
      : i === "G2"
        ? "<small>Les schémas ne sont pas à l’échelle. Repère les deux bases sur chaque dessin.</small>"
        : i === "G1"
          ? "<small>Repère le centre O ou l’axe en pointillés. Place les points dans l’ordre indiqué.</small>"
          : "");
  let h =
    '<div class="book ' +
    (classic ? "classic " : cfg.profile === "Express" ? "quick " : "") +
    (teacher ? "solutions" : "student") +
    '">' +
    banner(0);
  for (let i of cfg.active) {
    if (classic && ["G1", "N2", "N3"].includes(i))
      h += '<div class="newpage">' + banner(1) + "</div>";
    const cards = bank[i].map(card);
    if (classic && i === "G1")
      cards.splice(
        0,
        2,
        '<div class="twins">' + cards.slice(0, 2).join("") + "</div>",
      );
    h +=
      '<div class="chapter ' +
      i +
      '">' +
      heading(i) +
      cards.join("") +
      "</div>";
  }
  h +=
    '<section class="taskpaper finalpaper"><h3>Hangar &nbsp; · &nbsp; La dernière étincelle</h3><p>Classe les cristaux par valeur croissante.</p>' +
    crystals(cfg, teacher)
      .map(
        ([id, q, value]) =>
          "<b>" +
          id +
          "</b> " +
          q +
          (teacher ? " → " + (id === "N3" ? "7/12" : value) : ""),
      )
      .join(" &nbsp; / &nbsp; ") +
    (teacher
      ? '<p class="sol">' +
        crystals(cfg, true)
          .map((x) => x[0])
          .join(" &lt; ") +
        "<br>Pistache active la machine. Étincelle ajoute de la magie pour aider. La surcharge brise l’étoile.</p>"
      : '<div class="ruled">Ordre et justification<i></i><i></i></div><p>Ce que j’ai réussi ___________________________________________________________</p><p>Ce que je voudrais revoir ____________________________________________________</p>') +
    "</section></div>";
  return h;
}
export function crystals(cfg, sorted = false) {
  let values = {
    N1: ["24 − 3 × 5", 9],
    G1: ["Sommets d’un triangle après un demi-tour", 3],
    N2: ["3x + 2 pour x = 4", 14],
    G2: ["Faces du prisme triangulaire", 5],
    N3: ["1/3 + 1/4", 7 / 12],
    G3: ["Périmètre du triangle de côtés 3, 4 et 5 cm", 12],
    D1: ["Sucre pour 6 biscuits (g), avec 40 g pour 12", 20],
  };
  if (extra) values = extra.gems;
  let list = cfg.active.map((id) => [id, ...values[id]]);
  return sorted ? list.sort((a, b) => a[2] - b[2]) : list;
}
import { fox } from "../scenarios/fox.js";
import { selected } from "../scenarios/errands.js";
import { trades } from "../scenarios/trades.js";
export function booklet(cfg, key, esc) {
  if (extra)
    return notebook(
      cfg,
      key,
      esc,
      crystals(cfg),
      crystals(cfg, true),
      code(cfg),
    );
  const b = generate(cfg),
    selectedJobs = selected(cfg),
    on = (i) => cfg.active.includes(i),
    guided = cfg.writing === "Guidée";
  const answer = (s, n = 28) =>
    key
      ? "<strong>" + String(s).replace(/(\d)\.(\d)/g, "$1,$2") + "</strong>"
      : '<span class="blank" style="width:' + n + 'mm"></span>';
  const line = (q, a, n = 45) =>
    '<div class="trace">' + q + " " + answer(a, n) + "</div>";
  const format = (t) =>
    String(t).replace(
      /(\d+)\/(\d+)/g,
      '<span class="frac"><span>$1</span><span>$2</span></span>',
    );
  const advice = (s) => (guided ? '<div class="tip">' + s + "</div>" : "");
  const table = (headers, rows) =>
    "<table><thead><tr>" +
    headers.map((t) => "<th>" + t + "</th>").join("") +
    "</tr></thead><tbody>" +
    rows
      .map(
        (r) => "<tr>" + r.map((t) => "<td>" + t + "</td>").join("") + "</tr>",
      )
      .join("") +
    "</tbody></table>";
  const head = (i, s) =>
    '<div class="ribbon"><b>' +
    i +
    "</b>" +
    places[i][0] +
    "<span>" +
    s +
    "</span></div>";
  const gridPic = (e) =>
    grid(e, {}, key && e.type === "grid")
      .replaceAll('stroke="#b83b32"', 'stroke="#97334b"')
      .replaceAll("#b8cddd", cfg.mono ? "#979797" : "#96b8c7")
      .replaceAll('stroke="#c24642"', 'stroke="#af2852"');
  let a = "",
    l = "",
    d = "",
    z = "";
  if (on("N1")) {
    let steps = b.N1.filter((t) => t.type === "steps").at(-1),
      man = b.N1.find((t) => t.doc),
      gen = b.N1.find((t) => t.title === "Générateur");
    a +=
      head("N1", "Priorités et distributivité") +
      advice(
        "Entoure d’abord l’opération prioritaire. Pour le générateur, décompose le deuxième facteur.",
      );
    a += line(
      steps.q + " = ",
      solution(steps).split(" = ").slice(1).join(" = "),
      102,
    );
    if (man) a += line(man.doc[1] + " Écris le calcul.", solution(man), 63);
    if (gen)
      a += line(
        "Développe puis calcule &nbsp; " + gen.q.split(" •")[0] + " = ",
        solution(gen),
        95,
      );
  }
  if (on("G1")) {
    let tasks = b.G1,
      recognize = tasks.find((t) => t.ghost),
      drawings = tasks.filter((t) => t.type === "grid");
    if (drawings.length > 2) drawings = [drawings[0], drawings.at(-1)];
    a += head("G1", "Symétries");
    if (recognize)
      a +=
        '<div class="recognize">' +
        gridPic(recognize) +
        "<div>Quelle symétrie transforme ABC en A′B′C′ ?<br>" +
        ["Axiale", "Centrale"]
          .map((v) => (key && v === recognize.answer[0] ? "☒ " : "☐ ") + v)
          .join(" &nbsp; &nbsp; ") +
        "</div></div>";
    if (drawings.length)
      a +=
        advice(
          "Repère les distances à l’axe ou vérifie que O est le milieu de chaque segment reliant un point à son image.",
        ) +
        '<div class="pair">' +
        drawings
          .map(
            (t) =>
              "<div><b>" +
              t.title +
              "</b><br>" +
              t.q.replace("droite rouge", "droite en pointillés") +
              "</div>",
          )
          .join("") +
        '</div><div class="pair">' +
        drawings.map((t) => "<div>" + gridPic(t) + "</div>").join("") +
        "</div>";
  }
  if (on("N2")) {
    let gar = b.N2.find((t) => t.algebra),
      simple = b.N2.filter((t) => t.simple).slice(0, 2),
      tests = b.N2.filter((t) => t.balance);
    l += head("N2", "Calcul littéral");
    if (gar)
      l +=
        '<div class="trace">' +
        gar.q +
        "</div>" +
        line(
          "Total en fonction de x " +
            answer(gar.answer[0], 31) +
            " &nbsp; " +
            gar.labels[1] +
            " &nbsp;",
          gar.why,
          50,
        );
    for (let t of simple)
      l += line(
        "Simplifie sans développer &nbsp; " + t.q.split("• ")[1] + " = ",
        t.answer.join(""),
        56,
      );
    if (tests.length)
      l +=
        '<div class="trace">Teste l’égalité &nbsp; <b>4x + 2 = 2x + 12</b>.</div>' +
        table(
          ["x", "4x + 2", "2x + 12", "Vraie ou fausse ?"],
          tests.map((t) => [
            t.q.split(" = ").at(-1).replace(".", ""),
            ...t.answer.map((x) => (key ? x : "")),
          ]),
        );
    l += advice(
      "Remplace chaque x par la même valeur dans les deux membres. Compare ensuite tes résultats.",
    );
  }
  if (on("G2")) {
    const t = b.G2.find((t) => t.shape),
      net = b.G2.find((t) => t.net);
    l += head("G2", "Solides et patrons");
    if (t)
      l +=
        '<div class="mock">' +
        project(t.shape, 1, 0.47, 0.68) +
        "<div>" +
        line("Nom du solide", t.answer[0], 62) +
        table(
          t.labels
            .slice(1)
            .map((l) =>
              l.replace("Côtés de chaque base colorée", "Côtés d’une base"),
            ),
          [t.answer.slice(1).map((x) => (key ? x : ""))],
        ) +
        "</div></div>";
    if (net)
      l +=
        '<div class="trace"><b>' +
        net.title +
        "</b> &nbsp; " +
        net.q.split(". Choisis")[0] +
        ".</div>" +
        line("Pièces du patron", net.answer.join(" · "), 107) +
        (net.net === "cyl"
          ? line(
              "Longueur de la bande au dixième de cm (π ≈ 3,1416)",
              net.why,
              57,
            )
          : "");
    l += advice(
      "Sur le solide, repère les deux bases. La bande latérale du cylindre doit faire exactement le tour du disque.",
    );
  }
  if (on("N3")) {
    const twin = b.N3.find((t) => t.bars),
      sort = b.N3.find((t) => t.title === "File de commandes"),
      mix = b.N3.find((t) => t.frac);
    d += head("N3", "Fractions");
    if (twin)
      d +=
        '<div class="trace">' +
        format(twin.q) +
        " &nbsp; " +
        twin.tiles
          .map((v) => (key && v === twin.answer[0] ? "☒ " : "☐ ") + format(v))
          .join(" &nbsp; ") +
        "</div>";
    if (sort)
      d += line(
        "Range " +
          format(sort.tiles.join(" &nbsp; ")) +
          " dans l’ordre croissant.",
        format(sort.answer.join(" &lt; ")),
        79,
      );
    if (mix)
      d += line(
        "Calcule &nbsp; " + format(mix.q.split(" •")[0]) + " = ",
        format(mix.why) +
          (mix.answer[3] === "3/6" ? " = " + format("1/2") : ""),
        104,
      );
    d += advice(
      "Choisis un dénominateur commun et transforme chaque fraction avant de calculer.",
    );
  }
  if (on("D1")) {
    const t = b.D1[0];
    d +=
      head("D1", "Proportionnalité") +
      '<div class="trace">Complète la commande de Biscotte à partir de la recette du grimoire.</div>' +
      table(
        ["Biscuits", "Farine (g)", "Beurre (g)", "Sucre (g)"],
        [
          [12, 180, 60, 40],
          [t.q.match(/\d+/)[0], ...t.answer.map((x) => (key ? x : ""))],
        ],
      ) +
      line(
        "Mon calcul pour la farine",
        "180 ÷ 2 × " +
          Number(t.q.match(/\d+/)[0]) / 6 +
          " = " +
          t.answer[0] +
          " g",
        89,
      );
    d += advice(
      "Pour six biscuits, divise toutes les quantités de la recette par deux.",
    );
  }
  if (selectedJobs.length) {
    const cards = selectedJobs.map(
      (t) =>
        '<div class="challenge"><b>' +
        t.building +
        " · " +
        trades[t.building].names[t.worker] +
        " &nbsp; / &nbsp; " +
        t.title +
        "</b><div>" +
        format(t.q) +
        "</div>" +
        (t.v
          ? gridPic(t)
          : line(t.labels.join(" / "), format(t.answer.join(" · ")), 58)) +
        "</div>",
    );
    d +=
      '<div class="ribbon bonus">Défis bonus – Pour les lutins les plus rapides</div><div class="caption">Facultatif · Après la réparation, parle au lutin indiqué. Les autres défis se font dans le jeu.</div>' +
      (selectedJobs.some((t) => t.v)
        ? '<div class="bonuscols">' + cards.join("") + "</div>"
        : cards.join(""));
  }
  if (on("G3")) {
    const t = b.G3.find((t) => t.v) || b.G3[0],
      ineq = b.G3.find((t) => t.title === "Charpente");
    z +=
      head("G3", "Cristal doré · " + t.title) +
      (t.v
        ? '<div class="triwork">' + gridPic(t) + "<div>" + t.q + "</div></div>"
        : ineq
          ? ""
          : line(t.q, solution(t), 59));
    if (ineq)
      z += line(
        "Poutres de 4, 5 et 6 m. Triangle possible ? Justifie.",
        "Oui, 4 + 5 > 6.",
        63,
      );
  }
  z +=
    head(
      "F",
      on("G3")
        ? "Coche et calcule la valeur de chaque cristal"
        : "La dernière étincelle",
    ) +
    (on("G3")
      ? ""
      : '<div class="trace">Coche les cristaux récupérés et calcule leurs valeurs.</div>') +
    table(
      ["Cristal", "Calcul ou question", "Valeur"],
      crystals(cfg).map(([i, q, v]) => [
        (key ? "☒ " : "☐ ") + i,
        format(q),
        key ? format(i === "N3" ? "7/12" : v) : "",
      ]),
    );
  z += line(
    "Du plus petit au plus grand",
    crystals(cfg, true)
      .map((x) => x[0])
      .join(" &lt; "),
    96,
  );
  z +=
    '<div class="ribbon">Le mystère de l’étoile brisée</div><div class="trace">À 18 h, la machine démarre. Une minute après, on entend « Un peu de magie en plus, pour vous ! ». Numérote les événements de 1 à 3.</div><div class="trace">' +
    [
      "L’étoile se brise.",
      "Pistache active la machine.",
      "Étincelle ajoute de la magie.",
    ]
      .map((t, j) => answer([3, 1, 2][j], 6) + " " + t)
      .join(" &nbsp; ") +
    "</div>";
  z +=
    '<div class="ribbon">Mon bilan</div>' +
    line("J’ai réussi à…", "Réponse personnelle", 132) +
    line("J’aimerais revoir…", "Réponse personnelle", 119);
  let groups = [
    ["Calculs et symétries", a],
    ["Expressions et solides", l],
    [
      on("N3") || on("D1") ? "Recettes et commandes" : "Les défis des lutins",
      d,
    ],
    ["L’enquête finale", z],
  ].filter((x) => x[1]);
  return (
    '<div class="journal ' +
    (cfg.mono ? "mono " : "") +
    (cfg.theme === "Glacier" ? "blue " : "") +
    (key ? "correction" : "") +
    '">' +
    groups
      .map(
        ([name, body], j) =>
          '<div class="sheet ' +
          (body === z && on("G3")
            ? "extended"
            : (body === l && j && !guided) || (body === z && j)
              ? "airy"
              : !j && body === d
                ? "extended"
                : "") +
          '"><div class="mast">' +
          fox +
          '<div><div class="caption">SAKURAMATHS &nbsp; ✦ &nbsp; 5ᵉ &nbsp; / &nbsp; MISSION NOËL &nbsp; / &nbsp; ' +
          (key ? "CORRIGÉ" : "CARNET INDIVIDUEL") +
          '</div><div class="chapterTitle">' +
          name +
          '</div></div><div class="pageNum">' +
          (j + 1) +
          " / " +
          groups.length +
          '</div></div><div class="material">' +
          (j
            ? ""
            : key
              ? '<div class="trace">Accepter les écritures équivalentes lorsque la forme est libre.</div>'
              : '<div class="trace">Nom et prénom ' +
                answer("", 58) +
                " &nbsp; Classe " +
                answer("", 16) +
                " &nbsp; Équipe " +
                answer("", 28) +
                '</div><div class="caption">Réfléchissez ensemble. Chacun complète son carnet. Les défis bonus sont facultatifs.</div>') +
          body +
          '</div><div class="base"><span>❄ &nbsp; Sakura Escape &nbsp; · &nbsp; ' +
          cfg.profile +
          " &nbsp; / &nbsp; " +
          cfg.writing +
          "</span><span>Graine &nbsp; " +
          esc(cfg.seed) +
          " &nbsp; · &nbsp; " +
          code(cfg) +
          "</span></div></div>",
      )
      .join("") +
    "</div>"
  );
}
