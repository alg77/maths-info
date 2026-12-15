import { version, places } from "../scenarios/noel.js";
import { optional } from "../scenarios/bonus.js";
import { code } from "./config.js";
export function report(p, bank) {
  let rows = p.cfg.active.flatMap((id) =>
    bank[id].map((e, i) => {
      let r = p.log[id + "-" + i] || {};
      return {
        id,
        competence: e.title,
        etat: r.skip
          ? "Débloqué"
          : r.passed
            ? "Réussi"
            : r.tries
              ? "En cours"
              : "À faire",
        tentatives: r.tries || 0,
        indices: r.hints || 0,
      };
    }),
  );
  for (let [key, r] of Object.entries(p.log)) {
    if (r.title || optional[key])
      rows.push({
        id: key,
        competence: r.title || optional[key].title,
        etat: r.passed ? "Réussi" : "En cours",
        tentatives: r.tries,
        indices: r.hints,
      });
  }
  return {
    version,
    equipe: p.name,
    programmes: Object.fromEntries(
      Object.entries(p.draft)
        .filter(([k, v]) => v.code != null)
        .map(([k, v]) => [k, { code: v.code, appels: v.scene }]),
    ),
    effectif: p.teamSize,
    miniQuetes: p.quests,
    portee:
      "Progression collective. Pour les acquis individuels, consulter les carnets.",
    code: code(p.cfg),
    config: p.cfg,
    secondes: p.time,
    terminees: p.cfg.active.filter((i) => p.done[i]),
    inachevees: p.cfg.active.filter((i) => !p.done[i]),
    finale: !!p.win,
    bonus: p.bonus,
    rows,
  };
}
export function table(results, esc, detail = false) {
  return (
    "<table><tr><th>" +
    (detail ? "Défi" : "Équipe") +
    "</th><th>" +
    (detail ? "État" : "Missions") +
    "</th><th>Valid.</th><th>Aides¹</th></tr>" +
    results
      .map((r) =>
        detail
          ? r.rows
              .map(
                (l) =>
                  "<tr><td>" +
                  esc(l.id + " · " + l.competence) +
                  "</td><td>" +
                  esc(l.etat) +
                  "</td><td>" +
                  Number(l.tentatives) +
                  "</td><td>" +
                  Number(l.indices) +
                  "</td></tr>",
              )
              .join("")
          : "<tr><td>" +
            esc(r.equipe) +
            "<br>" +
            esc(r.code) +
            "</td><td>" +
            esc(r.terminees.join(", ")) +
            "</td><td>" +
            r.rows.reduce((s, l) => s + Number(l.tentatives), 0) +
            "</td><td>" +
            r.rows.filter((l) => l.indices).length +
            " défis</td></tr>",
      )
      .join("") +
    "</table><small>¹ Niveau d’indice atteint ou nombre de défis aidés. Une réussite accompagnée ne prouve pas une maîtrise autonome. Le carnet reste à vérifier par la professeure.</small>"
  );
}
export function csv(results) {
  let cell = (x) =>
    '"' +
    (/^[=+@\-\s]/.test(String(x)) ? "'" : "") +
    String(x).replaceAll('"', '""') +
    '"';
  return (
    "\uFEFF" +
    [
      [
        "Équipe",
        "Parcours",
        "Graine",
        "Secondes",
        "Finale",
        "Mission",
        "Compétence",
        "État",
        "Validations",
        "Indices",
      ],
      ...results.flatMap((r) =>
        r.rows.map((l) => [
          r.equipe,
          r.code,
          r.config.seed,
          r.secondes,
          r.finale,
          l.id,
          l.competence,
          l.etat,
          l.tentatives,
          l.indices,
        ]),
      ),
    ]
      .map((row) => row.map(cell).join(";"))
      .join("\r\n")
  );
}
