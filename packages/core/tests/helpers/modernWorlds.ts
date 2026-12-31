// Batch 7d (style tables brief §7): contemporary fantasy, dieselpunk and post-apocalyptic in the modern era, and cyberpunk in the near future, measured over seeds 1 to 10 against the
// record in packages/core/tests/fixtures/style7d-limits.json: how much each repeats its era's realistic names, how much two of them repeat each other, and how much two cultures repeat each other
// within one. The measuring is split between four test files, so that they run at the same time.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { CLOSED, futureModules, LEFT_OUT, pairsOver, ROOT, SEEDS } from "./futureWorlds";
import lens from "../../src/data/lens.json";
import { measureStyle, overlap, STYLE_WORLDS, type Measured } from "./probeStates";

type World = keyof typeof STYLE_WORLDS;
/** The worlds that share an era: its realistic one first. */
export const ERA_WORLDS: Record<"modern" | "nearFuture", World[]> = {
  modern: ["present-day", "contemporary-fantasy", "dieselpunk", "post-apocalyptic"],
  nearFuture: ["near-future", "cyberpunk"],
};
const FILE = join(ROOT, "packages", "core", "tests", "fixtures", "style7d-limits.json");
/** The vessels choose a style of their own, so their names are the same whatever the world; the rest have no such world in these eras. */
const OWN_STYLE = ["ships", "aircraft", "landVehicles", "spacecraft", "starsSpace"];
/** The modules a style is not offered in, by lens.json's own list. */
const skipped = (module: string, world: World): boolean => module in ((lens.styleNotOffered as Record<string, Record<string, string>>)[world] ?? {});

/** By module: a figure for each pair of worlds ("dieselpunk/present-day": the mean share, in percent, of a culture's names that both give) and each world ("dieselpunk pairs": the pairs of cultures over the style limits). */
type Figures = Record<string, Record<string, number>>;

export function measureModern(era: keyof typeof ERA_WORLDS, modules: readonly string[]): Figures {
  const out: Figures = {};
  const worlds = ERA_WORLDS[era];
  const got = new Map(worlds.map((w): [World, Measured] => [w, measureStyle(SEEDS, LEFT_OUT, STYLE_WORLDS[w], modules.filter((m) => !skipped(m, w)))]));
  for (const module of modules) {
    for (const [i, world] of worlds.entries()) {
      const names = got.get(world)!.names[module];
      if (i === 0 || !names) continue;
      const figures = (out[module] ??= {});
      for (const other of worlds.slice(0, i)) {
        const theirs = got.get(other)!.names[module];
        if (!theirs) continue;
        const shares = Object.keys(names).filter((c) => !CLOSED.has(c)).map((c) => {
          const both: Measured = { names: { [module]: { a: names[c], b: theirs[c] ?? {} } }, offered: {}, errors: {} };
          return overlap(both, module, "a", "b", SEEDS);
        }).filter((o): o is number => o !== undefined);
        figures[`${world}/${other}`] = Math.round(shares.reduce((n, o) => n + o, 0) / Math.max(1, shares.length));
      }
      figures[`${world} pairs`] = pairsOver(got.get(world)!, module);
    }
  }
  return out;
}

/** Half of the modules, every other one, for each of an era's two test files. */
export const modernModules = (half: 0 | 1): string[] => futureModules(half).filter((m) => !OWN_STYLE.includes(m));

/** No figure may rise above the record. CAPTURE_STYLE7D_LIMITS=<file> writes this part's figures there instead of checking them. */
export function checkModern(era: keyof typeof ERA_WORLDS, half: 0 | 1): void {
  const got = measureModern(era, modernModules(half));
  if (process.env.CAPTURE_STYLE7D_LIMITS) {
    const file = join(ROOT, `${process.env.CAPTURE_STYLE7D_LIMITS}.${era}.${half}`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(got, null, 1));
    return;
  }
  assert.ok(existsSync(FILE), `${FILE} is missing`);
  const record = (JSON.parse(readFileSync(FILE, "utf8")) as Record<string, Figures>)[era];
  const grown: string[] = [];
  for (const [module, figures] of Object.entries(got)) for (const [key, value] of Object.entries(figures)) {
    const known = record[module]?.[key];
    if (known === undefined) grown.push(`${module} ${key} has no record`);
    else if (value > known) grown.push(`${module} ${key} ${value} > ${known}`);
  }
  assert.deepEqual(grown, [], "a style of batch 7d repeats its era's realistic names, another style's, or another culture's more than recorded");
}
