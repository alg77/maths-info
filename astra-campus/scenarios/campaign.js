import { level, extra, nsi, labels } from "./level.js";
import { places, version, title, generate } from "./noel.js";
import { rooms, discoveries, rides } from "./interiors.js";
import { optional } from "./bonus.js";
import { solution } from "../src/validate.js";
import { profiles } from "../src/config.js";
import { crystals } from "../src/documents.js";
import { engine } from "../src/campaign.js";
export const story = extra?.story || [
  "Pistache active son amplificateur.",
  "Étincelle ajoute sa magie pour aider.",
  "La surcharge brise l’étoile.",
];
export function campaign(cfg) {
  const tasks = generate(cfg);
  return engine({
    id: "christmas-" + level,
    version,
    title,
    level,
    subject: nsi ? "NSI" : "Mathématiques",
    theme: "christmas",
    profiles,
    config: cfg,
    map: places,
    characters: Object.values(places)
      .map((p) => p[1])
      .concat("Étincelle"),
    dialogues: rooms,
    types: ["values", "steps", "tiles", "grid", "lab"],
    objects: [
      "Engrenage doré",
      "Clé mécanique",
      "Générateur assemblé",
      "Grelot",
    ],
    discoveries: cfg.bonus ? discoveries : {},
    rides: cfg.attractions ? rides : {},
    bonus: cfg.bonus ? optional : {},
    missions: cfg.active.map((id) => ({
      id,
      chapter: places[id][6],
      npc: places[id][1],
      scene: id,
      required: true,
      requires: [],
      reward: id === "G3" ? "Cristal doré" : "Cristal " + id,
      clue: places[id][5],
      states: ["en panne", "en cours", "restauré"],
      tasks: tasks[id].map((t) => ({
        ...t,
        validator: t.type,
        correction: solution(t),
      })),
    })),
    final: {
      story,
      crystals: crystals(cfg),
      order: crystals(cfg, true).map((x) => x[0]),
    },
  });
}
