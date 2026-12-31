// The coverage report's numbers (shared lens brief §6): every module's adapter collected, and the rows
// counted into the cells of the report and the ratchet test. Pure: it reads the adapters' rows and the
// lens; it never runs a generator. `COVERAGE_ADAPTERS` is a plain array a module registry can absorb later.

import lensDeferred from "./data/lens.json";
import { buildingCoverage } from "./buildings/coverage";
import { bynameCoverage } from "./bynames/coverage";
import { deityCoverage } from "./deities/coverage";
import { groupCoverage } from "./groups/coverage";
import { peopleCoverage } from "./peoples/coverage";
import { realmCoverage } from "./realms/coverage";
import { thingCoverage } from "./things/coverage";
import { tribalCoverage } from "./tribes/coverage";
import { vesselCoverage } from "./vessels/coverage";
import { type CoverageAdapter, type CoverageRow, cultureReading, poolEntryCount, VOCAB_POOL_NAMES } from "./coverageRows";
import { eventCoverage } from "./events/coverage";
import { innCoverage } from "./inns/coverage";
import { LENS_STYLES,
  LENS_CULTURES,
  LENS_ERAS,
  COVERAGE_MODULES,
  LENS_TARGETS,
  LENS_TONES,
  LENS_REGIONS,
  isLandModule,
  isLocalCulture,
  lensCulture,
  isLiveCulture,
  offeredLensCulturesFor,
  poolExemption,
} from "./lens";
import { moneyCoverage } from "./money/coverage";
import { monumentCoverage } from "./monuments/coverage";
import { routeCoverage } from "./routes/coverage";
import { settlementKitCoverage, settlementNamesCoverage } from "./settlement/coverage";
import { streetCoverage } from "./streets/coverage";
import { calendarCoverage, skyCoverage } from "./timesky/coverage";
import { watersCoverage } from "./waters/coverage";
import { wildsCoverage } from "./wilds/coverage";
import { placeCoverage } from "./places/coverage";

export type { CoverageAdapter, CoverageRow, CoverageRowType } from "./coverageRows";

/**
 * Every measured module's adapter, in the order the report lists them (the retired modules are not measured: place modules split brief §9, style tables brief §6.1). A lens module with no adapter here is
 * reported as "no adapter yet", never as empty (a test checks that none is left).
 */
/** The modules closed to the sensitive cultures (deities, sacred places, calendars, sky lore, money). */
const SENSITIVE_MODULES = new Set(["deityNames", "sacredPlaces", "calendarNames", "skyNames", "moneyNames"]);
export const COVERAGE_ADAPTERS: CoverageAdapter[] = [
  routeCoverage,
  streetCoverage,
  innCoverage,
  buildingCoverage,
  monumentCoverage,
  settlementNamesCoverage,
  settlementKitCoverage,
  eventCoverage,
  moneyCoverage,
  calendarCoverage,
  skyCoverage,
  ...wildsCoverage,
  ...placeCoverage,
  ...watersCoverage,
  ...bynameCoverage,
  ...thingCoverage,
  realmCoverage,
  peopleCoverage,
  ...deityCoverage,
  tribalCoverage,
  ...groupCoverage,
  ...vesselCoverage,
];

// ── Cells ───────────────────────────────────────────────────────────────────

export interface WordShape {
  words: number;
  shapes: number;
}

export interface CultureCell extends WordShape {
  /** The tier's target; absent for `general`. */
  target?: WordShape;
  /** The module doesn't offer this culture (roster difference). */
  notOffered?: boolean;
  /** The module deliberately excludes it (§6.3). */
  excluded?: boolean;
  /** Brief 6c: not held to its target by design (`coverageByDesign` in lens.json); the culture stays in the module. */
  exempt?: "by design" | "sensitive";
  /** Brief 6a §9.6: the cell belongs to another brief (`styles`) and is not counted as short. */
  deferred?: "styles";
  /** The culture has its own non-empty row in a per-culture weight table (§11.2): a profile is not a substitute for words. */
  profile: boolean;
  /** Below target, and neither excluded nor unoffered. */
  below: boolean;
}

