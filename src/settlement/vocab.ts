// Shared settlement vocabulary (Route names brief §3): the pools in settlement-vocab.json, filtered
// by culture, era and the fantastic switch, and vocabulary packs (`type: vocabulary` notes) that add
// words to them. Route names reads these pools, and every later settlement module will too.
// No Obsidian imports.

import LENS from "../data/lens.json";
import { isHighFantasy } from "../styleFaults";
import { type Fantastic, creatureAllowed, styleAllows, styleFor, styleWords, type StyleRoute } from "../styleLayer";
import { VOCAB_FILE as vocabData } from "../tableData";
import { CELTIC_MIX, CELTIC_MIX_WEIGHT } from "../northData";
import { FILL_KIND, FILL_POOLS, splitFill, MIX_HALF_WEIGHT, MIX_HALVES, OWN_FILL_CULTURES } from "../tier6a";
import { TIER6B_FILLS } from "../tier6aData";
import { creatureWord, creaturesFor, type Habitat } from "../creatures";
import { inCultureGroup, LENS_REGIONS, regionsOfCulture } from "../lens";
import { GROUP_TONES, type GroupTone, hasBannedWord } from "../groups/engine";
import { scaleAllows, type ScaleChoice, type SpaceScale } from "../space/scale";

// ── Data ────────────────────────────────────────────────────────────────────

export type SettlementEra = "AN" | "MD" | "EM" | "ST" | "MO" | "NF" | "IS";

/** §3.1: one word in a pool. */
export interface VocabEntry {
  w: string;
  /** Weight (1). */
  x?: number;
  /** Tone tags. */
  t?: GroupTone[];
  /** Eras where it's used (all). */
  e?: SettlementEra[];
  /** Cultures where it's used (all); `!key` excludes; "british" and "christian" name groups. */
  c?: string[];
  /** Style tables brief §2: the styles that draw a fantastic word. */
  sty?: string[];
  /** false: realistic only. */
  h?: boolean;
  /** Plural, where `pluralOf` would be wrong. */
  pl?: string;
  /** Streets brief §3.1: region codes where the entry is used (British cultures only; all regions). */
  r?: string[];
  /** Region multipliers for the British cultures ("Gate: NTH EMD ×3, EAN ×1.5"). */
  rx?: Record<string, number>;
  /** Route names §4.4: a route region tag on a fixed whole name. */
  rt?: string;
  /** Seas and coasts brief §3.4: a biome tag, weighted by the chosen biome (and the region tag `rt` by region). */
  bt?: string;
  /** Brief 8 §4.4: a colour's register, `plain` or `rich`; rich colours are drawn at `lexicon.richPlaceShare` outside high fantasy and the grand and strange tones. */
  reg?: "plain" | "rich";
  /** Streets brief §7.2: the district functions a fixed district name serves ("any": every one). */
  fn?: string[];
  /** Inns brief §3: themes (rural, urban, maritime, road, magical). */
  th?: string[];
  /** Deities brief §5: the gender a divine figure or kin word is for (m, f, n; unmarked reads as n). */
  g?: "m" | "f" | "n";
  /** Stellar brief §2.4: the space scales the entry is used at (all). */
  sc?: SpaceScale[];
  /** Money brief §5: the value tiers the entry fits (h high, m middle, l low; all three). Other modules ignore it. */
  v?: ValueTier[];
  /** Money brief §7: the familiar English loanword for a culture's translated coin name (`Little Flower` → `Florin`). */
  loan?: string;
  /** Money brief §5: the fixed row of money shapes the entry belongs to; none is a culture's own name. */
  fx?: string;
  /** Money brief §5: a fraction word's move along the tiers (1 lowers one step, -1 raises one). */
  ts?: number;
  /** Time and sky brief §7: the seasons the entry fits (season keys; all when absent). Other modules ignore it. */
  s?: string[];
  /** Time and sky brief §7: the farming-year subset of the season words (the brief's `w: true`). */
  wk?: boolean;
  /** Named things brief §5: the kinds the entry fits (kind keys; all kinds of the pool's module when absent). Other modules ignore it. */
  k?: string[];
}

