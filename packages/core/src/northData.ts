// Northern Europe tables brief, batch 5a: the batch's own data (scripts/tables/source/north5a.json, written by
// scripts/make-north5a.mjs) and the merges the engines and coverage adapters share. No Obsidian imports.

import lensData from "./data/lens.json";
import { MIX_HALF_WEIGHT, MIX_HALVES } from "./tier6a";
import { NORTH_FILE as north, signatureShareFactor } from "./tableData";
import { NORTH5B_FILE as north5b } from "./tableData";

type Row = Record<string, number>;
type Rows = Record<string, Row>;

export interface NorthSection {
  /** Culture shapes and fixed whole names of the batch's cultures, in the module's own shape format. */
  cultureShapes: Record<string, unknown>[];
  /** Region columns added to the existing region tags (the nine new codes, 0 unless the word fits). */
  regionColumns: Rows;
  /** New region tags: a word's weight in each of the 21 regions. */
  regionTags: Rows;
  /** A region tag drawn only for these module cultures (the British dialect words keep the rule they had). */
  regionTagFor: Record<string, string[]>;
  /** Weight rows for the batch's cultures (`of`, `dir`, `col`…). */
  cultureMult: Record<string, Record<string, number>>;
  homeland: Record<string, string>;
}

interface NorthData {
  vocab: { pools: Record<string, { entries?: Record<string, unknown>[]; cultureExtra?: Record<string, Record<string, unknown>[]> }> };
  wilds: NorthSection;
  waters: NorthSection;
  routes: { cultureShapes: Record<string, unknown>[]; regionColumns: Rows; regions: Rows };
  deities: { styles: Record<string, Record<string, unknown>> };
}

export const NORTH = north as unknown as NorthData & { nounPools: string[] };

// ── Brief 5a §11.3: the culture shows ───────────────────────────────────────

/** The share of a kind's draws the signature frames of a core culture (or Celtic) take. */
export const SIGNATURE_SHARE = (lensData as unknown as { shares: { signature: number; region: number } }).shares.signature;
/** Brief 6a §9.3: the share of own-shape draws that a core-depth culture's own entries take (60%), and the mixes' (Celtic's 40%). */
const SHARES = (lensData as unknown as { shares: { signature: number; signatureMix: number; mixes: string[]; legacy: Record<string, number>; module: Record<string, number | { share: number; except?: string[]; only?: string[] } | { share: number; except?: string[]; only?: string[] }[]> } }).shares;
/** Sibling-distinctness brief: the weight a culture gives the table it shares with a sibling (lens.json `shares.legacy`); its own entries take the rest. */
export const legacyWeightOf = (culture: string | undefined): number | undefined => (culture && !culture.startsWith("$") ? SHARES.legacy[culture] : undefined);
/** Sibling-distinctness brief: a signature shape of the culture's own; one shared with its siblings (the Celtic tables) is the legacy table, not the culture's. */
export const isOwnSig = (shape: unknown, culture: string | undefined): boolean => {
  const s = shape as { sig?: boolean; c?: string[]; culture?: string };
  if (!s.sig) return false;
  if (legacyWeightOf(culture) === undefined || (s.culture === undefined && s.c === undefined)) return true;
  return s.culture === culture || (Array.isArray(s.c) && s.c.length === 1 && s.c[0] === culture);
};
/**
 * Sibling-distinctness brief: where a culture has its own shapes in some kinds of a module, the kinds it has none in (they read the shared table) are drawn at its legacy weight
 * (lens.json `shares.legacy`), so that two cultures reading one table show their own names and not the table's.
 */