export interface StyleCell extends WordShape {
  /** Below target, and the batch that writes the style's content. */
  deferred?: string;
  /** The style does not reach the module (`styleNotOffered` in lens.json). */
  notOffered?: string;
  /** Words and shapes of the style's own per main kind (`styleMainKinds`). */
  kinds?: Record<string, WordShape>;
  /** The style's own entries per tone. */
  tones?: Record<string, number>;
}

export interface ModuleCoverage {
  module: string;
  land: boolean;
  /** No adapter yet: the lens maps the module but nothing counts its tables. */
  adapter: boolean;
  /** The module has no tables of its own (the settlement kit): nothing to count. */
  noTables: boolean;
  rowCount: number;
  cultures: Record<string, CultureCell>;
  /** Restricted entries per lens era. */
  eras: Record<string, number>;
  /** Words and shapes per lens style that has a target (`realistic` and low fantasy have none). A style counts only the entries tagged for it. */
  styles: Record<string, StyleCell>;
  /** Tagged entries per tone. */
  tones: Record<string, number>;
  /** Entries restricted to or multiplied for each region; present only for modules that read regions. */
  regions?: Record<string, number>;
  /** Shapes open to `general` per kind. */
  kinds: Record<string, number>;
  /** Kinds not held to the kind target: `delegated` (names from another engine) or `closed` (a real closed system). */
  kindFlags?: Record<string, "delegated" | "closed">;
  /** Culture keys the module offers that no live lens culture reads (its local ones) and the live lens cultures it doesn't offer. */
  roster?: { localKeys: string[]; notOffered: string[] };
}

export interface ThinPool {
  /** `pool` is a shared pool; otherwise a module's own list `module: source`. */
  pool: string;
  module?: string;
  entries: number;
  minimum: number;
}

export interface CoverageReport {
  modules: ModuleCoverage[];
  /** Distinct entries per lens culture, era, style and tone across the plugin (a shared pool counts once). */
  totals: {
    cultures: Record<string, WordShape>;
    eras: Record<string, number>;
    styles: Record<string, WordShape>;
    tones: Record<string, number>;
  };
  thinPools: ThinPool[];
  /** Lens modules the report has no adapter for yet. */
  withoutAdapter: string[];
}

const add = (a: WordShape, row: CoverageRow) => {
  if (row.type === "word") a.words += row.n;
  else a.shapes += row.n;
};

const tierOf = (culture: string): "core" | "second" | "local" | undefined => {
  const lens = lensCulture(culture);
  if (!lens) return "local";
  if (lens.tier === "baseline") return undefined;
  return lens.tier;
};