export type ValueTier = "h" | "m" | "l";
export const VALUE_TIERS: ValueTier[] = ["h", "m", "l"];

export interface VocabPool {
  entries: VocabEntry[];
  /** §3.1: words added for a culture at ×3. */
  cultureExtra?: Record<string, VocabEntry[]>;
}

interface VocabData {
  eras: SettlementEra[];
  cultures: string[];
  /** Money brief §3.2: cultures only the money module offers (they are in `cultures` so packs can tag them). */
  moneyOnly?: string[];
  cultureGroups: Record<string, { cultures: string[]; from?: Record<string, SettlementEra> }>;
  regionTags: string[];
  regions: string[];
  themes: string[];
  pools: Record<string, VocabPool>;
}

/** Northern Europe brief 5a: the batch's own pools (signature words of the cultures in the batch modules) join the shared vocabulary. */
const BASE_VOCAB = vocabData as unknown as VocabData;
export const SETTLEMENT_VOCAB: VocabData = {
  ...BASE_VOCAB,
  regions: [...new Set([...BASE_VOCAB.regions, ...LENS_REGIONS.map((r) => r.code)])],
  // Single tables brief M2: the pools of settlement-vocab.json, north5a.json and north5b.json come from words.json, in the old order.
  pools: BASE_VOCAB.pools,
};
export const VOCAB_ERAS = SETTLEMENT_VOCAB.eras;
/** Money brief §3.2: the four cultures only money and coins offers; no other module's menu lists them. */
export const MONEY_ONLY_CULTURES = SETTLEMENT_VOCAB.moneyOnly ?? [];
/** The 22 cultures every settlement module offers. */
export const VOCAB_CULTURES = SETTLEMENT_VOCAB.cultures.filter((c) => !MONEY_ONLY_CULTURES.includes(c));
/** Every culture a vocabulary pack heading can name, the money-only ones too. */
export const VOCAB_ALL_CULTURES = SETTLEMENT_VOCAB.cultures;
export const VOCAB_CULTURE_GROUPS = Object.keys(SETTLEMENT_VOCAB.cultureGroups);
export const VOCAB_REGION_TAGS = SETTLEMENT_VOCAB.regionTags;
/** Streets brief §3.1: the place-shape region codes. */
export const VOCAB_REGIONS = SETTLEMENT_VOCAB.regions;
/** Inns brief §3: the themes an entry can carry. */
export const VOCAB_THEMES = SETTLEMENT_VOCAB.themes;
/** Every pool name, in file order. */
export const POOL_NAMES = Object.keys(SETTLEMENT_VOCAB.pools);

const eraIndex = (era: SettlementEra) => VOCAB_ERAS.indexOf(era);

/** §4.1: whether a culture belongs to a named group in an era: the lens's, re-exported (the groups live in lens.json). */
export { inCultureGroup } from "../lens";

/** §3.1: whether a `c` list allows a culture: no positive keys is every culture; `!key` excludes. */
export function cultureAllowed(c: readonly string[] | undefined, culture: string, era: SettlementEra): boolean {
  if (!c || c.length === 0) return true;
  const matches = (key: string) => key === culture || inCultureGroup(key, culture, era);
  const positive = c.filter((k) => !k.startsWith("!"));
  if (c.some((k) => k.startsWith("!") && matches(k.slice(1)))) return false;
  return positive.length === 0 || positive.some(matches);
}

/** Where a pool is read: a culture, an era and the fantastic switch. */
export interface VocabWhere {
  culture: string;
  era: SettlementEra;
  fantastic: Fantastic;
  /** Style tables brief §2: the route this name takes; absent reads as the culture's. */
  route?: StyleRoute;
  /** Streets brief §3.1: a region code; only the British cultures read it. */
  region?: string;
  /** Inns brief §3: theme multipliers a module asks for (the inn setting); other modules leave it out. */
  themes?: Record<string, number>;
  /** Stellar brief §2.4: a space scale; entries tagged for other scales are left out. */
  scale?: ScaleChoice;
  /** Brief 6d A1: the biome code of the land or water module asking (see MODULE_BIOME); a fill tagged for other biomes only is left out. */
  biome?: string;
  /** Brief 8 §7.2 (M4B): the state's land dial is set, so a culture's own fills (`own: true`) drop out and the land's words are drawn. */
  noOwn?: boolean;
}

