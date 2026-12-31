// Batch 7b (style tables brief §7): the interstellar era's two worlds, space opera and science fiction, measured over seeds 1 to 10 against the record in
// packages/core/tests/fixtures/style7b-limits.json. The measuring is split between two test files, so that they run at the same time.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import lens from "../../src/data/lens.json";
import { measureStyle, overlap, STYLE_WORLDS, type Measured } from "./probeStates";
import { probeSpecs } from "../fixtures/lensOffersProbe";

interface StyleLimits { general: string[]; siblings: [string, string][]; styleLimit: number; styleSiblingLimit: number; styleSiblingsExtra: { cultures: string[]; modules: string[] } }
const D = (lens as unknown as { distinctness: StyleLimits }).distinctness;
/** Mean share, in percent, of a culture's names that the two worlds have in common; and the pairs of cultures over the style limits in each world. */
export interface FutureRecord { worldsShare: number; spaceOperaPairs: number; scienceFictionPairs: number }

export const ROOT = process.env.NAMEFORGE_ROOT ?? process.cwd();
const FILE = join(ROOT, "packages", "core", "tests", "fixtures", "style7b-limits.json");
export const SEEDS = Array.from({ length: 10 }, (_, i) => i + 1);
/** The kit is made of the other modules' names, and Rivers' realistic names are its towns' own. */
export const LEFT_OUT = ["settlementKit", "riverNames"];
/** Cultures whose fantasy routes are closed draw the same names in both worlds by rule. */
export const CLOSED = new Set(["polynesian", "andean", "hawaiian"]);

const isSibling = (module: string, a: string, b: string): boolean =>
  D.siblings.some(([x, y]) => (x === a && y === b) || (x === b && y === a)) || (D.styleSiblingsExtra.modules.includes(module) && D.styleSiblingsExtra.cultures.includes(a) && D.styleSiblingsExtra.cultures.includes(b));

export function pairsOver(m: Measured, module: string): number {
  const core = new Set(D.general);
  const cs = Object.keys(m.names[module] ?? {}).filter((c) => core.has(c));
  let over = 0;
  for (let i = 0; i < cs.length; i++) {
    for (let j = i + 1; j < cs.length; j++) {
      const o = Math.max(overlap(m, module, cs[i], cs[j], SEEDS) ?? 0, overlap(m, module, cs[j], cs[i], SEEDS) ?? 0);
      if (o > (isSibling(module, cs[i], cs[j]) ? D.styleSiblingLimit : D.styleLimit)) over++;
    }
  }
  return over;
}

export function measureFuture(modules: readonly string[]): Record<string, FutureRecord> {
  const so = measureStyle(SEEDS, LEFT_OUT, STYLE_WORLDS["space-opera"], modules);
  const sf = measureStyle(SEEDS, LEFT_OUT, STYLE_WORLDS.realistic, modules);
  const out: Record<string, FutureRecord> = {};
  for (const module of modules) {
    if (!so.names[module] || !sf.names[module]) continue;
    const shares = Object.keys(so.names[module]).filter((c) => !CLOSED.has(c)).map((c) => {
      const both: Measured = { names: { [module]: { so: so.names[module][c], sf: sf.names[module][c] ?? {} } }, offered: {}, errors: {} };
      return overlap(both, module, "so", "sf", SEEDS);
    }).filter((o): o is number => o !== undefined);
    out[module] = { worldsShare: Math.round(shares.reduce((n, o) => n + o, 0) / Math.max(1, shares.length)), spaceOperaPairs: pairsOver(so, module), scienceFictionPairs: pairsOver(sf, module) };
  }
  return out;
}

/** Half of the probed modules, every other one, for each of the two test files. */
export const futureModules = (half: 0 | 1): string[] => probeSpecs().map((s) => s.key).filter((k) => !LEFT_OUT.includes(k)).filter((_, i) => i % 2 === half);

/** No figure may rise above the record. CAPTURE_STYLE7B_LIMITS=<file> writes this half's figures there instead of checking them. */
export function checkFuture(half: 0 | 1): void {
  const got = measureFuture(futureModules(half));
  if (process.env.CAPTURE_STYLE7B_LIMITS) {
    const file = join(ROOT, `${process.env.CAPTURE_STYLE7B_LIMITS}.${half}`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(got, null, 1));
    return;
  }
  assert.ok(existsSync(FILE), `${FILE} is missing`);
  const record = JSON.parse(readFileSync(FILE, "utf8")) as Record<string, FutureRecord>;
  const grown: string[] = [];
  for (const [module, figures] of Object.entries(got)) {
    const known = record[module];
    if (!known) { grown.push(`${module} has no record`); continue; }
    for (const key of Object.keys(figures) as (keyof FutureRecord)[]) if (figures[key] > known[key]) grown.push(`${module} ${key} ${figures[key]} > ${known[key]}`);
  }
  assert.deepEqual(grown, [], "the two future worlds, or two cultures in one of them, share more names than recorded");
}