/** The cells of one module, from its rows. */
export function moduleCoverage(adapter: CoverageAdapter, rows: readonly CoverageRow[] = adapter.rows()): ModuleCoverage {
  const module = adapter.module;
  const cultures: Record<string, CultureCell> = {};
  const eras: Record<string, number> = Object.fromEntries(LENS_ERAS.map((e) => [e.code, 0]));
  const styles: Record<string, StyleCell> = Object.fromEntries(TARGET_STYLES.map((s) => [s, { words: 0, shapes: 0 }]));
  const tones: Record<string, number> = Object.fromEntries(LENS_TONES.map((t) => [t, 0]));
  const regions: Record<string, number> | undefined = adapter.regions ? Object.fromEntries(LENS_REGIONS.map((r) => [r.code, 0])) : undefined;
  const kinds: Record<string, number> = Object.fromEntries((adapter.kinds ?? []).map((k) => [k, 0]));
  const tally = new Map<string, WordShape>();

  for (const row of rows) {
    for (const culture of row.cultures ?? []) {
      if (!tally.has(culture)) tally.set(culture, { words: 0, shapes: 0 });
      add(tally.get(culture)!, row);
    }
    for (const era of row.eras ?? []) eras[era] = (eras[era] ?? 0) + row.n;
    // Batch 7a-2: only shared entries are a style's own; a culture's fantastic entry counts for its culture.
    for (const style of row.cultures ? [] : row.styles ?? []) {
      const cell = styles[style];
      if (!cell) continue;
      add(cell, row);
      // A style entry that names no kind serves every kind in a module whose engine draws style entries whatever the kind (lens.json → styleKindless: the vessels' own styles).
      const main = mainKindsOf(style, module);
      const served = row.kind ? (main.includes(row.kind) ? [row.kind] : []) : STYLE_KINDLESS.includes(module) ? main : [];
      for (const kind of served) add(((cell.kinds ??= {})[kind] ??= { words: 0, shapes: 0 }), row);
      for (const tone of row.tones ?? []) if (LENS_TONES.includes(tone as never) && tone !== "plain") (cell.tones ??= {})[tone] = (cell.tones[tone] ?? 0) + row.n;
    }
    for (const tone of row.tones ?? []) tones[tone] = (tones[tone] ?? 0) + row.n;
    for (const region of row.regions ?? []) if (regions) regions[region] = (regions[region] ?? 0) + row.n;
    // A shape open to `general` (no culture) serves its kind, or every kind when it names none.
    if (row.type === "shape" && !row.cultures) {
      for (const kind of row.kind ? [row.kind] : Object.keys(kinds)) if (kind in kinds) kinds[kind] += row.n;
    }
  }

  for (const [style, cell] of Object.entries(styles)) {
    const reason = STYLE_NOT_OFFERED[style]?.[module] ?? STYLE_NOT_OFFERED["*"]?.[module];
    if (reason) {
      cell.notOffered = reason;
      continue;
    }
    const batch = STYLE_DEFERRED[style];
    if (batch && styleShort(mainKindsOf(style, module), cell, LENS_TARGETS.toneKeys.some((t) => (tones[t] ?? 0) > 0))) cell.deferred = batch;
  }

  const profiled = new Set((adapter.profiles?.() ?? []).flatMap((k) => cultureReading(module, k)));
  const roster = adapter.roster;
  const offered = roster ? new Set(offeredLensCulturesFor(module, roster)) : undefined;
  const excludedCultures = new Set((adapter.excluded ?? []).filter((x) => !x.kind).flatMap((x) => [...x.cultures]));
  // Core and second-tier cultures are reported for every module; a local culture only where the module has it (§6.3).
  const lensKeys = LENS_CULTURES.filter((c) => c.tier === "core" || c.tier === "second" || (roster ?? []).includes(c.key)).map((c) => c.key);
  const keys = adapter.noTables ? [] : [...new Set([...lensKeys, ...tally.keys()])];
  for (const culture of keys) {
    const tier = tierOf(culture);
    const counted = tally.get(culture) ?? { words: 0, shapes: 0 };
    // Style tables brief §3: the future modules have a target of their own, for core and second-tier cultures alike.
    const future = LENS_TARGETS.future.modules.includes(module) && (tier === "core" || tier === "second");
    const target = future ? { words: LENS_TARGETS.future.words, shapes: LENS_TARGETS.future.shapes } : tier ? LENS_TARGETS.cultures[tier] : undefined;
    const lensC = lensCulture(culture);
    const isLive = lensC ? isLiveCulture(lensC) : true;
    // Excluded cultures are matched by key or by the lens culture a module's own key feeds.
    const exempt = (COVERAGE_EXEMPT[module]?.cultures ?? []).includes(culture);
    const excluded = excludedCultures.has(culture) || exempt || [...excludedCultures].some((x) => (offeredLensCulturesFor(module, [x]) as string[]).includes(culture));
    const notOffered = !!offered && !offered.has(culture) && lensCulture(culture) !== undefined && isLive && !excluded;
    const deferred = DEFERRED.modules.includes(module) && DEFERRED.cultures.includes(culture);
    const byDesign = (BY_DESIGN[module]?.cultures ?? []).includes(culture);
    // Brief 6d §15: Polynesian and Andean are living Indigenous traditions; nothing of their sacred life, calendar, sky or money is invented for them, so these modules are closed to them.
    // Brief 7a-1: a cell these two fall short in because they hold no fantastic entry.
    const short = !!target && (counted.words < target.words || counted.shapes < target.shapes);
    const closedShort = short && (SENSITIVE_SHORT[module] ?? []).includes(culture);
    const sensitiveGate = closedShort || (excluded && (culture === "polynesian" || culture === "andean") && SENSITIVE_MODULES.has(module));
    const cell: CultureCell = {
      ...counted,
      ...(target ? { target: { ...target } } : {}),
      ...(notOffered ? { notOffered: true } : {}),
      ...(excluded ? { excluded: true } : {}),
      ...(deferred ? { deferred: "styles" as const } : {}),
      ...(byDesign ? { exempt: "by design" as const } : sensitiveGate ? { exempt: "sensitive" as const } : {}),
      profile: profiled.has(culture),
      below: short && !excluded && !notOffered && !deferred && !byDesign && !closedShort,
    };
    cultures[culture] = cell;
  }

  const localKeys = roster ? roster.filter((k) => isLocalCulture(module, k)) : [];
  return {
    module,
    land: isLandModule(module),
    adapter: true,
    noTables: !!adapter.noTables,
    rowCount: rows.length,
    cultures,
    eras,
    styles,
    tones,
    ...(regions ? { regions } : {}),
    kinds,
    ...(adapter.kindFlags && Object.keys(adapter.kindFlags).length > 0 ? { kindFlags: { ...adapter.kindFlags } } : {}),
    ...(roster && offered ? { roster: { localKeys, notOffered: LENS_CULTURES.filter((c) => isLiveCulture(c) && c.tier !== "baseline" && !offered.has(c.key) && !excludedCultures.has(c.key)).map((c) => c.key) } } : {}),
  };
}

