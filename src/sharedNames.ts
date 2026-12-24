/**
 * Style tables brief §6.2 (the 6d A2 rule for deities, extended): a name made only of the lists every culture draws (Endeavour, The Hawk, Beast-Bane) is given by two cultures, chosen by the
 * name itself; the others draw from their own words, or with one of their towns or people. General keeps every name.
 */
const hashOf = (text: string): number => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  return h;
};

/** Whether `culture` is one of the two that give a shared name. `owners` are the cultures that hold it in a list of their own: they come before the rest of the `roster`. */
export function givesShared(name: string, culture: string, roster: readonly string[], owners: readonly string[] = []): boolean {
  if (culture === "general" || !roster.includes(culture)) return true;
  if (owners.length > 0 && owners.length <= 2) return owners.includes(culture);
  const from = [...(owners.length > 0 ? owners : roster)].filter((c) => c !== "general").sort();
  if (from.length <= 2) return from.includes(culture);
  const h = hashOf(name);
  const a = h % from.length;
  const b = (a + 1 + ((h >>> 8) % (from.length - 1))) % from.length;
  return culture === from[a] || culture === from[b];
}
