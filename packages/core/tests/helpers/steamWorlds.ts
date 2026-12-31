// Batch 7c (style tables brief §7): steampunk measured over seeds 1 to 10 against the record in packages/core/tests/fixtures/style7c-limits.json: how much it repeats the realistic steam age, and how
// much two cultures repeat each other in it. The measuring is split between two test files, so that they run at the same time.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { CLOSED, futureModules, LEFT_OUT, pairsOver, ROOT, SEEDS } from "./futureWorlds";
import { measureStyle, overlap, STYLE_WORLDS, type Measured } from "./probeStates";

/** Mean share, in percent, of a culture's steampunk names that its realistic steam age gives too; and the pairs of cultures over the style limits in steampunk. */
export interface SteamRecord { realisticShare: number; steampunkPairs: number }

const FILE = join(ROOT, "packages", "core", "tests", "fixtures", "style7c-limits.json");
/** The vessels choose a style of their own, so their names are the same whatever the world: only their pairs would be measured, and `distinctness` does that. The rest are not offered in steampunk. */
const OWN_STYLE = ["ships", "aircraft", "landVehicles", "spacecraft", "starsSpace", "supernaturalCourts"];

export function measureSteam(modules: readonly string[]): Record<string, SteamRecord> {
  const punk = measureStyle(SEEDS, LEFT_OUT, STYLE_WORLDS.steampunk, modules);
  const real = measureStyle(SEEDS, LEFT_OUT, STYLE_WORLDS["steam-age"], modules);
  const out: Record<string, SteamRecord> = {};
  for (const module of modules) {
    if (!punk.names[module] || !real.names[module]) continue;
    const shares = Object.keys(punk.names[module]).filter((c) => !CLOSED.has(c)).map((c) => {
      const both: Measured = { names: { [module]: { punk: punk.names[module][c], real: real.names[module][c] ?? {} } }, offered: {}, errors: {} };
      return overlap(both, module, "punk", "real", SEEDS);
    }).filter((o): o is number => o !== undefined);
    out[module] = { realisticShare: Math.round(shares.reduce((n, o) => n + o, 0) / Math.max(1, shares.length)), steampunkPairs: pairsOver(punk, module) };
  }
  return out;
}

/** Half of the modules, every other one, for each of the two test files. */
export const steamModules = (half: 0 | 1): string[] => futureModules(half).filter((m) => !OWN_STYLE.includes(m));

/** No figure may rise above the record. CAPTURE_STYLE7C_LIMITS=<file> writes this half's figures there instead of checking them. */
export function checkSteam(half: 0 | 1): void {
  const got = measureSteam(steamModules(half));
  if (process.env.CAPTURE_STYLE7C_LIMITS) {
    const file = join(ROOT, `${process.env.CAPTURE_STYLE7C_LIMITS}.${half}`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(got, null, 1));
    return;
  }
  assert.ok(existsSync(FILE), `${FILE} is missing`);
  const record = JSON.parse(readFileSync(FILE, "utf8")) as Record<string, SteamRecord>;
  const grown: string[] = [];
  for (const [module, figures] of Object.entries(got)) {
    const known = record[module];
    if (!known) { grown.push(`${module} has no record`); continue; }
    for (const key of Object.keys(figures) as (keyof SteamRecord)[]) if (figures[key] > known[key]) grown.push(`${module} ${key} ${figures[key]} > ${known[key]}`);
  }
  assert.deepEqual(grown, [], "steampunk repeats the realistic steam age, or two cultures in it repeat each other, more than recorded");
}
