// Brief 8 §28.2 (milestone 5C): the lean of a state, measured. The share of names that come from a shape that fits a chosen extra: the shape is a row of the module (its first setting is the
// module's) that carries the extra in `setting` or in `onlyWith`. Names from the borrowed source route and from fixed lists do not count.
import { buildConfig } from "../../../../scripts/tables/config/build.mjs";
import { readFileSync } from "node:fs";
import { generateAny } from "./generate";
import { POLITICAL_KINDS, LEFT_FUNCTIONS, LEFT_KINDS } from "../../../../scripts/tables/tagging/evokers.mjs";
import { inModule, kindsOfRow } from "../../../../scripts/tables/tagging/share.mjs";

const load = (name: string) => JSON.parse(readFileSync(`packages/core/src/data/tables/${name}.json`, "utf8"));
interface Row { p: string; kind?: string; xk?: string[]; kinds?: string[]; feature: string[]; setting: Record<string, number>; onlyWith?: string[]; list?: number }
let rowsCache: Row[] | undefined;
const rows = (): Row[] => (rowsCache ??= load("shapes").shapes as Row[]);

/** The patterns of a module's kind (every kind when undefined) that fit at least one of the extras. */
export function fittingShapes(module: string, extras: readonly string[], kind?: string): Set<string> {
  const out = new Set<string>();
  for (const r of rows()) {
    if (!inModule(r, module) || (kind && !kindsOfRow(r as never, module).includes(kind))) continue;
    if (extras.some((e) => r.setting[e] !== undefined || (r.onlyWith ?? []).includes(e))) for (const k of kindsOfRow(r as never, module)) out.add(`${k}|${r.p}`);
  }
  return out;
}

/** The kinds whose names no shape of the module makes: a settlement (the settlement engines' names) and a kind delegated whole to another engine (the river engine's rivers). */
let outsideCache: Set<string> | undefined;
export const outsideKinds = (): Set<string> => {
  if (outsideCache) return outsideCache;
  const config = buildConfig() as Record<string, { modules?: Record<string, { kinds: { key: string; sources?: { delegate?: unknown } }[] }> }>;
  const out = new Set<string>(["settlement"]);
  for (const file of ["wilds", "places", "waters"]) for (const [m, mod] of Object.entries(config[file].modules ?? {})) for (const k of mod.kinds) if (k.sources?.delegate) out.add(`${m}|${k.key}`);
  for (const [m, kinds] of Object.entries(POLITICAL_KINDS)) for (const k of kinds) out.add(`${m}|${k}`);
  return (outsideCache = out);
};

export interface LeanState { module: string; setting: string; culture: string; kind?: string; extras: string[]; seeds: number[]; era?: string }
/** The share of names drawn from a shape that fits one of the extras. Ten names a seed. */
export function lean(s: LeanState): number {
  const fit = fittingShapes(s.module, s.extras, s.kind);
  const outside = outsideKinds();
  let hits = 0, total = 0;
  for (const seed of s.seeds) {
    const batch = generateAny({ module: s.module, culture: s.culture, era: s.era ?? "MD", where: "home", people: "real", count: 10, seed, ...(s.kind ? { kind: s.kind } : {}), extras: s.extras } as never);
    for (const n of batch.names as { kind?: string; shape: string; function?: string }[]) {
      if (n.kind && (LEFT_KINDS as Record<string, Set<string>>)[s.module]?.has(n.kind)) continue;
      if (n.function && (LEFT_FUNCTIONS as Record<string, Set<string>>)[s.module]?.has(n.function)) continue;
      if (n.shape === "fixed" || (outside.has("settlement") && (n.kind === "settlement" || outside.has(`${s.module}|${n.kind}`)))) continue;
      total++;
      if (fit.has(`${n.kind}|${n.shape}`)) hits++;
    }
  }
  return total === 0 ? 0 : hits / total;
}
export const range = (a: number, b: number): number[] => Array.from({ length: b - a + 1 }, (_, i) => a + i);
