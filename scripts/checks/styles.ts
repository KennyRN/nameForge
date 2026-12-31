// Batch 7b (style tables brief §7): how far the two future worlds, and the cultures within one of them, repeat each other. For self-checks before a report:
//   npm run check styles -- --seeds 1-10 [--modules eventNames,epithets] [--worlds steam]
// `--worlds steam` (batch 7c) measures steampunk against the realistic steam age in the same way.
// `--worlds dieselpunk,present-day` (batch 7d) measures any two worlds of packages/core/tests/helpers/probeStates.ts.
// Prints, by module: the share of space opera's names that science fiction also gives at the same seed, for the worst cultures (limit 25%); and, under each style, the pairs of
// core-depth cultures over the style limits (40%, listed siblings 60%).
import { measureStyle, overlap, STYLE_WORLDS, type Measured } from "../../packages/core/tests/helpers/probeStates";
import lens from "../../packages/core/src/data/lens.json";

const args = process.argv.slice(2);
const arg = (name: string, fallback: string) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : fallback; };
const [from, to] = arg("seeds", "1-10").split("-").map(Number);
const seeds = Array.from({ length: (to ?? from) - from + 1 }, (_, i) => from + i);
const only = arg("modules", "");
const [first, second, firstLabel, secondLabel] = pairOf(arg("worlds", "future"));
/** Two worlds by name ("dieselpunk,present-day"), or one of the two sets above. */
function pairOf(worlds: string): [keyof typeof STYLE_WORLDS, keyof typeof STYLE_WORLDS, string, string] {
  if (worlds === "steam") return ["steampunk", "steam-age", "steampunk", "realistic steam age"];
  if (worlds === "future") return ["space-opera", "realistic", "space opera", "science fiction"];
  const [a, b] = worlds.split(",") as (keyof typeof STYLE_WORLDS)[];
  if (!STYLE_WORLDS[a] || !STYLE_WORLDS[b]) throw new Error(`no such worlds: ${worlds}`);
  return [a, b, a, b];
}
const d = (lens as any).distinctness;
const core = new Set<string>(d.general);
const sibling = (module: string, a: string, b: string) =>
  d.siblings.some(([x, y]: string[]) => (x === a && y === b) || (x === b && y === a)) || (d.styleSiblingsExtra.modules.includes(module) && d.styleSiblingsExtra.cultures.includes(a) && d.styleSiblingsExtra.cultures.includes(b));

const run = (key: keyof typeof STYLE_WORLDS) => measureStyle(seeds, ["settlementKit", "riverNames"], STYLE_WORLDS[key], only ? only.split(",") : undefined);
const so = run(first);
const sf = run(second);
for (const module of Object.keys(so.names)) {
  const shares: [string, number][] = [];
  for (const c of Object.keys(so.names[module])) {
    const both: Measured = { names: { [module]: { so: so.names[module][c], sf: sf.names[module]?.[c] ?? {} } }, offered: {}, errors: {} };
    const o = overlap(both, module, "so", "sf", seeds);
    if (o !== undefined) shares.push([c, o]);
  }
  shares.sort((a, b) => b[1] - a[1]);
  const mean = Math.round(shares.reduce((n, [, o]) => n + o, 0) / Math.max(1, shares.length));
  const pairs = (m: Measured) => {
    const cs = Object.keys(m.names[module] ?? {}).filter((c) => core.has(c));
    const over: string[] = [];
    for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
      const o = Math.max(overlap(m, module, cs[i], cs[j], seeds) ?? 0, overlap(m, module, cs[j], cs[i], seeds) ?? 0);
      if (o > (sibling(module, cs[i], cs[j]) ? d.styleSiblingLimit : d.styleLimit)) over.push(`${cs[i]}/${cs[j]} ${o}%`);
    }
    return over;
  };
  const [a, b] = [pairs(so), pairs(sf)];
  console.log(`${module}: worlds share ${mean}% (worst ${shares.slice(0, 3).map(([c, o]) => `${c} ${o}%`).join(", ")}); pairs over: ${firstLabel} ${a.length}${a.length ? ` (${a.slice(0, 4).join(", ")})` : ""}, ${secondLabel} ${b.length}${b.length ? ` (${b.slice(0, 4).join(", ")})` : ""}`);
}