/** The whole report: every adapter's module, the totals and the thin pools. */
export function buildCoverage(adapters: readonly CoverageAdapter[] = COVERAGE_ADAPTERS): CoverageReport {
  const modules: ModuleCoverage[] = [];
  const totals: CoverageReport["totals"] = {
    cultures: {},
    eras: Object.fromEntries(LENS_ERAS.map((e) => [e.code, 0])),
    styles: {},
    tones: Object.fromEntries(LENS_TONES.map((t) => [t, 0])),
  };
  const sharedPools = new Set(VOCAB_POOL_NAMES);
  const poolOf = (source: string) => source.replace(/\/cultureExtra$/, "");
  /** The module that first counted each shared source: a shared pool is one set of entries however many modules read it. */
  const claimed = new Map<string, string>();
  const ownWords = new Map<string, { module: string; source: string; entries: number }>();

  for (const adapter of adapters) {
    const rows = adapter.rows();
    modules.push(moduleCoverage(adapter, rows));
    for (const row of rows) {
      const shared = sharedPools.has(poolOf(row.source));
      if (shared) {
        const owner = claimed.get(row.source);
        if (owner !== undefined && owner !== adapter.module) continue;
        claimed.set(row.source, adapter.module);
      }
      for (const culture of row.cultures ?? []) {
        totals.cultures[culture] ??= { words: 0, shapes: 0 };
        add(totals.cultures[culture], row);
      }
      for (const era of row.eras ?? []) totals.eras[era] = (totals.eras[era] ?? 0) + row.n;
      for (const style of row.cultures ? [] : row.styles ?? []) {
        if (!TARGET_STYLES.includes(style)) continue;
        totals.styles[style] ??= { words: 0, shapes: 0 };
        add(totals.styles[style], row);
      }
      for (const tone of row.tones ?? []) totals.tones[tone] = (totals.tones[tone] ?? 0) + row.n;
      if (row.type === "word" && !shared && !row.notPool) {
        const id = `${adapter.module}|${row.source}`;
        const found = ownWords.get(id) ?? { module: adapter.module, source: row.source, entries: 0 };
        found.entries += row.n;
        ownWords.set(id, found);
      }
    }
  }

  // §6.3: a pool or list under the minimum, unless exempt. A shared pool counts once, by its own entries.
  const minimum = LENS_TARGETS.pool;
  const thinPools: ThinPool[] = [];
  for (const pool of VOCAB_POOL_NAMES) {
    const entries = poolEntryCount(pool);
    if (entries < minimum && !poolExemption(pool)) thinPools.push({ pool, entries, minimum });
  }
  for (const { module, source, entries } of ownWords.values()) {
    if (entries < minimum && !poolExemption(source)) thinPools.push({ pool: source, module, entries, minimum });
  }
  thinPools.sort((a, b) => a.entries - b.entries || a.pool.localeCompare(b.pool) || (a.module ?? "").localeCompare(b.module ?? ""));

  const have = new Set(adapters.map((x) => x.module));
  return { modules, totals, thinPools, withoutAdapter: COVERAGE_MODULES.filter((m) => !have.has(m)) };
}

