// Brief 8 §29.6 (milestone 5C): how far cultures stay apart while extras are chosen. A module's names at one state (medieval, home, people real, ten a seed) for each culture, with the extras
// chosen; a pair's overlap is the share of A's names that B also gives at the same seed, as the distinctness test reads it, taken the larger way round.
import "../../src/lensRosterSources";
import "../../src/fill/batch";
import "../../src/places/sources";
import lens from "../../src/data/lens.json";
import { generateWildsNames } from "../../src/wilds/engine";
import { probeOfferedCultures, probeSpecs } from "../fixtures/lensOffersProbe";

const d = (lens as unknown as { distinctness: { general: string[]; siblings: string[][]; excludedCells?: string[] } }).distinctness;
const pairKey = (a: string, b: string) => [a, b].sort().join("/");
const siblingSet = new Set(d.siblings.map(([a, b]) => pairKey(a, b)));
export const isSibling = (a: string, b: string): boolean => siblingSet.has(pairKey(a, b));

/** The cultures a module offers, of the ones distinctness measures. */
export function measuredCultures(module: string): string[] {
  const spec = probeSpecs().find((s) => s.key === module);
  const offered = spec ? probeOfferedCultures(spec) : [];
  return [...new Set([...d.general, "general"])].filter((c) => offered.includes(c) && !(d.excludedCells ?? []).includes(`${module} ${c}`));
}

export interface PairOverlap { a: string; b: string; overlap: number; sibling: boolean }
/** Every pair's overlap for a module at a state; `kind` and `extras` as the engine takes them. */
export function overlapsWith(module: string, extras: string[], seeds: readonly number[], kind?: string): PairOverlap[] {
  const cultures = measuredCultures(module);
  const names: Record<string, string[][]> = {};
  for (const c of cultures) {
    names[c] = seeds.map((seed) => (generateWildsNames({ module, culture: c, era: "MD", where: "home", people: "real", count: 10, seed, extras, ...(kind ? { kind } : {}) } as never).names as { text: string }[]).map((n) => n.text));
  }
  const share = (a: string, b: string) => {
    let total = 0, shared = 0;
    seeds.forEach((_, i) => { const set = new Set(names[b][i]); total += names[a][i].length; shared += names[a][i].filter((n) => set.has(n)).length; });
    return total === 0 ? 0 : (100 * shared) / total;
  };
  const out: PairOverlap[] = [];
  for (let i = 0; i < cultures.length; i++) for (let j = i + 1; j < cultures.length; j++) {
    const [a, b] = [cultures[i], cultures[j]];
    out.push({ a, b, overlap: Math.round(Math.max(share(a, b), share(b, a))), sibling: isSibling(a, b) });
  }
  return out;
}