/** Streets brief §3.1: the region a culture reads entries for (British cultures only). */
const regionFor = (where: VocabWhere) => (where.region && (inCultureGroup("british", where.culture, where.era) || regionsOfCulture(where.culture).includes(where.region)) ? where.region : undefined);

/** §3.1: whether an entry is used here (era, culture, fantastic, region). */
export function entryAllowed(e: VocabEntry, where: VocabWhere): boolean {
  if (e.e && !e.e.includes(where.era)) return false;
  if (!styleAllows(e, where)) return false;
  if (where.scale && !scaleAllows(e, where.scale)) return false;
  const region = regionFor(where);
  if (region && e.r && !e.r.includes(region)) return false;
  return cultureAllowed(e.c, where.culture, where.era);
}

/** Streets brief §5.2: an entry's region multiplier here. */
const regionX = (e: VocabEntry, where: VocabWhere) => {
  const region = regionFor(where);
  return region ? e.rx?.[region] ?? 1 : 1;
};

/** Inns brief §3: an entry's theme multiplier here (each of its themes the module asks for). */
const themeX = (e: VocabEntry, where: VocabWhere) => (e.th ?? []).reduce((n, t) => n * (where.themes?.[t] ?? 1), 1);

// ── Merged vocabularies ─────────────────────────────────────────────────────

/** The pools as modules read them: built-in words plus every vocabulary pack's. */
export interface Vocabulary {
  pools: Record<string, VocabPool>;
}

export const BUILT_IN_VOCAB: Vocabulary = { pools: SETTLEMENT_VOCAB.pools };

/** Shared tables brief §8 and §13.1: the creature pools that also read the shared creatures, and the habitats they take. Inns read their own (inns/engine). */
export const CREATURE_POOL_HABITATS: Record<string, Habitat[]> = {
  mtBeast: ["mountain", "sky"],
  fstBeast: ["forest"],
  dsrBeast: ["desert"],
  mrBeast: ["moor"],
  wetBeast: ["water"],
  grsBeast: ["home", "sky"],
  seaMonster: ["sea"],
  seaCreature: ["sea", "water"],
  lakeCreature: ["water"],
  fordBeast: ["water"],
  mythBeast: ["sky", "underground"],
  figureBeast: ["home", "mountain", "forest", "sky"],
};

/** The shared creatures of a culture that live in a pool's habitats, as entries (fantastic worlds only). */
function mythicEntries(name: string, where: VocabWhere): VocabEntry[] {
  const habitats = CREATURE_POOL_HABITATS[name];
  if (!habitats || !where.fantastic) return [];
  const seen = new Set<string>();
  const out: VocabEntry[] = [];
  for (const h of habitats) {
    for (const c of creaturesFor(where.culture, h)) {
      const w = creatureWord(c.name, styleFor(where.era, where.fantastic)).replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
      if (seen.has(w) || !creatureAllowed(c.name, styleFor(where.era, where.fantastic))) continue;
      seen.add(w);
      out.push({ w, t: c.tones } as unknown as VocabEntry);
    }
  }
  return out;
}