export function weighLegacyKinds(kinds: [string, number][], hasOwn: (kind: string) => boolean, culture: string | undefined): [string, number][] {
  const legacy = legacyWeightOf(culture);
  if (legacy === undefined || !kinds.some(([k]) => hasOwn(k))) return kinds;
  return kinds.map(([k, w]): [string, number] => [k, hasOwn(k) ? w : w * legacy]);
}
export const signatureShareFor = (culture: string | undefined, module?: string): number => {
  if (culture && SHARES.mixes.includes(culture)) return SHARES.signatureMix;
  const legacy = legacyWeightOf(culture);
  const base = legacy === undefined ? SHARES.signature : 1 - legacy;
  const entry = module && !module.startsWith("$") ? SHARES.module[module] : undefined;
  const applies = (e: { share: number; except?: string[]; only?: string[] }): number => (culture && (e.except?.includes(culture) || (e.only && !e.only.includes(culture))) ? 0 : e.share);
  const floor = entry === undefined ? 0 : typeof entry === "number" ? entry : Array.isArray(entry) ? Math.max(...entry.map(applies)) : applies(entry);
  return Math.max(base, floor);
};
/** Part A §1: a culture that shares a legacy table has its own stream for its replacements, so that the nations don't replace the same positions of the same batch. */
const SALTED = ["welsh", "scottish", "irish", "cornish", "scandinavian"];
export function cultureSalt(culture: string | undefined): number {
  if (!culture || !SALTED.includes(culture)) return 0;
  let h = 2166136261;
  for (const ch of culture) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}
/** Brief 5b §12.1: the share of a module's own-shape draws that region-weighted shapes take when a region is chosen. */
export const REGION_SHARE = (lensData as unknown as { shares: { signature: number; region: number } }).shares.region;

/**
 * §11.3: scale the signature plans (the batch's own, `sig`) so they hold `SIGNATURE_SHARE` of the total weight, as the weights stand
 * once era, fantastic, region and tone are applied, against the plain (non-regional) shapes. Nothing changes when a culture has none or when only they are left.
 */
export function balanceSignature<T>(plans: [T, number][], isSig: (p: T) => boolean, isRegional: (p: T) => boolean = () => false, culture?: string, module?: string): [T, number][] {
  let sig = 0;
  let rest = 0;
  // A shape that belongs to a region (fell and dale words, the Corpse Road) keeps its own weight on top: the share is of the plain shapes.
  for (const [p, w] of plans) if (isSig(p)) sig += w; else if (!isRegional(p)) rest += w;
  if (sig <= 0 || rest <= 0) return plans;
  const share = signatureShareFor(culture, module) * signatureShareFactor(module);
  const k = (share / (1 - share)) * (rest / sig);
  return plans.map(([p, w]): [T, number] => [p, isSig(p) ? w * k : w]);
}

/** Brief 5b §12.1: regions with no landscape of a module (their draws fall back to the culture's own). */
const REGION_EXEMPT = (lensData as unknown as { regionExempt: Record<string, string[]> }).regionExempt;
/**
 * Brief 5b §12.1: the batch's seed for a chosen region. The same seed gives different names in different regions, so that
 * a roll that lands on a shape in one region doesn't land on the same shape in all of them. A cell with no landscape of its
 * own (exempt) keeps the plain seed.
 */
export function regionSeed(seed: number, region: string | undefined, module: string): number {
  if (!region || (REGION_EXEMPT[module] ?? []).includes(region)) return seed;
  let h = 2166136261;
  for (const ch of region) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (seed ^ h) >>> 0;
}

/** Tests: called with each region balance made (module, culture, region, the live regional plans, all live plans). */
let regionProbe: ((info: { regional: number; total: number }) => void) | undefined;
export const setRegionProbe = (fn: typeof regionProbe): void => { regionProbe = fn; };

/**
 * Brief 5b §12.1: when a region is chosen, the plans weighted for it (`isRegional`) hold `REGION_SHARE` of the total weight, as the weights stand.
 * Nothing changes when none are live or when only they are.
 */
export function balanceRegion<T>(plans: [T, number][], isRegional: (p: T) => boolean): [T, number][] {
  let reg = 0;
  let rest = 0;
  let n = 0;
  for (const [p, w] of plans) if (isRegional(p)) { reg += w; n++; } else rest += w;
  regionProbe?.({ regional: n, total: plans.length });
  if (reg <= 0 || rest <= 0) return plans;
  const k = (REGION_SHARE / (1 - REGION_SHARE)) * (rest / reg);
  return plans.map(([p, w]): [T, number] => [p, isRegional(p) ? w * k : w]);
}

