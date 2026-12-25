// Batch 7a-2 (owner's correction after group 1): the faults high fantasy must not show, kept together so the engines, the sweep and the tests read the same patterns.
// Batch 7b: the phrase rule and the word spread also hold for space opera and science fiction; the other rules apply to high fantasy only. No Obsidian imports.

import { inCultureGroup } from "./lens";
import { type Fantastic, styleFor } from "./styleLayer";
import { VOCAB_FILE as vocabData } from "./tableData";
import vesselData from "./data/vessels.json";
import lensData from "./data/lens.json";
import airLandData from "./data/vehicles-air-land.json";

export const isHighFantasy = (where: { era?: string; fantastic?: Fantastic }): boolean => styleFor(where.era, where.fantastic) === "high-fantasy";

/** The styles whose own words and shapes are written (batches 7a-2 to 7d): their names are held to the phrase rule and the word spread. */
const WRITTEN = ["high-fantasy", "space-opera", "realistic", "steampunk", "contemporary-fantasy", "dieselpunk", "cyberpunk", "post-apocalyptic"];
export const inWrittenStyle = (where: { era?: string; fantastic?: Fantastic }): boolean => WRITTEN.includes(styleFor(where.era, where.fantastic) ?? "");

/** A phrase name after a preposition ("Spring Above West of the Fen", "Shrine Near Shady Side of Mount Dan"). */
export const PHRASE_AFTER_PREPOSITION = /\b(?:of|to|from|at|by|Above|Below|Near|Beyond|Under|Beside|Behind|Within|Among)(?: the)? (?:(?:North|South|East|West)(?:-(?:East|West))?|(?:Shady|Sunny) (?:Side|Bank)) of\b/;

/** A name that ends on a describing word with nothing to describe ("Fox Lands of the Long"). */
export const UNFINISHED_FILL = /\bof the (?:Long|Short|Great|Old|New|Upper|Lower|High|Little)$/;

/** English words for land and its divisions, which a biome's list of peoples may carry ("Fen Ploughmen"). */
export const ENGLISH_LAND = /\b(?:Fens?|Burn|Beck|Wolds?|Weald|Dales?|Fells?|Tor|Shires?|Parish|Mere|Tarn|Combe|Howe)\b/;

/** Animals of other lands that the shared beast pools hold; none lives wild in Britain. */
export const NOT_BRITISH_ANIMALS = /\b(?:Elephant|Zebra|Lion|Saiga|Bison|Antelope|Gazelle|Buffalo|Marmot|Tiger|Leopard|Monkey|Crocodile|Hippo|Jaguar)\b/;

export const isBritish = (culture: string): boolean => inCultureGroup("british", culture, "MD");

/** Whether a name in a written style has a phrase name after a preposition (the faults the style layer rejects). */
export const phraseAfterPreposition = (text: string, where: { era?: string; fantastic?: Fantastic }): boolean => inWrittenStyle(where) && PHRASE_AFTER_PREPOSITION.test(text);

/** Whether a name in high fantasy gives a British culture an animal of another land ("Elephant" among Welsh ships). */
export const foreignAnimalInBritain = (text: string, where: { culture?: string; era?: string; fantastic?: Fantastic }): boolean => !!where.culture && isHighFantasy(where) && isBritish(where.culture) && NOT_BRITISH_ANIMALS.test(text);

/** A people for `{folk}`: in high fantasy, a culture outside Britain draws again rather than take one named with an English land word. */
export function neutralFolk(draw: () => string | undefined, where: { culture: string; era?: string; fantastic?: Fantastic }): string | undefined {
  let folk = draw();
  if (!isHighFantasy(where) || isBritish(where.culture)) return folk;
  for (let i = 0; i < 10 && folk && ENGLISH_LAND.test(folk); i++) folk = draw();
  return folk && ENGLISH_LAND.test(folk) ? undefined : folk;
}

// ── Word spread ──────────────────────────────────────────────────────────────

const STYLE_WORDS = new Map<string, [string, RegExp][]>();
/** Every word of a style's shared lists (the entries tagged for the style and open to every culture), each with the pattern that finds it as a whole word (a hyphenated word is found inside a longer one: "Dragon" in "Dragon-Crown"). */
function styleWords(style: string): [string, RegExp][] {
  let found = STYLE_WORDS.get(style);
  if (!found) {
    const words = new Set<string>();
    for (const pool of Object.values((vocabData as unknown as { pools: Record<string, { entries: { w: string; sty?: string[]; c?: string[] }[] }> }).pools)) for (const e of pool.entries) if (e.sty?.includes(style) && !e.c && e.w) words.add(e.w);
    found = [...words].map((w) => [w.toLowerCase(), new RegExp(`(?<![\\p{L}-])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "iu")]);
    STYLE_WORDS.set(style, found);
  }
  return found;
}

/**
 * Over a batch of a written style, no style word appears in more than one name in ten (at least once): a name that would repeat one beyond that is drawn again. A batch
 * of twelve takes each word once, so over any seeds a word is at most 1 name in 12. Nothing here draws from a random stream, and other styles are never touched.
 */
let VESSEL_WORDS: [string, RegExp][] | undefined;
/** The pool words of the vessels' own high-fantasy styles (heroic, elven, jolly…): the words ships, aircraft and land vehicles are spread-checked on, in place of the shared lists'. */
export function vesselStyleWords(): [string, RegExp][] {
  if (!VESSEL_WORDS) {
    const own = (lensData as unknown as { mappings: { styles: { vessel: Record<string, { style: string }[]> } } }).mappings.styles.vessel;
    // A pool word the ordinary lists also hold (Saint, Star, Wind, Silver) is ordinary vocabulary and not counted.
    const ordinary = new Set<string>();
    const lists = [(vesselData as unknown as { lists: Record<string, unknown[]> }).lists, (airLandData as unknown as { lists: Record<string, unknown[]> }).lists, ...Object.values((airLandData as unknown as { moduleLists: Record<string, Record<string, unknown[]>> }).moduleLists)];
    for (const src of lists) for (const entries of Object.values(src)) for (const e of entries) ordinary.add(String(typeof e === "object" && e ? (e as { w: string }).w : e).toLowerCase());
    const words = new Set<string>();
    for (const st of (vesselData as unknown as { styles: { key: string; pools: Record<string, { w: string }[]> }[] }).styles) if (own[st.key]?.some((r) => r.style === "high-fantasy")) for (const pool of Object.values(st.pools)) for (const e of pool) if (/^\p{Lu}/u.test(e.w) && !ordinary.has(e.w.toLowerCase())) words.add(e.w);
    VESSEL_WORDS = [...words].map((w) => [w.toLowerCase(), new RegExp(`(?<![\\p{L}-])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "iu")]);
  }
  return VESSEL_WORDS;
}

export class WordSpread {
  private readonly used = new Map<string, number>();
  private readonly allowed: number;
  constructor(count: number, private readonly where: { era?: string; fantastic?: Fantastic }, private readonly only?: [string, RegExp][]) {
    this.allowed = Math.max(1, Math.floor(count / 10));
  }
  /** Whether the name may join the batch; if so its words are counted. */
  take(text: string): boolean {
    if (!inWrittenStyle(this.where)) return true;
    const found = new Set((this.only ?? styleWords(styleFor(this.where.era, this.where.fantastic)!)).filter(([, re]) => re.test(text)).map(([w]) => w));
    for (const w of found) if ((this.used.get(w) ?? 0) >= this.allowed) return false;
    for (const w of found) this.used.set(w, (this.used.get(w) ?? 0) + 1);
    return true;
  }
}