/** Style tables brief §3: whether a style cell misses its module total, a main kind or (where the module offers tones) a tone. */
export function styleShort(mainKinds: readonly string[], cell: StyleCell, offersTones: boolean): boolean {
  const t = LENS_TARGETS.style;
  if (cell.words < t.words || cell.shapes < t.shapes) return true;
  if (mainKinds.some((k) => (cell.kinds?.[k]?.words ?? 0) < t.kindWords || (cell.kinds?.[k]?.shapes ?? 0) < t.kindShapes)) return true;
  return offersTones && LENS_TARGETS.toneKeys.some((tone) => (cell.tones?.[tone] ?? 0) < t.tone);
}

const STYLE_MAIN_KINDS = (lensDeferred as unknown as { styleMainKinds: Record<string, string[]> }).styleMainKinds;
/** Batch 7b: a style's own main kinds in a module where one of the usual three is not offered in its world (no thieves in science fiction). */
const STYLE_MAIN_KINDS_BY = (lensDeferred as unknown as { styleMainKindsBy: Record<string, Record<string, string[]>> }).styleMainKindsBy;
export const mainKindsOf = (style: string, module: string): string[] => STYLE_MAIN_KINDS_BY[style]?.[module] ?? STYLE_MAIN_KINDS[module] ?? [];
const STYLE_KINDLESS = (lensDeferred as unknown as { styleKindless: string[] }).styleKindless;
const STYLE_NOT_OFFERED = (lensDeferred as unknown as { styleNotOffered: Record<string, Record<string, string>> }).styleNotOffered;

/** The styles with targets (style tables brief §3). */
export const TARGET_STYLES: readonly string[] = LENS_STYLES.map((s) => s.key).filter((k) => k !== "realistic" && k !== "low-fantasy");
const STYLE_DEFERRED = (lensDeferred as unknown as { deferred: { styleCells: Record<string, string> } }).deferred.styleCells;
const DEFERRED = (lensDeferred as unknown as { deferred: { styles: { modules: string[]; cultures: string[] } } }).deferred.styles;
/** Brief 6c: a module a culture has no content for, because its land has none (`coverageExempt` in lens.json). */
const COVERAGE_EXEMPT = (lensDeferred as unknown as { coverageExempt: Record<string, { cultures: string[] } | string> }).coverageExempt as Record<string, { cultures: string[] }>;
const SENSITIVE_SHORT = (lensDeferred as unknown as { coverageSensitive: { cells: Record<string, string[]> } }).coverageSensitive.cells;
/** Brief 6c: cells not held to their target by design (`coverageByDesign` in lens.json). */
const BY_DESIGN = (lensDeferred as unknown as { coverageByDesign: Record<string, { cultures: string[] } | string> }).coverageByDesign as Record<string, { cultures: string[] }>;
