// Validation et progression d'une campagne. Aucun import de thème ou d'interface.
export function verify(pack) {
  const fail = (what) => {
    throw Error("Manifeste invalide · " + what);
  };
  for (const k of ["id", "level", "version", "title", "subject", "theme"])
    if (typeof pack[k] !== "string" || !pack[k].trim()) fail(k);
  if (!pack.missions?.length || !pack.final || !pack.profiles || !pack.map)
    fail("structure");
  const ids = new Set();
  for (const m of pack.missions) {
    if (
      ids.has(m.id) ||
      !m.chapter ||
      !m.npc ||
      !m.scene ||
      !m.reward ||
      !m.clue ||
      !Array.isArray(m.tasks) ||
      !m.tasks.length
    )
      fail(m.id);
    ids.add(m.id);
    if (!pack.map[m.scene]?.slice(2, 4).every(Number.isFinite)) fail("carte");
    const seen = new Set();
    for (const t of m.tasks) {
      if (
        !t.id ||
        seen.has(t.id) ||
        !t.q ||
        !t.title ||
        !t.hint ||
        !t.answer?.length ||
        !pack.types.includes(t.type)
      )
        fail(t.id);
      seen.add(t.id);
      if (
        t.type === "grid" &&
        (!t.v?.length ||
          [...t.answer, ...t.v].some(
            (p) =>
              p.length !== 2 ||
              p.some((x) => !Number.isFinite(x) || x < 0 || x > (t.size || 10)),
          ))
      )
        fail(t.id);
      if (t.type === "steps" && t.order?.length !== t.answer.length) fail(t.id);
      if (t.type === "tiles" && t.answer.some((v) => !t.tiles?.includes(v)))
        fail(t.id);
      if (t.type === "values" && t.labels?.length !== t.answer.length)
        fail(t.id);
    }
  }
  if (!pack.missions.some((m) => m.required)) fail("aucune mission principale");
  return pack;
}
export function engine(manifest) {
  const pack = verify(manifest);
  const required = pack.missions.filter((m) => m.required).map((m) => m.id);
  const bank = Object.fromEntries(pack.missions.map((m) => [m.id, m.tasks]));
  return {
    pack,
    bank,
    required,
    missing: (state) => required.filter((id) => !state.done[id]),
    next(state, id) {
      let tasks = bank[id];
      if (!tasks || state.done[id]) return false;
      state.at[id] = (state.at[id] ?? 0) + 1;
      if (state.at[id] === tasks.length) state.done[id] = true;
      return !!state.done[id];
    },
  };
}
