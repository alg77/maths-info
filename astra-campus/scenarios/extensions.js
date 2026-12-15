// Laboratory packs use the same tile engine, but never enter the 5e campaign.
export const demos = [
  {
    level: "Maths 4ᵉ",
    id: "christmas-maths-4e",
    title: "Le secret de la machine à cadeaux",
    mechanic: "temperature",
    q: "Le thermomètre indique −3 °C. Il gagne 5 °C. Règle le thermostat sur la température finale.",
    answer: [2],
    hint: "Avance de cinq graduations vers la droite.",
  },
  {
    level: "NSI Première",
    id: "christmas-nsi-premiere",
    title: "Un bug au pôle Nord",
    mechanic: "blocks",
    q: "Reconstitue la fonction qui double un nombre puis affiche le double de 7.",
    tiles: ["    return 2 * n", "print(double(7))", "def double(n):"],
    answer: ["def double(n):", "    return 2 * n", "print(double(7))"],
    hint: "Définition, corps indenté, puis appel hors de la fonction.",
  },
  {
    level: "NSI Terminale",
    id: "christmas-nsi-terminale",
    title: "Le traîneau piraté",
    mechanic: "tree",
    q: "Racine A, enfants B et C. B a deux enfants D et E. Donne le parcours préfixe gauche-droite.",
    tiles: ["D", "A", "C", "E", "B"],
    answer: ["A", "B", "D", "E", "C"],
    hint: "Visite chaque racine avant ses deux sous-arbres.",
  },
].map((d) => ({
  ...d,
  type: d.mechanic === "temperature" ? "temperature" : "tiles",
  version: "demo.1",
  theme: "christmas",
}));
