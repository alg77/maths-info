import { equal, equivalent } from "./math.js";
import { correctGrid } from "./geometry.js";
export function validate(e, d) {
  let v = d.values,
    a = e.answer;
  switch (e.type) {
    case "temperature":
      return /^-?\d+$/.test(v[0]) && Number(v[0]) === a[0];
    case "grid":
      return correctGrid(e, d);
    case "steps":
      return d.op === e.order[d.step || 0] && equal(v[0], a[d.step || 0]);
    case "tiles": {
      if (new Set(d.sel).size !== (d.sel || []).length) return false;
      let t = (d.sel || []).map((i) => e.tiles[i]);
      let ok = JSON.stringify(t) === JSON.stringify(a);
      if (e.doc && e.result != null && a[0] !== "(")
        ok ||=
          t.join("") ===
          a.slice(0, 2).join("") + "(" + a.slice(2).join("") + ")";
      if (e.simple)
        ok =
          equivalent(t.join(""), a.join("")) &&
          (ok ||
            (a.join("") === "a²b" && t.join("") === "ba²") ||
            (a.join("") === "5(3+a)" && t.join("") === "5(a+3)"));
      if (e.bars) ok = t.length === 1 && equal(t[0], e.bars);
      return ok && (e.result == null || equal(v[0], e.result));
    }
    case "values":
      if (e.rational) return equal(v[0], a[0]);
      if (e.frac)
        return (
          /^\d+$/.test(v[0]) &&
          [1, 2, 3].every(
            (i) =>
              /^\d+\s*\/\s*\d+$/.test(v[i]?.trim()) &&
              equal(v[i], a[i]) &&
              (i === 3 || equal(v[i].split("/")[1], v[0])),
          )
        );
      return a.every((t, i) =>
        e.algebra && i === 0
          ? equivalent(v[i], t)
          : typeof t == "string"
            ? e.flex
              ? [
                  t,
                  ...(["AC", "ST"].includes(t)
                    ? [t.split("").reverse().join("")]
                    : []),
                ].includes(
                  String(v[i] || "")
                    .trim()
                    .replace(/\s/g, "")
                    [t === "oui" ? "toLowerCase" : "toUpperCase"](),
                )
              : t === v[i]
            : equal(v[i], t),
      );
    default:
      return false;
  }
}
export function solution(e) {
  if (e.lab) return e.why;
  if (e.type == "grid")
    return (
      e.answer
        .map(
          (pt, i) =>
            (e.labels?.[i] || "ABC"[i] + "′") + " (" + pt.join(" , ") + ")",
        )
        .join(" • ") +
      " depuis le coin supérieur gauche, vers la droite puis vers le bas."
    );
  if (e.net) return e.why + " Patron retenu · " + e.answer.join(" / ") + ".";
  if (e.type === "steps")
    return [...e.forms, e.answer.at(-1)].join(" = ").replaceAll(".", ",");
  if (e.title === "Générateur") return e.answer.join(" ") + " = " + e.why;
  if (e.algebra)
    return (
      "Pour x sections, " + e.answer[0] + ". Pour la commande, " + e.why + "."
    );
  if (e.balance)
    return (
      e.why.split(" et ")[0] +
      " = " +
      e.answer[0] +
      " et " +
      e.why.split(" et ")[1] +
      " = " +
      e.answer[1] +
      ". Égalité " +
      e.answer[2].toLowerCase() +
      "."
    );
  if (e.frac)
    return (
      "Avec le dénominateur " +
      e.answer[0] +
      ", " +
      e.why +
      (e.answer[3] === "3/6" ? " = 1/2." : ".")
    );
  if (e.title === "La balance de Biscotte")
    return e.why + " On obtient " + e.answer.join(" g, ") + " g.";
  if (e.title === "File de commandes")
    return e.why + " " + e.answer.join(" < ") + ".";
  if (e.bars) return e.bars + " = " + e.answer[0] + ".";
  let t =
    e.type == "steps"
      ? e.q
      : e.answer.join(e.simple ? "" : e.type == "tiles" ? "  " : " • ");
  return (
    (e.why ? e.why + " " : "") + t + (e.result != null ? " = " + e.result : "")
  );
}