/** §3.1: a pool's words here, weighted; the culture's extra words ×3 (a word already there is tripled). */
export function poolEntries(vocab: Vocabulary, name: string, where: VocabWhere): [VocabEntry, number][] {
  const pool = vocab.pools[name];
  if (!pool) throw new Error(`Settlement vocabulary: no pool “${name}”.`);
  const out: [VocabEntry, number][] = [];
  const at = new Map<string, number>();
  const add = (e: VocabEntry, w: number) => {
    const i = at.get(e.w);
    if (i !== undefined) out[i][1] += w;
    else {
      at.set(e.w, out.length);
      out.push([e, w]);
    }
  };
  // Second pass (brief §12 §3): a 6b culture's plant, tree, bird and beast fills are its own lists' words (a mix's, its halves'), never the shared English ones; the fantastic pools stay as they are.
  const kind = FILL_KIND[name];
  const halvesOf = MIX_HALVES[where.culture];
  const ownWords = !where.noOwn && OWN_FILL_CULTURES.includes(where.culture) && FILL_POOLS.includes(name) && !pool.entries.some((e) => e.sty) ? (halvesOf ? halvesOf.flatMap((h) => TIER6B_FILLS[h]?.[kind] ?? []) : TIER6B_FILLS[where.culture]?.[kind] ?? []) : [];
  if (ownWords.length > 0) {
    const fits = (raw: string) => { const { biomes } = splitFill(raw); return !biomes || !where.biome || biomes.includes(where.biome); };
    // A culture with nothing for this biome reads all its words rather than none.
    const drawn = ownWords.filter(fits);
    for (const raw of drawn.length > 0 ? drawn : ownWords) add({ w: splitFill(raw).w }, 1);
  }
  else for (const e of pool.entries) if (entryAllowed(e, where)) add(e, (e.x ?? 1) * regionX(e, where) * themeX(e, where));
  // Northern Europe brief 5a §3.2: Celtic also draws each nation's signature words at a quarter weight.
  if (where.culture === "celtic") {
    for (const e of pool.entries) {
      if (!e.c || !e.c.some((k) => CELTIC_MIX.includes(k)) || at.has(e.w)) continue;
      if (entryAllowed(e, { ...where, culture: e.c.find((k) => CELTIC_MIX.includes(k))! })) add(e, (e.x ?? 1) * CELTIC_MIX_WEIGHT);
    }
  }
  // Brief 6a §2: the mixes draw both halves' signature words at half weight each.
  const halves = MIX_HALVES[where.culture];
  if (halves) {
    for (const e of pool.entries) {
      const half = e.c?.find((k) => halves.includes(k));
      if (!half || at.has(e.w)) continue;
      if (entryAllowed(e, { ...where, culture: half })) add(e, (e.x ?? 1) * MIX_HALF_WEIGHT);
    }
  }
  for (const e of pool.cultureExtra?.[where.culture] ?? []) {
    if (!entryAllowed(e, where)) continue;
    const i = at.get(e.w);
    if (i !== undefined) out[i][1] *= 3;
    else add(e, (e.x ?? 1) * 3);
  }
  // Shared tables brief §8: in a fantastic world the culture's mythic creatures of the pool's habitats join it, unless the pool has the word.
  for (const e of mythicEntries(name, where)) if (!at.has(e.w)) add(e, 1);
  return styleWords(out, where).filter(([, w]) => w > 0);
}

// ── Vocabulary packs (§3.3) ─────────────────────────────────────────────────

export const VOCABULARY_TYPE = "vocabulary";

export function isVocabularyPackContent(content: string): boolean {
  const fm = content.match(/^---\s*\n([\s\S]*?)\n---\s*/);
  return !!fm && new RegExp(`^type:\\s*["']?${VOCABULARY_TYPE}["']?\\s*$`, "m").test(fm[1]);
}

/** Monuments brief §10.5: pools a pack heading may still name; the section is ignored with a notice. */
const RETIRED_POOLS = ["buildingWord:monument", "buildingFixed:monument"];

export interface VocabPackSection {
  pool: string;
  culture?: string;
  era?: SettlementEra;
  region?: string;
  entries: VocabEntry[];
}

