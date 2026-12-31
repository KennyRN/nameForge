// Northern Europe tables brief, batch 5c: the batch's own data (packages/core/src/data/north5c.json, written by scripts/make-north5c.mjs) and what the
// engines and coverage adapters share: the signature names of the seven core cultures and Celtic in the group families, tribes and kin
// groups, the bynames modules, realms, peoples and tongues, ships, aircraft and land vehicles. A culture's own frames take
// `SIGNATURE_SHARE` of a batch's names (§11.3); the rest come from the module's own draw. No Obsidian imports.

import { type Fantastic, isStyled, markedStyles, STYLE_LAYER, styleForEras } from "./styleLayer";
import { hashText } from "./sixD";
import north from "./data/north5c.json";
import north5d from "./data/north5d.json";
import north7b from "./data/north7b.json";
import { mulberry32 } from "./markov";
import { cultureSalt, signatureShareFor } from "./northData";
import { containsRealGroup, isRealGroup } from "./realPlaces";
import { MIX_HALVES, MIX_HALF_WEIGHT, TIER6A_KEYS, TIER6A_LABELS } from "./tier6a";

/** A frame: its pattern, its weight, its tag (an era span and/or "*" for a fantastic frame; "" for none) and, for a frame of one kind of the module (a month, a festival), that kind (5d §14.3). */
type Frame = [string, number] | [string, number, string] | [string, number, string, string];
interface CultureContent {
  /** The three lists of nouns, one per kind of the module. */
  n: string[][];
  /** 5d §14: each noun's tag, parallel to `n`: eras ("AN-EM", "ST-MO", "MO") and a trailing "*" for a fantastic word; "" when it has none. */
  nt?: string[][];
  /** 5d §14.2: the culture's ranks as pairs, man's form first (`{R}` in a frame); where a rank has no woman's form the woman is "Lady". */
  r?: [string, string][];
  /** The culture's adjectives. */
  a: string[];
  f: Frame[];
}
interface ModuleContent {
  kinds: string[];
  cultures: Record<string, CultureContent>;
}
interface North5c {
  modules: Record<string, ModuleContent>;
  native: Record<string, Record<string, string[]>>;
}

// 5d §14.3: the batch's own data sits beside 5c's; one reader serves both. Style tables batch 7b adds the three future modules (stars and space, hyperspace charts, spacecraft).
export const NORTH5C = { modules: { ...(north as unknown as North5c).modules, ...(north5d as unknown as North5c).modules, ...(north7b as unknown as North5c).modules }, native: (north as unknown as North5c).native } as North5c;

/** The seven core cultures of the batch and Celtic. */
export const CORE_5C = ["english", "welsh", "scottish", "irish", "cornish", "norse", "scandinavian", "german"] as const;
/** The traditions whose own group families the groups engine draws (the core cultures and, from brief 6a, the batch's: a stored celtic or germanic tradition keeps its old draw). */
/** Brief 6b: the old tribal traditions `arabian` and `westAfrican` read the content of the cultures they became (the Arabic and Persian mix; West African). */
const TRADITION_ALIAS: Readonly<Record<string, string>> = { arabian: "arabic-persian", westAfrican: "west-african" };
export const GROUP_OWN_TRADITIONS: readonly string[] = [...CORE_5C, ...TIER6A_KEYS, ...Object.keys(TRADITION_ALIAS), "anglo-saxon", "norman-british"];
/** The four Celtic nations, drawn at a quarter weight inside Celtic (§3.2). */
export const CELTIC_NATIONS = ["welsh", "scottish", "irish", "cornish"] as const;
export const CELTIC_5C_WEIGHT = 0.25;

/** The content key a module culture key (or a tribal tradition key) reads: the two Englishes read `english`. */
export function contentKey(culture: string | undefined): string | undefined {
  if (!culture) return undefined;
  if (culture === "norman-british") return "english";
  if (TRADITION_ALIAS[culture]) return TRADITION_ALIAS[culture];
  return culture === "celtic" || culture === "anglo-saxon" || (CORE_5C as readonly string[]).includes(culture) || TIER6A_KEYS.includes(culture) ? culture : undefined;
}

/** Whether a module has signature content for a culture. */
export const hasSignature = (module: string, culture: string | undefined): boolean => {
  const key = contentKey(culture);
  return !!key && !!NORTH5C.modules[module]?.cultures[key];
};

