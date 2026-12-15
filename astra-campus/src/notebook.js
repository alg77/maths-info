import { extra, labels, level, nsi } from "../scenarios/level.js";
import { fox } from "../scenarios/fox.js";
import { selected } from "../scenarios/errands.js";
export function diagram(k) {
  if (!k) return "";
  const tree = k === "tree";
  let [path, letters] = {
    wings: [
      "M40 104 L120 104 96 7 Z M380 104 L300 104 324 7 Z",
      "A29,117 B118,118 C81,16 E385,117 F292,118 D337,16",
    ],
    ramp: ["M125 14 V99 H240 Z M125 89 H135 V99", "A112,15 B110,110 C245,110"],
    scale: [
      "M27 92 H95 L85 8 Z M223 109 H325 L310 8 Z",
      "A12,95 B100,95 C68,17 R207,112 S334,113 T318,17",
    ],
    tree: [
      "M200 14 L130 58 86 104 M130 58 L174 104 M200 14 L270 58 314 104",
      "A200,14 B130,58 C270,58 D86,104 E174,104 F314,104",
    ],
  }[k];
  return `<svg class="diagram" viewBox="0 0 420 125" role="img" aria-label="Schéma indicatif, non à l’échelle"><path d="${path}" fill="${tree ? "none" : "#e7f2fe"}" stroke="#304d71" stroke-width="2"/>${letters
    .split(" ")
    .map((t) => {
      let [x, y] = t.slice(1).split(",");
      return (
        '<text x="' +
        x +
        '" y="' +
        y +
        '" text-anchor="middle" ' +
        (tree ? 'dominant-baseline="central"' : "") +
        ' font-size="16" stroke="white" stroke-width="7" paint-order="stroke" fill="#222">' +
        t[0] +
        "</text>"
      );
    })
    .join("")}</svg>`;
}
function sheetGuide(e) {
  let rows = {
    arena: [
      "Objet|Départ|Après attaque|Après soin",
      "Frimas|100 PV| | ",
      "Halo|80 PV| | ",
    ],
    robot: [
      "Étape|Crus|Cuits|Emballés",
      "Sortie du four| | | ",
      "5ᵉ emballage| | | ",
    ],
    sort: ["Masse|2|5|9|3", "Bac| | | | ", "Compteur| | | | "],
    stack: [
      "Pile|État du bas au sommet|Sortie",
      "Après les ajouts| | —",
      "1ᵉʳ retrait| | ",
      "2ᵉ retrait| | ",
    ],
    queue: [
      "File|État de la tête à la fin|Sortie",
      "Après les ajouts| | —",
      "1ᵉʳ retrait| | ",
      "2ᵉ retrait| | ",
    ],
    hanoi: ["Après le coup…|A|B|C", "1| | | ", "2| | | ", "3| | | "],
    "Le thermostat": [
      "Départ|Hausse|Baisse|Variation vers −11 °C",
      "−8 °C| | | ",
    ],
    "Les deux ailes": ["Sommet|A|B|C", "Homologue| | | "],
    "Les fanions": [
      "Petit triangle|AB = 4|BC = 5|AC = 6",
      "Grand triangle|RS = 6| | ",
    ],
  }[e.lab || e.title];
  if (!rows) return "";
  return (
    '<table class="traceTable">' +
    rows
      .map(
        (r, j) =>
          "<tr>" +
          r
            .split("|")
            .map((t) => "<td>" + t + "</td>")
            .join("") +
          "</tr>",
      )
      .join("") +
    "</table>"
  );
}
export function notebook(cfg, key, esc, gems, order, ref) {
  const all = cfg.active.flatMap((id) => extra.bank[id].map((e) => [id, e]));
  let jobs = selected(cfg);
  const blocks = all.map(
    ([id, e]) =>
      `<section class="exercise"><h3>${id} &nbsp;·&nbsp; ${e.title}</h3>${diagram(e.diagram)}<div>${esc(e.q)}</div><b>${e.trace || e.labels.join("   •   ")}</b>${key ? (e.lab ? "<pre>" + esc(e.solution) + "</pre>" : '<div class="key">' + e.answer.join(" · ").replace(/(\d)\.(\d)/g, "$1,$2") + "</div>") + e.why : sheetGuide(e) + '<div class="lignes"></div>'}</section>`,
  );
  if (jobs.length)
    blocks.push(
      '<section class="exercise"><h3>★ Défis facultatifs des lutins</h3>' +
        jobs
          .map(
            (j) =>
              '<div class="defi">' +
              j.building +
              " · " +
              j.q +
              " " +
              (key ? "<b>" + j.answer.join(" ") + "</b>" : "________") +
              "</div>",
          )
          .join("") +
        "</section>",
    );
  blocks.push(
    `<section class="exercise"><h3>Hangar &nbsp;·&nbsp; Retrouve l’ordre des événements</h3>${key ? extra.story.join(" ") : [2, 0, 1].map((i) => "___ " + extra.story[i]).join(" ")}<h3>Classe les cristaux par valeur croissante</h3>${gems.map(([id, q, v]) => id + " &nbsp; " + esc(q) + " = " + (key ? String(v).replace(".", ",") : "____")).join(" &nbsp; • &nbsp; ")}<p>${key ? order.map((x) => x[0]).join(" &lt; ") : "Ordre &nbsp; ___________________________________________________"}</p>${key ? "Évaluer séparément la démarche individuelle et les résultats de l’équipe." : "Une chose que je peux expliquer à mon équipe &nbsp; __________________________"}</section>`,
  );
  const pages = [];
  while (blocks.length)
    pages.push(
      blocks.splice(
        0,
        pages.length === 0 ? 2 : blocks.length > 2 * (4 - pages.length) ? 3 : 2,
      ),
    );
  while (pages.length > 4) pages[3].push(...pages.pop());
  return (
    '<div class="journal cahier ' +
    (cfg.mono ? "mono" : nsi ? "sakuraInfo" : "blue") +
    '">' +
    pages
      .map(
        (a, j) =>
          `<div class="sheet"><div class="mast">${fox}<div><div class="caption">${nsi ? "SAKURAINFO" : "SAKURAMATHS"} &nbsp; / &nbsp; ${labels[level]} &nbsp; / &nbsp; ${key ? "CORRIGÉ" : "CARNET INDIVIDUEL"}</div><div class="chapterTitle">${extra.title}</div></div><div class="pageNum">${j + 1} / ${pages.length}</div></div><div class="material"><div class="ident">${key ? "Les programmes proposés sont des exemples de solutions. Les démarches équivalentes sont recevables.".replace("Les programmes proposés sont des exemples de solutions. ", nsi ? "Un exemple de solution est donné par programme. " : "") : "Nom et prénom _____________________ &nbsp; Classe ______ &nbsp; Équipe ________ &nbsp; Date __________"}</div><div class="exos ${key ? "solutions" : ""} ${a.length === 3 ? "triple" : ""}">${a.join("")}</div></div><div class="base"><span>MISSION NOËL &nbsp; · &nbsp; ${ref}</span><span>${key ? "Enseignant" : nsi ? "Prédis, exécute puis explique les écarts." : "Pense à justifier et à préciser les unités."}</span></div></div>`,
      )
      .join("") +
    "</div>"
  );
}