/** Money brief §5: the pools that read `[loan]` and `(h)`, `(m)`, `(l)` in a pack line. */
const isMoneyPool = (pool: string) => pool.startsWith("moneyFixed:") || MONEY_WORD_POOLS.includes(pool);
/** Time and sky brief §7: the pools whose pack lines may carry season tags in round brackets. */
const SEASON_POOLS = ["seasonWord", "workWord"];
/** Named things brief §5: the pools whose pack lines may carry kind tags in round brackets, and the kinds they name. */
const THING_POOLS = ["thingObject", "deedTarget", "deedVerb", "thingAgent", "kenningSecond", "thingBodyPart"];
export const THING_KINDS = ["sword", "axe", "spear", "bow", "mace", "knife", "shield", "armour", "gun", "cannon", "crown", "ring", "jewel", "torc", "cup", "instrument", "sceptre", "banner", "seat", "bell", "relic", "mirror", "chronicle", "lay", "law", "holy", "lore", "grimoire", "paper", "log"];
export const SEASON_KEYS = ["spring", "summer", "autumn", "winter", "thaw", "rain", "monsoon", "flood", "drought", "harvest", "storm", "frost"];
const MONEY_WORD_POOLS = ["coinMetal", "coinWord", "coinEmblem", "coinFraction", "coinShapeWord", "earlyMoney", "goodsMoney", "paperWord", "tokenWord", "unitWord", "moneyNickname", "sfMoney"];

/** §3.3: a pack line: `- word`, then ` ×n`, ` (tone, tone)` and (Inns brief §3) ` [theme]`, in any order.
 * In the money pools (Money brief §5) the brackets hold a loan form and the round brackets may hold tiers. */
function parseLine(text: string, pool = ""): VocabEntry | undefined {
  const money = isMoneyPool(pool);
  let rest = text.trim();
  let x: number | undefined;
  let t: GroupTone[] | undefined;
  let th: string[] | undefined;
  let loan: string | undefined;
  let v: ValueTier[] | undefined;
  let seasons: string[] | undefined;
  let kinds: string[] | undefined;
  for (let i = 0; i < 3; i++) {
    const themes = rest.match(/\s*\[([^[\]]*)\]$/);
    if (themes && money && loan === undefined) {
      loan = themes[1].trim();
      rest = rest.slice(0, themes.index).trim();
      continue;
    }
    if (themes && !money && th === undefined) {
      th = themes[1].split(/[,\s]+/).map((x) => x.trim().toLowerCase()).filter((x) => VOCAB_THEMES.includes(x));
      rest = rest.slice(0, themes.index).trim();
      continue;
    }
    const weight = rest.match(/\s*×\s*(\d+(?:\.\d+)?)$/);
    if (weight && x === undefined) {
      x = parseFloat(weight[1]);
      rest = rest.slice(0, weight.index).trim();
      continue;
    }
    const tones = rest.match(/\s*\(([^()]*)\)$/);
    if (tones && t === undefined) {
      const words = tones[1].split(/[,\s]+/).map((s) => s.trim().toLowerCase());
      t = words.filter((s): s is GroupTone => (GROUP_TONES as string[]).includes(s));
      if (money) v = words.filter((s): s is ValueTier => (VALUE_TIERS as string[]).includes(s));
      if (SEASON_POOLS.includes(pool)) seasons = words.filter((s) => SEASON_KEYS.includes(s));
      if (THING_POOLS.includes(pool)) kinds = words.filter((s) => THING_KINDS.includes(s));
      rest = rest.slice(0, tones.index).trim();
    }
  }
  if (!rest) return undefined;
  return {
    w: rest,
    ...(x !== undefined ? { x } : {}),
    ...(t && t.length > 0 ? { t } : {}),
    ...(th && th.length > 0 ? { th } : {}),
    ...(v && v.length > 0 ? { v } : {}),
    ...(loan ? { loan } : {}),
    ...(seasons && seasons.length > 0 ? { s: seasons } : {}),
    ...(kinds && kinds.length > 0 ? { k: kinds } : {}),
  };
}