/** Every (culture, content) pair a chosen culture draws: its own, and for Celtic each nation's at a quarter weight. */
function sources(module: string, key: string): { content: CultureContent; weight: number }[] {
  const m = NORTH5C.modules[module];
  if (!m) return [];
  const own = m.cultures[key];
  if (!own) return [];
  // Brief 6a §2: a mix draws its own entries and both halves' at half weight each.
  if (MIX_HALVES[key]) return [{ content: own, weight: 1 }, ...MIX_HALVES[key].flatMap((k) => (m.cultures[k] ? [{ content: m.cultures[k], weight: MIX_HALF_WEIGHT }] : []))];
  if (key !== "celtic") return [{ content: own, weight: 1 }];
  return [{ content: own, weight: 1 }, ...CELTIC_NATIONS.map((k) => ({ content: m.cultures[k], weight: CELTIC_5C_WEIGHT }))];
}

const OWNERS = new Map<string, Map<string, string[]>>();
/** The cultures of a roster that hold a noun in their own lists for a module, by the noun (style tables brief §6.2: the first claim on a name made of that noun alone). */
export function signatureOwners(module: string, roster: readonly string[]): Map<string, string[]> {
  let found = OWNERS.get(module);
  if (!found) {
    OWNERS.set(module, (found = new Map()));
    for (const culture of roster) {
      const key = contentKey(culture);
      const words = new Set(key ? sources(module, key).flatMap(({ content }) => content.n.flat()) : []);
      for (const w of words) found.set(w, [...(found.get(w) ?? []), culture]);
    }
  }
  return found;
}

/** What a name is drawn for (5d §14.1): the eras it may sit in, whether the setting is fantastic, and the bearer's sex (for a rank). */
export interface DrawCtx {
  /** 5d §14.3: the kind of name drawn (a calendar's month or festival, a sky's constellation): a frame written for one kind is drawn only for it. */
  kind?: string;
  eras?: readonly string[];
  fantastic?: Fantastic;
  /** Style tables brief §2: a draw with no style of its own to hold to (peoples, tribes, supernatural courts), which takes every fantastic word. */
  anyStyle?: boolean;
  sex?: "male" | "female";
  /** Second-tier brief §16: a word this name may not hold ("Standing Stone"). Another from the same list stands in for it, chosen without a draw, so nothing else moves. */
  unfit?: (word: string) => boolean;
  /** Set with `unfit`: whether a mended name can't be used (the batch has it already), so the next word of the same list is tried. */
  clash?: (name: string) => boolean;
}
const ERA_ORDER = ["AN", "MD", "EM", "ST", "MO", "NF", "IS"];
const tagCache = new Map<string, { eras: string[] | null; h: boolean }>();
/** A tag read: its eras (null for any) and whether it is a fantastic word. */
export function readTag(tag: string | undefined): { eras: string[] | null; h: boolean } {
  const key = tag ?? "";
  let r = tagCache.get(key);
  if (!r) {
    const h = key.endsWith("*");
    const span = h ? key.slice(0, -1) : key;
    let eras: string[] | null = null;
    if (span) {
      const m = span.match(/^([A-Z]{2})(?:-([A-Z]{2}))?$/);
      if (m) {
        const from = ERA_ORDER.indexOf(m[1]);
        const to = m[2] ? ERA_ORDER.indexOf(m[2]) : from;
        eras = ERA_ORDER.slice(from, to + 1);
      }
    }
    r = { eras, h };
    tagCache.set(key, r);
  }
  return r;
}
/** The one style a context draws, where it has eras to say it; none for a draw that takes every style's words (`anyStyle`). */
const contextStyle = (ctx: DrawCtx | undefined): string | undefined => (ctx?.fantastic && !ctx.anyStyle ? styleForEras(ctx.eras, ctx.fantastic) : undefined);
/** Whether a tagged entry may be drawn in a context: a fantastic one only in a fantastic setting of one of its styles, an era one only where its eras meet the context's (unknown eras filter nothing). */
export function tagOk(tag: string | undefined, ctx: DrawCtx | undefined, word = ""): boolean {
  if (!tag) return true;
  const t = readTag(tag);
  if (t.h && !ctx?.fantastic) return false;
  const style = contextStyle(ctx);
  if (t.h && style && !markedStyles(word, t.eras).includes(style)) return false;
  if (t.eras && ctx?.eras && ctx.eras.length > 0 && !t.eras.some((e) => ctx.eras!.includes(e))) return false;
  return true;
}
/** The eras a genre reads as, for the modules whose engine has no era of its own (5d §14.1). */
export const GENRE_ERAS: Readonly<Record<string, readonly string[]>> = { fantasy: ["AN", "MD", "EM"], steam: ["ST"], modern: ["ST", "MO"], scifi: ["NF", "IS"] };
/** The rank of a pair for a sex. */
const rankOf = (pair: [string, string], sex: "male" | "female"): string => (sex === "female" ? pair[1] : pair[0]);
/** `{Graf/Graefin}` in a native form: the man's and the woman's. */
export function resolveSexed(text: string, sex: "male" | "female"): string {
  return text.replace(/\{([^{}/]+)\/([^{}/]+)\}/g, (_m, a: string, b: string) => (sex === "female" ? b : a));
}