/** Whether a region tag is weighted for the chosen region: its row gives the region a weight of 1 or more. */
export const regionWeighted = (rows: Record<string, Record<string, number>>, tag: string | undefined, region: string | undefined): boolean => !!tag && !!region && (rows[tag]?.[region] ?? 0) >= 1;

// ── §11.3: no noun twice in a batch ─────────────────────────────────────────

let nounPools: Set<string> | undefined;
/** Built on first use: reading `NORTH` at import would build the tables when the plugin loads. */
const NOUN_POOLS = { has: (pool: string): boolean => (nounPools ??= new Set<string>([...NORTH.nounPools, ...((north5b as unknown as { nounPools?: string[] }).nounPools ?? [])])).has(pool) };
const NOUN_USE = new WeakMap<object, Map<string, number>>();
const NOUN_LIMIT = 2;

/** Whether the pool is one of a culture's own noun lists. */
export const isNounPool = (pool: string): boolean => NOUN_POOLS.has(pool);

/** §11.3: a pool's entries without the nouns already used twice in this batch (the stream is the batch's); all of them when none would be left. */
export function freshNouns<E extends { w: string }>(batch: object, pool: string, items: [E, number][]): [E, number][] {
  if (!NOUN_POOLS.has(pool)) return items;
  const used = NOUN_USE.get(batch);
  if (!used) return items;
  const kept = items.filter(([e]) => (used.get(e.w.toLowerCase()) ?? 0) < NOUN_LIMIT);
  return kept.length > 0 ? kept : items;
}

/** §11.3: note a noun drawn from a pool in this batch. */
export function noteNoun(batch: object, pool: string, word: string): void {
  if (!NOUN_POOLS.has(pool)) return;
  let used = NOUN_USE.get(batch);
  if (!used) NOUN_USE.set(batch, (used = new Map()));
  used.set(word.toLowerCase(), (used.get(word.toLowerCase()) ?? 0) + 1);
}

/** A region table with the batch's columns added to its rows and its own rows added. */
export function mergeRegionColumns(base: Rows, columns: Rows | undefined, extra: Rows | undefined): Rows {
  const out: Rows = {};
  for (const [tag, row] of Object.entries(base)) out[tag] = { ...row, ...(columns?.[tag] ?? {}) };
  for (const [tag, row] of Object.entries(extra ?? {})) out[tag] = { ...(out[tag] ?? {}), ...row };
  return out;
}

/** Northern Europe brief 5a §11.6: the plain word for a narrow valley reads "Combe" for Welsh and Cornish (wherever chosen) and in WAL and COR; "Glen" stays for Scottish, Irish and the north. */
export function combeFor(text: string, culture: string, region?: string): string {
  return culture === "welsh" || culture === "cornish" || region === "WAL" || region === "COR" ? text.replace(/\bGlen\b/g, "Combe") : text;
}

/** Celtic is a mix (§3.2): each nation's signature entries at a quarter weight. */
export const CELTIC_MIX = ["welsh", "scottish", "irish", "cornish"];
export const CELTIC_MIX_WEIGHT = 0.25;

/** The culture shapes a culture draws: its own (`culture`, or a `c` list of its keys), and for Celtic each nation's at a quarter weight. */
export function shapesOf<T extends { culture?: string; c?: string[]; w: number }>(list: readonly T[], key: string): T[] {
  const out: T[] = [];
  for (const s of list) {
    if (s.culture === key || (!s.culture && s.c?.includes(key))) out.push(s);
    else if (key === "celtic" && s.culture && CELTIC_MIX.includes(s.culture)) out.push({ ...s, w: s.w * CELTIC_MIX_WEIGHT });
    // Brief 6a §2: a mix also draws both halves' shapes at half weight.
    else if (MIX_HALVES[key] && s.culture && MIX_HALVES[key].includes(s.culture)) out.push({ ...s, w: s.w * MIX_HALF_WEIGHT });
  }
  return out;
}