/** §3.3: a pack's sections; an unknown pool or culture is reported and its section skipped. */
export function parseVocabularyPack(content: string, note: string): { sections: VocabPackSection[]; problems: string[] } {
  const fm = content.match(/^---\s*\n([\s\S]*?)\n---\s*/);
  const body = fm ? content.slice(fm[0].length) : content;
  const sections: VocabPackSection[] = [];
  const problems: string[] = [];
  let current: VocabPackSection | null = null;
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim();
    const heading = line.match(/^##\s+(.+?)\s*#*$/);
    if (heading) {
      current = null;
      const [pool, ...parts] = heading[1].split(/\s*·\s*/).map((p) => p.trim());
      // Monuments brief §10.5: the building monument pools moved to monuments and statues.
      if (RETIRED_POOLS.includes(pool)) {
        problems.push("Monument words now belong to monuments and statues: use monumentWord:‹kind› or monumentFixed:‹kind›.");
        continue;
      }
      if (!SETTLEMENT_VOCAB.pools[pool]) {
        problems.push(`Unknown pool “${pool}” in vocabulary pack “${note}”.`);
        continue;
      }
      const section: VocabPackSection = { pool, entries: [] };
      let bad = false;
      for (const part of parts) {
        if ((VOCAB_ERAS as string[]).includes(part)) section.era = part as SettlementEra;
        else if (VOCAB_ALL_CULTURES.includes(part)) section.culture = part;
        else if (VOCAB_REGIONS.includes(part)) section.region = part;
        else {
          problems.push(`Unknown culture “${part}” in vocabulary pack “${note}”.`);
          bad = true;
        }
      }
      if (bad) continue;
      sections.push(section);
      current = section;
      continue;
    }
    const bullet = line.match(/^[-*+]\s+(.+)$/);
    if (!bullet || !current) continue;
    const entry = parseLine(bullet[1], current.pool);
    if (entry) current.entries.push(entry);
  }
  return { sections, problems };
}

/** §3.3: the built-in pools with every pack's words added; packs never remove a word, and a word
 * the safeguards block (banned words, and `blocked` when given) is dropped. */
export function mergeVocabularyPacks(
  packs: readonly { name: string; content: string }[],
  blocked: (word: string, pool?: string) => boolean = () => false,
): { vocab: Vocabulary; notices: string[] } {
  const notices: string[] = [];
  if (packs.length === 0) return { vocab: BUILT_IN_VOCAB, notices };
  const pools: Record<string, VocabPool> = {};
  for (const [name, pool] of Object.entries(SETTLEMENT_VOCAB.pools)) pools[name] = { ...pool, entries: [...pool.entries] };
  for (const pack of packs) {
    const { sections, problems } = parseVocabularyPack(pack.content, pack.name);
    notices.push(...problems);
    for (const s of sections) {
      for (const e of s.entries) {
        if (hasBannedWord(e.w) || blocked(e.w, s.pool)) continue;
        pools[s.pool].entries.push({ ...e, ...(s.culture ? { c: [s.culture] } : {}), ...(s.era ? { e: [s.era] } : {}), ...(s.region ? { r: [s.region] } : {}) });
      }
    }
  }
  return { vocab: { pools }, notices };
}

/** §3.3: the note "Create vocabulary pack" writes: every pool as an empty heading. */
export const VOCABULARY_PACK_TEMPLATE = [
  "---",
  `type: ${VOCABULARY_TYPE}`,
  "---",
  "",
  "Words added here join nameForge's shared pools: add `- word` lines under a pool, optionally with ` ×0.5`, ` (grim)` or ` [maritime]`, and narrow a heading with ` · japanese`, ` · MD` or ` · NTH`.",
  "",
  ...POOL_NAMES.flatMap((p) => [`## ${p}`, ""]),
].join("\n");

/** Brief 8 §4.4 (M4D): the weight multiplier of a rich colour in place names: full in high fantasy and under the grand or strange tone, a fifth otherwise. */
const RICH_SHARE = (LENS as unknown as { lexicon: { richPlaceShare: number } }).lexicon.richPlaceShare;
export const richPlaceX = (e: { reg?: string }, where: { era?: string; fantastic?: Fantastic; tone?: string }): number =>
  e.reg === "rich" && !isHighFantasy(where) && where.tone !== "grand" && where.tone !== "strange" ? RICH_SHARE : 1;