const pick = <T>(list: readonly T[], rng: () => number): T => list[Math.min(list.length - 1, Math.floor(rng() * list.length))];
function pickWeighted<T>(items: readonly [T, number][], rng: () => number): T {
  let total = 0;
  for (const [, w] of items) total += w;
  let r = rng() * total;
  for (const [item, w] of items) {
    r -= w;
    if (r <= 0) return item;
  }
  return items[items.length - 1][0];
}

/** Brief 5a §11.3: a noun appears at most twice in a batch. */
const NOUN_LIMIT = 2;

/** A drawer of signature names for one module and culture, one per batch (it remembers the nouns it has used). */
export function signatureDrawer(module: string, culture: string | undefined, frameFilter?: (pattern: string) => boolean, capitalise = true): ((rng: () => number, ctx?: DrawCtx) => string | undefined) | undefined {
  const key = contentKey(culture);
  if (!key) return undefined;
  const parts = sources(module, key).map((p) => ({ ...p, content: { ...p.content, f: frameFilter ? p.content.f.filter(([f]) => frameFilter(f)) : p.content.f } })).filter((p) => p.content.f.length > 0);
  if (parts.length === 0) return undefined;
  const used = new Map<string, number>();
  let mended = 0;
  return (rng, ctx) => {
    for (let attempt = 0; attempt < 12; attempt++) {
      const { content } = pickWeighted(parts.map((p) => [p, p.weight] as [typeof p, number]), rng);
      // 5d §14.1: a fantastic frame only where the setting is fantastic.
      const frames = content.f.filter((f) => tagOk(f[2], ctx, f[0]) && (!f[3] || !ctx?.kind || f[3] === ctx.kind));
      if (frames.length === 0) continue;
      const frame = pickWeighted(frames.map((f) => [f[0], f[1]] as [string, number]), rng);
      const chosen: string[] = [];
      let failed = false;
      // A mended slot is left open until the whole name is known, so that another word of the same list can be tried in it.
      let repair: { fit: string[]; chosen: number; at: number } | undefined;
      // Second pass (brief §12 §6): a compound frame ("{N1}{N0}") joins its words as one ("Stormwarden"); a second word of its own ("Sky Father") stands apart.
      const joined = (word: string, at: number): string => (at > 0 && frame[at - 1] === "}" ? (word.includes(" ") ? ` ${word}` : word.charAt(0).toLowerCase() + word.slice(1)) : word);
      const drawn = frame.replace(/\{(N[012]|A|R)\}/g, (_m, slot: string, at: number) => {
        if (slot === "R") {
          const pairs = content.r ?? [];
          if (pairs.length === 0) {
            failed = true;
            return "";
          }
          return rankOf(pick(pairs, rng), ctx?.sex ?? (rng() < 0.5 ? "female" : "male"));
        }
        if (slot === "A") {
          const word = pick(content.a, rng);
          chosen.push(word);
          return joined(word, at);
        }
        const i = Number(slot[1]);
        const list = content.n[i];
        const tags = content.nt?.[i];
        const ok = list.filter((w, j) => tagOk(tags?.[j], ctx, w));
        const fresh = ok.filter((w) => (used.get(w) ?? 0) < NOUN_LIMIT);
        const pool = fresh.length ? fresh : ok;
        if (pool.length === 0) {
          failed = true;
          return "";
        }
        // Style tables brief §2: the culture route weighs the style's own words ×wordBoost.
        const styled = contextStyle(ctx) ? pool.flatMap((w) => Array<string>(readTag(tags?.[list.indexOf(w)]).h ? STYLE_LAYER.wordBoost : 1).fill(w)) : pool;
        let word = pick(styled, rng);
        if (ctx?.unfit?.(word)) {
          // The same kind of list (a land word stays a land word); a list with nothing fit gives no name.
          const fit = pool.filter((w) => !ctx.unfit!(w) && !chosen.includes(w));
          if (fit.length === 0) {
            failed = true;
            return "";
          }
          const start = hashText(`${culture}|${frame}|${chosen.join(" ")}|${mended++}`) % fit.length;
          repair = { fit: [...fit.slice(start), ...fit.slice(0, start)], chosen: chosen.length, at };
          chosen.push(repair.fit[0]);
          return "\u0000";
        }
        chosen.push(word);
        return joined(word, at);
      });
      const cased = (t: string): string => (capitalise ? t.charAt(0).toUpperCase() + t.slice(1) : t);
      let text = drawn;
      if (repair) {
        const { fit, at } = repair;
        const said = (word: string) => drawn.replace("\u0000", joined(word, at));
        // Trying again here keeps the name's kind: a new try would draw a frame of any kind.
        const found = fit.find((word) => !ctx?.clash?.(cased(said(word)))) ?? fit[0];
        text = said(found);
        chosen[repair.chosen] = found;
      }
      if (failed || text.length > 60) continue;
      for (const w of chosen) used.set(w, (used.get(w) ?? 0) + 1);
      return cased(text);
    }
    return undefined;
  };
}

