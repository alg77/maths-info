import {
  defaults,
  chapters,
  version,
  groups,
  generate,
} from "../scenarios/noel.js";
export const profiles = {
  Collège: 40,
  Express: 23,
  Standard: 40,
  Complet: 55,
  Libre: 0,
};
export function config(input) {
  if (input.level && input.level !== defaults.level)
    throw Error("Ce code appartient à un autre niveau.");
  input = {
    ...defaults,
    ...input,
    counts: input.counts ?? {},
    attractions: input.attractions ?? true,
  };
  let c = {};
  for (let k in defaults) c[k] = input[k];
  let unique = (a, test) =>
    Array.isArray(a) &&
    a.length <= 10 &&
    a.every(test) &&
    new Set(a).size === a.length;
  if (
    !["Après les missions", "Libre", "Fermée"].includes(c.recreation) ||
    typeof c.locked !== "boolean" ||
    typeof c.reduced !== "boolean" ||
    !["Scolaire", "Standard", "Élevé", "Automatique"].includes(c.graphics) ||
    !["Réduite", "Normale", "Dense"].includes(c.density) ||
    ![2, 3, 4].includes(c.workers) ||
    ![0, 1, 2, 3, 4].includes(c.teamSize) ||
    ![c.rotate, c.fixedQuality, c.diagnostic, c.mini, c.mono].every(
      (v) => typeof v === "boolean",
    ) ||
    !unique(c.miniRooms, (v) => chapters.includes(v) || v === "F") ||
    !unique(
      c.printBonus,
      (v) => typeof v === "string" && /^(N[123]|G[123]|D1|F)-[0-3]$/.test(v),
    ) ||
    c.printBonus.length > 3 ||
    !["Essentielle", "Guidée"].includes(c.writing) ||
    !["SakuraMaths", "Glacier"].includes(c.theme) ||
    !["Progressive", "Guidée", "Défi"].includes(c.difficulty) ||
    !Number.isInteger(c.circuits) ||
    c.circuits < 0 ||
    c.circuits > 8 ||
    ![0, 1, 2].includes(c.recipes) ||
    !Object.hasOwn(profiles, c.profile) ||
    typeof c.seed !== "string" ||
    !c.seed.trim() ||
    c.seed.length > 40 ||
    !unique(c.active, (x) => chapters.includes(x)) ||
    !c.active.length ||
    typeof c.midtool !== "boolean" ||
    !unique(c.tri, (x) => Number.isInteger(x) && x >= 0 && x < 7) ||
    (c.active.includes("G3") && !c.tri.length) ||
    ![c.timer, c.bonus].every((x) => typeof x === "boolean") ||
    ![c.hints, c.delay].every(Number.isInteger) ||
    c.hints < 0 ||
    c.hints > 4 ||
    c.delay < 0 ||
    c.delay > 30
  )
    throw Error(
      "Choisis au moins un cristal, une graine et, si G3 est actif, au moins une compétence. Vérifie les réglages.",
    );
  if (
    typeof c.attractions !== "boolean" ||
    !c.counts ||
    Array.isArray(c.counts) ||
    typeof c.counts !== "object"
  )
    throw Error("Réglages invalides");
  const clean = {};
  for (let [key, , max] of Object.values(groups).flat())
    if (Object.hasOwn(c.counts, key)) {
      const value = c.counts[key];
      if (
        !Number.isInteger(value) ||
        value < (key === "steps" ? 1 : 0) ||
        value > max
      )
        throw Error("Quantité incorrecte");
      clean[key] = value;
    }
  if (Object.keys(c.counts).length !== Object.keys(clean).length)
    throw Error("Compétence inconnue");
  c.counts = clean;
  const bank = generate(c);
  if (c.active.some((i) => !bank[i]?.length))
    throw Error("Conserve au moins une activité par mission cochée.");
  return c;
}
export function code(c) {
  let n = 2166136261;
  const {
    mono,
    reduced,
    recreation,
    locked,
    diagnostic,
    graphics,
    fixedQuality,
    density,
    workers,
    teamSize,
    rotate,
    theme,
    ...print
  } = config(c);
  for (let ch of version + JSON.stringify(print))
    n = Math.imul(n ^ ch.charCodeAt(0), 16777619);
  return "SN-" + (n >>> 0).toString(36).toUpperCase();
}
export function encode(c) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(config(c)))));
}
export function decode(s) {
  return config(
    JSON.parse(decodeURIComponent(escape(atob(s.split("#").pop().trim())))),
  );
}