/**
 * Replaces about `SIGNATURE_SHARE` of a batch's names with the culture's own (§11.3). Names stay unique; a name a module's own
 * check rejects (`allowed`) isn't used. The stream is its own, so the module's draws are the same as before.
 */
export function applySignature<T extends { text: string }>(
  names: T[],
  module: string,
  culture: string | undefined,
  seed: number,
  opts: {
    /** A name a module's own check rejects (or, with the invented link, one with a bracket) isn't used. */
    allowed?: (text: string) => boolean;
    /** How a replaced name is written back (the realms' official and short forms, the vessels' prefix). */
    set?: (n: T, text: string) => T;
    /** The bynames' native forms: the share of replaced names that take one (1 for native, a half for mixed). `all`: every name is a candidate, not just the signature share. */
    native?: { forms: string[]; share: number; all?: boolean };
    /** A name that is left as it is (a registration, a prefix, a pack's). */
    keep?: (n: T) => boolean;
    /** 5d §14.1: what the batch is drawn for (eras, fantastic), and per name (a craft's technology level): the signature words are drawn to fit. */
    ctx?: DrawCtx;
    ctxOf?: (n: T) => DrawCtx | undefined;
    /** 5d §14.1: tribes and kin groups take exactly their share of the names (rounded up) instead of drawing each name's share. */
    quota?: boolean;
    /** Brief 6d A2: a name that is always replaced (a legacy fixed name this culture may not give); it takes no share draw. */
    force?: (n: T) => boolean;
  } = {},
): T[] {
  const draw = signatureDrawer(module, culture);
  if (!draw || names.length === 0) return names;
  const extra = opts.allowed ?? (() => true);
  // Brief 5c §13.4: no well-known real group, realm, craft or object.
  // Brief 6a: and a name never repeats a word of its own ("Kingdom of the Plains of the Red Plains").
  const repeats = (text: string): boolean => {
    const content = text.split(" ").filter((w) => !/^(of|the|and|for|in|at|by|on|to|from)$/i.test(w) && !w.startsWith("[")).map((w) => w.toLowerCase().replace(/'s?$/, "").replace(/s$/, ""));
    return new Set(content).size !== content.length;
  };
  // Second pass (brief §12 §6): a realm is not a realm of a realm ("Province of Sultanate of the Lowlands").
  const FORM = /(^|[^A-Za-z])(Kingdom|Empire|Province|Sultanate|Emirate|Caliphate|Khanate|Khaganate|Duchy|Dukedom|Principality|Realm|Domain|Federation|Republic|Confederation|County|Lordship|Imamate|Chiefdom|Colony|Protectorate|Union|League|Horde|Beylic|Satrapy|Governorate|Khedivate|Commonwealth|Viceroyalty|Captaincy|Marquisate|Banner)(?=$|[^A-Za-z])/g;
  const nested = (text: string): boolean => module === "realms" && (text.match(FORM)?.length ?? 0) > 1;
  const allowed = (text: string) => !nested(text) && !isRealGroup(text) && !containsRealGroup(text) && !(module === "realms" && repeats(text)) && extra(text);
  const set = opts.set ?? ((n: T, text: string): T => ({ ...n, text }));
  const share = signatureShareFor(culture, module);
  const rng = mulberry32((seed ^ 0x5c5c5c5c ^ cultureSalt(culture)) >>> 0);
  const seen = new Set(names.map((n) => n.text.toLowerCase()));
  // Tribes: exactly ceil(share × batch) names, at positions the stream picks (a batch of five shows two, not "about two").
  let chosen: Set<number> | undefined;
  if (opts.quota) {
    const idx = names.map((_n, i) => i).filter((i) => !opts.keep?.(names[i]));
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    chosen = new Set(idx.slice(0, Math.min(idx.length, Math.ceil(names.length * share))));
  }
  return names.map((n, index) => {
    // Style tables brief §2: a name drawn on the style route is never replaced by a culture frame.
    if (opts.keep?.(n) || (isStyled(n) && !opts.force?.(n))) return n;
    const nativeAll = !!opts.native?.all && opts.native.forms.length > 0;
    if (!opts.force?.(n)) {
      if (chosen) {
        if (!chosen.has(index)) return n;
      } else if (!nativeAll && rng() >= share) return n;
    }
    const native = opts.native && opts.native.forms.length > 0 && rng() < opts.native.share;
    const gender = (n as unknown as { gender?: unknown }).gender;
    const sex: "male" | "female" = gender === "male" || gender === "female" ? gender : rng() < 0.5 ? "female" : "male";
    const ctx: DrawCtx = { ...opts.ctx, ...opts.ctxOf?.(n), sex, ...(opts.ctx?.unfit ? { clash: (text: string) => seen.has(text.toLowerCase()) || !allowed(text) } : {}) };
    const tries = opts.force?.(n) ? 30 : 6;
    for (let attempt = 0; attempt < tries; attempt++) {
      const text = native ? resolveSexed(pick(opts.native!.forms, rng), sex) : draw(rng, ctx);
      if (!text || seen.has(text.toLowerCase()) || !allowed(text)) continue;
      seen.add(text.toLowerCase());
      return set(n, text.replace(/(\S) The /g, "$1 the "));
    }
    return n;
  });
}

/** The module's own nouns and frames for a culture, for the coverage adapters: words per kind, and frames. */
export function signatureRows(module: string): { culture: string; kind: string; words: number; frames: number }[] {
  const m = NORTH5C.modules[module];
  if (!m) return [];
  return Object.entries(m.cultures).flatMap(([culture, c]) => [
    ...c.n.map((l, i) => ({ culture, kind: m.kinds[i], words: l.length, frames: 0 })),
    { culture, kind: "frames", words: 0, frames: c.f.length },
  ]);
}

/** Native forms of a bynames module for a culture (language setting native or mixed only). */
export const nativeForms = (module: string, culture: string | undefined): string[] => (culture ? NORTH5C.native[module]?.[culture] ?? [] : []);

/** The six cultures batch 5c adds to the bynames, realms and peoples rosters (they read the legacy keys' tables: `engineAlias`). */
export const NORTH_5C_CULTURES: { key: string; label: string; guide: string }[] = [
  { key: "welsh", label: "Welsh", guide: "" },
  { key: "scottish", label: "Scottish", guide: "" },
  { key: "irish", label: "Irish", guide: "" },
  { key: "cornish", label: "Cornish", guide: "" },
  { key: "scandinavian", label: "Scandinavian", guide: "" },
  { key: "german", label: "German", guide: "" },
  // Brief 6a: the batch's cultures (a module whose own roster has one already keeps its entry: `withKeys`).
  ...TIER6A_KEYS.map((key) => ({ key, label: TIER6A_LABELS[key], guide: "" })),
];
/** A module's roster with the entries of `NORTH_5C_CULTURES` it lacks added (a key it has already is kept as it is). */
export const addNorth5c = <T extends { key: string }>(base: readonly T[], make: (c: { key: string; label: string; guide: string }) => T): T[] => [...base, ...NORTH_5C_CULTURES.filter((c) => !base.some((b) => b.key === c.key)).map(make)];
/** The invented link leaves no bracket in a name. */
export const noBracket = (text: string): boolean => !text.includes("[");
