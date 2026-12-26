// markov.ts
//
// The name generators that learn from a plain list of source names: MarkovModel
// for any names, PlaceNameModel for place names with fixed openings and endings,
// ListGenerator for names picked as written, and the compound and mix generators
// built on them. Also the extractor that pulls names out of a note's markdown.
// Models are built from the list each time they are needed: a build is quick, and
// nothing is persisted. No Obsidian imports.
//
// MarkovModel in short:
//
//   * Letters are drawn one at a time from a blend of what followed the last 0, 1,
//     2 and 3 letters in the source names. Each order's weight is scaled by how
//     much evidence it has, so thin evidence defers to the shorter contexts.
//   * A name counts only if the model itself ends it. One that runs out of room is
//     dropped, never cut short.
//   * A finished name is checked against the source names: its first letter, first
//     pair and last pair must start or end one of them, every pair of letters must
//     occur in one of them, no letter may run three times, and a block repeated
//     back to back must be one the source names have. At strictness 4 and 5 every
//     run of three letters must occur in a source name too.
//   * Its perplexity must fall in the window strictness sets, and it may not copy a
//     source name unless `allowSourceCopies` is set.
//   * Capitals are put back where the source names have them ("O'Byrne", "MacCarthy",
//     "Van de Vries"), and a piece of such a name ("O'Sh", "Van der") is dropped.
//   * The same seed, list and options always give the same names.
//
// Use:
//   const names = extractNamesFromMarkdown(text);       // string | string[]
//   const { names: out, seed } = MarkovModel.build(names).generateDetailed({ count: 20 });

// ---------------------------------------------------------------------------
// Boundary markers. These must never appear inside a real name; `^` and `$`
// are safe for onomastic data.
// ---------------------------------------------------------------------------
const START = "^";
const END = "$";
const KMAX = 3;
const UNIGRAM_KEY = "~";

export interface GenerateOptions {
  /** How many names to return. */
  count: number;
  /**
   * 1..3. Higher = higher-order context dominates, so output hugs the source
   * style more closely. Maps to wbase = [2.5, 4.0, 7.0]. Default 2.
   */
  faithfulness?: number;
  /**
   * 1..5. Widens/narrows the perplexity acceptance window. Higher = fussier
   * (rejects both odd and over-generic names). At 4 and 5 every run of three
   * letters must also occur in a source name. Default 3.
   */
  strictness?: number;
  /**
   * If true, a generated name may be identical to a source name.
   * Default false — the whole point is usually novel names.
   */
  allowSourceCopies?: boolean;
  /**
   * 0..3. Rejects any generated name within this many edits of a source
   * name, so every result is guaranteed at least `novelty + 1` edits away.
   * Default 0 — close-to-original allowed; only exact copies are rejected
   * (and even those pass if `allowSourceCopies` is true). Set 1 to reject
   * one-letter-off names like "Aelfrid" (vs "Aelfric"); 2–3 push further
   * still. Values above 0 always reject exact copies, regardless of
   * `allowSourceCopies`.
   */
  novelty?: number;
  /**
   * RNG seed (any finite number). Same seed + same source list + same options
   * = identical output, so results are reproducible. Omit for a random seed —
   * the seed actually used is always returned by `generateDetailed`.
   */
  seed?: number;
}

export interface GenerateResult {
  names: string[];
  /**
   * The seed that produced `names`.
   *
   * UI NOTE (for whoever wires this into the plugin): render this in a
   * read-only "Seed" display box directly BENEATH the output box, with a
   * copy button, and provide an optional seed input so the user can paste a
   * seed back in to reproduce a previous batch. Pass that input through as
   * `options.seed`.
   */
  seed: number;
}

/** A blended next-character distribution, cached per context. */
interface Dist {
  chars: string[]; // candidate characters (may include END)
  cum: Float64Array; // cumulative blended scores, same length as chars
  tot: number; // total blended score
  endScore: number; // blended score of END (0 if absent)
  endProb: number; // endScore / tot
}

/**
 * A trained name model. Built with `MarkovModel.build(names)` and queried with
 * `generate(...)`. The tables live in memory for the session; rebuild whenever
 * the source list changes (it's cheap).
 */
export class MarkovModel {
  /** tables[k] : Map<context, Map<nextChar, count>>. k = 0 is the unigram. */
  private readonly tables: Array<Map<string, Map<string, number>>>;
  /** Lowercased source names, for copy rejection. */
  private readonly sourceSet: Set<string>;
  /** Source names bucketed by length, for edit-distance (novelty) checks. */
  private readonly sourceByLength: Map<number, string[]>;
  readonly minLength: number;
  readonly maxLength: number;
  /** First characters of source names — phonotactic gate. */
  private readonly initials: Set<string>;
  /** First-two-character sequences of source names — phonotactic gate. */
  private readonly startBigrams: Set<string>;
  /** Character bigrams seen anywhere inside source names — phonotactic gate. */
  private readonly bigrams: Set<string>;
  /** Last pairs, three-letter runs and doubled blocks of source names — phonotactic gates. */
  private readonly shapes: NameShapes;

  /** What a list of Dutch surnames may open with; undefined for any other list. */
  private readonly dutchOpenings: ReadonlySet<string> | undefined;

  /** Where the source names have capitals inside them; undefined when none has. */
  private readonly innerCapitals: InnerCapitals | undefined;

  /** Blended-distribution cache. Valid only for `cacheWbase`. */
  private distCache = new Map<string, Dist | null>();
  private cacheWbase = Number.NaN;

  private constructor(
    tables: Array<Map<string, Map<string, number>>>,
    sourceSet: Set<string>,
    minLength: number,
    maxLength: number,
    initials: Set<string>,
    startBigrams: Set<string>,
    bigrams: Set<string>,
    shapes: NameShapes,
    dutchOpenings: ReadonlySet<string> | undefined,
    capitals: InnerCapitals | undefined
  ) {
    this.dutchOpenings = dutchOpenings;
    this.innerCapitals = capitals;
    this.tables = tables;
    this.sourceSet = sourceSet;
    this.minLength = minLength;
    this.maxLength = maxLength;
    this.sourceByLength = bucketByLength(sourceSet);
    this.initials = initials;
    this.startBigrams = startBigrams;
    this.bigrams = bigrams;
    this.shapes = shapes;
  }

  /**
   * Build the interpolated model from a list of names. Names are lowercased;
   * casing is reapplied at generation time, as the source names have it.
   */
  static build(names: string[]): MarkovModel {
    const tables: Array<Map<string, Map<string, number>>> = [
      new Map<string, Map<string, number>>(),
      new Map<string, Map<string, number>>(),
      new Map<string, Map<string, number>>(),
      new Map<string, Map<string, number>>(),
    ];

    const lowerNames = names
      .map((n) => n.normalize("NFC").trim().toLowerCase())
      .filter((n) => n.length > 0);

    const sourceSet = new Set(lowerNames);

    let minL = Number.POSITIVE_INFINITY;
    const lengths: number[] = [];

    const initials = new Set<string>();
    const startBigrams = new Set<string>();
    const bigrams = new Set<string>();

    for (const name of lowerNames) {
      const chars = Array.from(name); // code-point safe
      minL = Math.min(minL, chars.length);
      lengths.push(chars.length);

      initials.add(chars[0]);
      if (chars.length >= 2) startBigrams.add(chars[0] + chars[1]);
      for (let i = 1; i < chars.length; i++) {
        bigrams.add(chars[i - 1] + chars[i]);
      }

      // Bracketed sequence: ^ + name + $  (as an array of single chars).
      const s = [START, ...chars, END];

      // For each position i (skipping the leading ^), record the transition
      // context -> s[i] for every order k = 0..KMAX that fits.
      for (let i = 1; i < s.length; i++) {
        const ch = s[i];
        for (let k = 0; k <= KMAX; k++) {
          if (i - k < 0) continue;
          const ctx = k === 0 ? UNIGRAM_KEY : s.slice(i - k, i).join("");
          let table = tables[k].get(ctx);
          if (!table) {
            table = new Map();
            tables[k].set(ctx, table);
          }
          table.set(ch, (table.get(ch) ?? 0) + 1);
        }
      }
    }

    if (!isFinite(minL)) minL = 3; // empty input — harmless defaults
    const minLength = Math.max(2, minL);
    const maxLength = maxNameLength(lengths);
    return new MarkovModel(
      tables,
      sourceSet,
      minLength,
      maxLength,
      initials,
      startBigrams,
      bigrams,
      nameShapes(sourceSet),
      dutchOpenings(names),
      innerCapitals(names)
    );
  }

  /**
   * Generate up to `count` unique names. Returns fewer than requested only if
   * the model is too small/strict to produce them within the attempt budget.
   * Convenience wrapper — use `generateDetailed` when the UI needs the seed.
   */
  generate(options: GenerateOptions): string[] {
    return this.generateDetailed(options).names;
  }

  /**
   * As `generate`, but also returns the RNG seed that was used, so the UI can
   * display it (see the UI NOTE on `GenerateResult`) and the batch can be
   * reproduced later by passing the same seed back in.
   */
  generateDetailed(options: GenerateOptions): GenerateResult {
    const count = Math.max(0, Math.floor(options.count));
    const faithfulness = clampInt(options.faithfulness ?? 2, 1, 3);
    const strictness = clampInt(options.strictness ?? 3, 1, 5);
    const allowCopies = options.allowSourceCopies ?? false;
    const novelty = clampInt(options.novelty ?? 0, 0, 3);
    const seed =
      options.seed !== undefined && Number.isFinite(options.seed)
        ? options.seed >>> 0
        : (Math.random() * 0xffffffff) >>> 0;
    const rng = mulberry32(seed);

    const wbase = [2.5, 4.0, 7.0][faithfulness - 1];
    const [minP, maxP] = strictnessBounds(strictness);
    this.ensureCache(wbase);

    const result: string[] = [];
    const seen = new Set<string>();
    let tries = 0;
    const maxTries = Math.max(1000, count * 300);

    while (result.length < count && tries < maxTries) {
      tries++;
      const w = this.trySampleWord(rng, wbase, minP, maxP);
      if (w === null) continue;
      if (!this.validPhonotactics(w, strictness)) continue;
      const written = this.write(w);
      if (written === undefined) continue;

      if (!allowCopies && this.sourceSet.has(w)) continue;
      if (seen.has(w)) continue;

      // Novelty gate (last, as it's the dearest check): reject anything
      // within `novelty` edits of a source name.
      if (
        novelty > 0 &&
        tooCloseToAny(w, Array.from(w).length, this.sourceByLength, novelty)
      )
        continue;

      seen.add(w);
      result.push(written);
    }

    return { names: result, seed };
  }

  /** A lowercase word as it is written, with its capitals, or undefined for one that is only a piece of a name. */
  private write(w: string): string | undefined {
    if (this.dutchOpenings) {
      const dutch = dutchSurname(w, this.dutchOpenings);
      if (dutch === undefined || dutch !== capitaliseFirst(w)) return dutch;
    }
    return this.innerCapitals ? withInnerCapitals(w, this.innerCapitals) : capitaliseFirst(w);
  }

  /**
   * @internal Reset the blended-distribution cache if `wbase` changed.
   * Must be called before a run of `trySampleWord` calls.
   */
  ensureCache(wbase: number): void {
    if (wbase !== this.cacheWbase) {
      this.distCache.clear();
      this.cacheWbase = wbase;
    }
  }

  /**
   * Mean per-character log-probability of one lowercase word under the model, including the end
   * token — the same blended distributions sampling uses. Read-only: used by name ageing to judge
   * how plausible a string is. Probabilities are floored at 0.0001, as in `trySampleWord`.
   */
  scoreWord(word: string, faithfulness = 2): number {
    const wbase = [2.5, 4.0, 7.0][clampInt(faithfulness, 1, 3) - 1];
    this.ensureCache(wbase);
    const context: string[] = [START];
    let logp = 0;
    const steps = [...Array.from(word), END];
    for (const ch of steps) {
      const dist = this.getDist(context, wbase);
      let p = 0;
      if (dist) {
        const i = dist.chars.indexOf(ch);
        if (i >= 0) p = (dist.cum[i] - (i > 0 ? dist.cum[i - 1] : 0)) / dist.tot;
      }
      logp += Math.log(Math.max(p, 0.0001));
      context.push(ch);
    }
    return logp / steps.length;
  }

  /**
   * @internal One sampling attempt. Returns a lowercase word that ended
   * naturally and passed the length / repeat / perplexity gates, or null.
   * Copy-rejection, batch dedupe, novelty, and capitalisation are the
   * caller's job. Call `ensureCache(wbase)` before a run of attempts.
   */
  trySampleWord(
    rng: () => number,
    wbase: number,
    minP: number,
    maxP: number
  ): string | null {
    const name: string[] = [START];
    let logp = 0;
    let ended = false;

    while (name.length - 1 < this.maxLength) {
      const dist = this.getDist(name, wbase);
      if (!dist) break;

      const len = name.length - 1;
      const mustContinue = len < this.minLength;

      if (mustContinue && dist.endScore >= dist.tot) break; // only END available

      const [ch, p] = sampleDist(dist, mustContinue, rng);

      if (ch === END) {
        ended = true; // natural, model-chosen ending
        break;
      }
      name.push(ch);
      logp += Math.log(Math.max(p, 0.0001));
    }

    // A name that ran out of room was cut short, not finished.
    if (!ended) return null;

    const w = name.slice(1).join("");
    const wLen = name.length - 1;

    if (wLen < this.minLength) return null;
    if (hasRepeat(w, this.shapes.doubledBlocks)) return null;

    const perp = Math.exp(-logp / Math.max(1, wLen));
    if (!(perp <= maxP && perp >= minP)) return null;

    return w;
  }

  /**
   * Whether a whole generated word is built as the source names are: a first letter and first pair
   * that start one of them (which guards against low-order evidence overriding the start of the
   * word, e.g. "^l" + "l->f" producing "Lfstan"), a last pair that ends one of them, every pair of
   * letters found in one of them, and no letter three times in a row. At strictness 4 and 5, every
   * run of three letters must be found in one of them too.
   */
  private validPhonotactics(w: string, strictness: number): boolean {
    const chars = Array.from(w);
    if (chars.length === 0 || !this.initials.has(chars[0])) return false;
    if (chars.length >= 2 && !this.startBigrams.has(chars[0] + chars[1]))
      return false;
    for (let i = 1; i < chars.length; i++) {
      if (!this.bigrams.has(chars[i - 1] + chars[i])) return false;
    }
    return !hasTripledLetter(chars) && endsAsSource(chars, this.shapes) && runsAttested(chars, this.shapes, strictness);
  }

  /**
   * Blended next-character distribution for the current context, cached per
   * unique trailing-KMAX-characters key. Each order k contributes its
   * normalised counts weighted by wbase^k × a Witten–Bell confidence factor
   * tot/(tot + distinct), so sparse high-order evidence no longer swamps the
   * blend (the main cause of verbatim source copies).
   */
  private getDist(context: string[], wbase: number): Dist | null {
    const key =
      context.length <= KMAX
        ? context.join("")
        : context.slice(-KMAX).join("");

    const cached = this.distCache.get(key);
    if (cached !== undefined) return cached;

    const scores = new Map<string, number>();
    for (let k = 0; k <= KMAX; k++) {
      if (k > context.length) break;
      const sub = k > 0 ? context.slice(-k).join("") : UNIGRAM_KEY;
      const d = this.tables[k].get(sub);
      if (!d) continue;

      let tot = 0;
      for (const v of d.values()) tot += v;
      if (tot === 0) continue;

      const confidence = tot / (tot + d.size); // Witten–Bell style
      const w = Math.pow(wbase, k) * confidence;
      for (const [ch, cnt] of d) {
        scores.set(ch, (scores.get(ch) ?? 0) + (w * cnt) / tot);
      }
    }

    let dist: Dist | null = null;
    if (scores.size > 0) {
      const chars = new Array<string>(scores.size);
      const cum = new Float64Array(scores.size);
      let running = 0;
      let endScore = 0;
      let i = 0;
      for (const [ch, s] of scores) {
        running += s;
        chars[i] = ch;
        cum[i] = running;
        if (ch === END) endScore = s;
        i++;
      }
      dist = {
        chars,
        cum,
        tot: running,
        endScore,
        endProb: endScore / running,
      };
    }

    this.distCache.set(key, dist);
    return dist;
  }
}

// ---------------------------------------------------------------------------
// Generation helpers
// ---------------------------------------------------------------------------

/**
 * Weighted random pick over a cached distribution. When `excludeEnd` is set
 * the end marker's mass is skipped without rebuilding the distribution.
 * Returns the chosen character and its normalised probability within the
 * (possibly END-excluded) distribution, for the perplexity accumulation.
 */
function sampleDist(
  dist: Dist,
  excludeEnd: boolean,
  rng: () => number
): [string, number] {
  const { chars, cum, tot, endScore } = dist;
  const effTot = excludeEnd ? tot - endScore : tot;
  if (effTot <= 0) return [END, 0.0001];

  let r = rng() * effTot;
  let prev = 0;
  for (let i = 0; i < chars.length; i++) {
    const score = cum[i] - prev;
    prev = cum[i];
    if (excludeEnd && chars[i] === END) continue;
    r -= score;
    if (r <= 0) return [chars[i], score / effTot];
  }
  // Floating-point fallthrough: return the last eligible entry.
  for (let i = chars.length - 1; i >= 0; i--) {
    if (excludeEnd && chars[i] === END) continue;
    const score = cum[i] - (i > 0 ? cum[i - 1] : 0);
    return [chars[i], score / effTot];
  }
  return [END, 0.0001];
}

/**
 * Mulberry32 — small, fast, decent-quality 32-bit PRNG. Deterministic for a
 * given seed, which is what makes reproducible batches possible. Exported so
 * callers that build their own composite generators (e.g. compound names,
 * which seed several sub-generators from one master seed) can reuse it
 * instead of hand-rolling another RNG.
 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Levenshtein distance with an early-exit band: returns true iff
 * dist(a, b) <= maxD. Code-point safe; O(len(a) × len(b)) worst case but
 * bails out as soon as the whole row exceeds maxD.
 */
function withinEditDistance(a: string, b: string, maxD: number): boolean {
  const A = Array.from(a);
  const B = Array.from(b);
  if (Math.abs(A.length - B.length) > maxD) return false;

  let prev = new Array<number>(B.length + 1);
  let cur = new Array<number>(B.length + 1);
  for (let j = 0; j <= B.length; j++) prev[j] = j;

  for (let i = 1; i <= A.length; i++) {
    cur[0] = i;
    let rowMin = cur[0];
    for (let j = 1; j <= B.length; j++) {
      const cost = A[i - 1] === B[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (cur[j] < rowMin) rowMin = cur[j];
    }
    if (rowMin > maxD) return false;
    [prev, cur] = [cur, prev];
  }
  return prev[B.length] <= maxD;
}

/**
 * True if `w` (length `wLen`) is within `maxD` edits of any name in the
 * length-bucketed set. Shared by MarkovModel and PlaceNameModel.
 */
function tooCloseToAny(
  w: string,
  wLen: number,
  buckets: Map<number, string[]>,
  maxD: number
): boolean {
  for (let len = wLen - maxD; len <= wLen + maxD; len++) {
    const bucket = buckets.get(len);
    if (!bucket) continue;
    for (const s of bucket) {
      if (withinEditDistance(w, s, maxD)) return true;
    }
  }
  return false;
}

/** Bucket a set of lowercase names by code-point length. */
function bucketByLength(names: Iterable<string>): Map<number, string[]> {
  const buckets = new Map<number, string[]>();
  for (const s of names) {
    const len = Array.from(s).length;
    let bucket = buckets.get(len);
    if (!bucket) {
      bucket = [];
      buckets.set(len, bucket);
    }
    bucket.push(s);
  }
  return buckets;
}

/** What finished names are checked against, recorded from the source names at build. */
interface NameShapes {
  /** The last two letters of every name. */
  finalPairs: Set<string>;
  /** Every run of three letters. */
  trigrams: Set<string>;
  /** Every block of 2 or 3 letters repeated back to back, as its 4 or 6 letters. */
  doubledBlocks: Set<string>;
}

function nameShapes(names: Iterable<string>): NameShapes {
  const shapes: NameShapes = { finalPairs: new Set(), trigrams: new Set(), doubledBlocks: new Set() };
  for (const name of names) {
    const chars = Array.from(name);
    if (chars.length >= 2) shapes.finalPairs.add(chars.slice(-2).join(""));
    for (let i = 2; i < chars.length; i++) shapes.trigrams.add(chars[i - 2] + chars[i - 1] + chars[i]);
    for (const block of doubledBlocks(name)) shapes.doubledBlocks.add(block);
  }
  return shapes;
}

/** The blocks of 2 or 3 letters a name repeats back to back ("anan", "abcabc"). */
function doubledBlocks(w: string): string[] {
  const chars = Array.from(w);
  const blocks: string[] = [];
  for (let length = 2; length <= 3; length++) {
    for (let i = 0; i + 2 * length <= chars.length; i++) {
      const first = chars.slice(i, i + length).join("");
      if (first === chars.slice(i + length, i + 2 * length).join("")) blocks.push(first + first);
    }
  }
  return blocks;
}

/** Whether a name repeats a block back to back that no source name does. */
const hasRepeat = (w: string, attested: ReadonlySet<string>): boolean => doubledBlocks(w).some((block) => !attested.has(block));

const hasTripledLetter = (chars: string[]): boolean => chars.some((ch, i) => i >= 2 && ch === chars[i - 1] && ch === chars[i - 2]);

const endsAsSource = (chars: string[], shapes: NameShapes): boolean => shapes.finalPairs.has(chars.slice(-2).join(""));

/** The strictness from which every run of three letters must occur in a source name. */
const TRIGRAM_STRICTNESS = 4;
const runsAttested = (chars: string[], shapes: NameShapes, strictness: number): boolean =>
  strictness < TRIGRAM_STRICTNESS || chars.every((ch, i) => i < 2 || shapes.trigrams.has(chars[i - 2] + chars[i - 1] + ch));

/**
 * The most letters a generated name may have, from the source names' lengths: one more than the
 * longest, but no more than three over the length 90% of them stay within, so that a single very
 * long name doesn't stretch every name.
 */
export function maxNameLength(lengths: number[]): number {
  if (lengths.length === 0) return 1;
  const sorted = [...lengths].sort((a, b) => a - b);
  const p90 = sorted[Math.ceil(sorted.length * 0.9) - 1];
  return Math.min(sorted[sorted.length - 1] + 1, p90 + 3);
}

/** Per-character perplexity window keyed by strictness (1..5). */
function strictnessBounds(s: number): [number, number] {
  const minP = [1.0, 1.15, 1.3, 1.45, 1.6][s - 1];
  const maxP = [9.0, 7.5, 6.5, 5.5, 4.8][s - 1];
  return [minP, maxP];
}

function clampInt(x: number, lo: number, hi: number): number {
  const r = Math.round(x);
  return Math.max(lo, Math.min(hi, r));
}

export function capitaliseFirst(w: string): string {
  const arr = Array.from(w);
  if (arr.length === 0) return w;
  return arr[0].toUpperCase() + arr.slice(1).join("");
}

// ---------------------------------------------------------------------------
// Dutch surnames
// ---------------------------------------------------------------------------

/** The words that stand before a Dutch surname's last word, as a model makes them. */
const DUTCH_PARTICLES: ReadonlySet<string> = new Set(["de", "van", "van de", "van den", "van der"]);
const DUTCH_PARTICLE = /^(?:van|de|den|der)$/;

/**
 * What the names of a list that holds Dutch surnames ("Van Dijk", "Van der Meer") open with: the particles,
 * and whatever stands before the last word of a source name. Undefined for a list with no such surname.
 */
function dutchOpenings(names: string[]): ReadonlySet<string> | undefined {
  if (!names.some((n) => /^Van (?:de[nr]? )?\p{Lu}/u.test(n.trim()))) return undefined;
  const openings = new Set(DUTCH_PARTICLES);
  for (const name of names) {
    const words = name.normalize("NFC").trim().toLowerCase().split(/\s+/);
    if (words.length > 1) openings.add(words.slice(0, -1).join(" "));
  }
  return openings;
}

/**
 * A lowercase name made from such a list, as it is written: the surname after the particles has its own
 * capital ("Van de Vries"). Undefined for a piece of a surname ("Van der", "De grs") or two joined
 * ("Jan der", "Mulde groot").
 */
export function dutchSurname(made: string, openings: ReadonlySet<string> = DUTCH_PARTICLES): string | undefined {
  const words = made.split(" ");
  const last = words.pop() ?? "";
  if (DUTCH_PARTICLE.test(last)) return undefined;
  if (words.length === 0) return capitaliseFirst(made);
  const opening = words.join(" ");
  if (!openings.has(opening)) return undefined;
  if (!DUTCH_PARTICLES.has(opening)) return capitaliseFirst(made);
  return last.length > 2 && /[aeiouy]/.test(last.normalize("NFD")) ? `${capitaliseFirst(opening)} ${capitaliseFirst(last)}` : undefined;
}

// ---------------------------------------------------------------------------
// Capitals inside a name
// ---------------------------------------------------------------------------

/** Where a list's names have a capital after the first letter, as learned from the source names. All keys are lowercase. */
export interface InnerCapitals {
  /** Words written small inside a source name: "al" in "Shajar al-Durr", "upon" in "Stoke-upon-Trent". */
  small: ReadonlySet<string>;
  /** What stands before a later word, with its joiner ("o'", "alp "), and whether a capital ever follows it. */
  before: ReadonlyMap<string, boolean>;
  /** The joiners (space, hyphen, apostrophe) a capital follows anywhere in the list. */
  joiners: ReadonlySet<string>;
  /** Openings with a capital straight after them, and the letters it is found on: "mac" with "c", "d", "m". */
  prefixes: ReadonlyMap<string, ReadonlySet<string>>;
  /** The fewest letters in a later word that has a capital, at most three. */
  shortest: number;
}

const WORD_JOINER = /([\s'’‘ʼ\-‐‑])/u;
const startsUpper = (w: string): boolean => /^\p{Lu}/u.test(w);
const APOSTROPHE = /['’‘ʼ]/u;
const PREFIX = /^(\p{Lu}?\p{Ll}+)(\p{Lu})\p{Ll}/u;
const hasVowel = (w: string): boolean => /[aeiouwy]/.test(w.normalize("NFD")) || /[^\p{Script=Latin}\p{M}\P{L}]/u.test(w);

/** The word that starts at a part, with what its apostrophes join on: "k'uk'" from "k". */
function wordFrom(parts: string[], start: number): string {
  let word = parts[start];
  for (let i = start + 2; i < parts.length && APOSTROPHE.test(parts[i - 1]); i += 2) word += parts[i - 1] + parts[i];
  return word;
}
const letterCount = (w: string): number => (w.match(/\p{L}/gu) ?? []).length;

/** Reads the capitals inside a list's names. Undefined for a list with none, whose names take a first capital only. */
export function innerCapitals(names: string[]): InnerCapitals | undefined {
  const small = new Set<string>();
  const before = new Map<string, boolean>();
  const joiners = new Set<string>();
  /** Openings with a capital after them ("mac"), each with how often every letter has it. */
  const capitals = new Map<string, Map<string, number>>();
  const plain: string[] = [];
  let shortest = 3;
  for (const name of names) {
    // Words and joiners by turns: ["O", "'", "Neill"].
    const parts = name.normalize("NFC").trim().split(WORD_JOINER);
    for (let i = 0; i < parts.length; i += 2) {
      const word = parts[i];
      if (!word) continue;
      const prefix = PREFIX.exec(word);
      if (prefix) {
        const key = prefix[1].toLowerCase();
        const letter = prefix[2].toLowerCase();
        const letters = capitals.get(key) ?? new Map<string, number>();
        capitals.set(key, letters.set(letter, (letters.get(letter) ?? 0) + 1));
      } else plain.push(word.toLowerCase());
      if (i === 0) continue;
      const upper = startsUpper(word);
      const key = (parts[i - 2] + parts[i - 1]).toLowerCase();
      before.set(key, upper || (before.get(key) ?? false));
      if (upper) {
        joiners.add(parts[i - 1]);
        shortest = Math.min(shortest, letterCount(wordFrom(parts, i)));
      } else small.add(word.toLowerCase());
    }
  }
  // A letter that as many names or more have small after the opening keeps no capital ("Lamar" beside "LaMont").
  const prefixes = new Map<string, Set<string>>();
  for (const [prefix, letters] of capitals) {
    const kept = [...letters].filter(([letter, count]) => plain.filter((w) => w.startsWith(prefix + letter)).length < count);
    if (kept.length) prefixes.set(prefix, new Set(kept.map(([letter]) => letter)));
  }
  return joiners.size || prefixes.size ? { small, before, joiners, prefixes, shortest } : undefined;
}

/**
 * A lowercase name made from such a list, as it is written: "o'byrney" is "O'Byrney", "maccarty" is
 * "MacCarty". Undefined for a piece of a name ("O'Sh", "Osei T") or for two joined ("Co'Mahony", "O'MacBride").
 */
export function withInnerCapitals(made: string, capitals: InnerCapitals): string | undefined {
  const parts = made.split(WORD_JOINER);
  let written = "";
  let openings = 0;
  for (let i = 0; i < parts.length; i += 2) {
    const word = parts[i];
    const joiner = i > 0 ? parts[i - 1] : "";
    const key = i > 0 ? parts[i - 2] + joiner : "";
    const upper = i === 0 || (!capitals.small.has(word) && (capitals.before.get(key) ?? capitals.joiners.has(joiner)));
    if (i > 0 && upper) {
      const whole = wordFrom(parts, i);
      if (letterCount(whole) < capitals.shortest || !hasVowel(whole)) return undefined;
      if (!capitals.before.has(key) && !hasVowel(parts[i - 2])) return undefined;
      // An apostrophe with a capital after it follows an opening the list has, once: "O'", never "No'" or "O'Ro'".
      if (APOSTROPHE.test(joiner) && (!capitals.before.has(key) || ++openings > 1)) return undefined;
    }
    const prefix = [...capitals.prefixes.keys()].filter((p) => word.startsWith(p)).sort((a, b) => b.length - a.length)[0];
    let cased = upper ? capitaliseFirst(word) : word;
    if (prefix !== undefined) {
      const rest = word.slice(prefix.length);
      if (capitals.prefixes.get(prefix)!.has(Array.from(rest)[0] ?? "")) {
        if (openings > 0 || !hasVowel(rest)) return undefined;
        cased = (upper ? capitaliseFirst(prefix) : prefix) + capitaliseFirst(rest);
      } else if (!hasVowel(prefix)) return undefined;
    }
    written += joiner + cased;
  }
  return written;
}

// ===========================================================================
// Markdown — names
// ===========================================================================
//
// Reads a clean list of source names out of markdown content. Handles the
// layouts you'd actually keep name lists in:
//
//   * one name per line
//   * bullet / numbered / checklist items:  - Name   * Name   1. Name   - [ ] Name
//   * comma-separated lists on a line (Oxford and non-Oxford: "A, B, and C" / "A, B and C")
//   * space-separated lists of 3+ names on a line (Harold Heafoc Heahbeorth …)
//   * Obsidian wikilinks and markdown links:  [[Aelfric]]  [[target|Display]]  [text](url)
//
// It strips: YAML frontmatter, fenced code blocks, headings, horizontal rules,
// blockquote/list markers, emphasis/inline-code markup, Obsidian %%comments%%,
// and trailing list conjunctions ("and"/"or"/"&"/"etc"). Prose paragraphs with
// commas will be split on those commas — keep source files as name lists, not
// running prose. One or two words on a line stay as a single name (Mary Jane,
// Great Stowe); three or more space-separated tokens are treated as a list.

const NOISE = new Set([
  "and",
  "or",
  "nor",
  "&",
  "+",
  "etc",
  "etcetera",
  "&c",
]);
const JOINERS = [" and ", " or ", " nor ", " & ", " + "];
const LEADERS = ["and ", "or ", "nor ", "& ", "+ "];

/**
 * Extract names from one markdown string, or from several (their results are
 * concatenated and de-duplicated case-insensitively).
 */
export function extractNamesFromMarkdown(markdown: string | string[]): string[] {
  const sources = Array.isArray(markdown) ? markdown : [markdown];
  const all: string[] = [];
  // One accented letter is one symbol, however it was typed.
  for (const src of sources) all.push(...extractFromSingle(src.normalize("NFC")));
  return dedupe(all);
}

/** Convenience: extract + build in one call. */
export function buildModelFromMarkdown(
  markdown: string | string[]
): MarkovModel {
  return MarkovModel.build(extractNamesFromMarkdown(markdown));
}

function extractFromSingle(markdown: string): string[] {
  const withoutFrontmatter = stripFrontmatter(markdown);
  const withoutCode = stripFencedCode(withoutFrontmatter);
  const lines = withoutCode.split(/\r?\n/);

  const cleanedLines: string[] = [];
  for (const rawLine of lines) {
    let line = rawLine.trim();
    if (line === "") continue;

    if (/^#{1,6}\s/.test(line)) continue; // heading
    if (/^([-*_])(\s*\1){2,}$/.test(line)) continue; // horizontal rule
    if (/^[\s|:-]+$/.test(line) && line.includes("-")) continue; // table separator

    line = line.replace(/^>+\s?/, ""); // blockquote
    line = line.replace(/^(?:[-*+]|\d+[.)])\s+/, ""); // list bullet / number
    line = line.replace(/^\[[ xX]\]\s+/, ""); // checkbox
    line = stripInlineMarkup(line);
    line = line.trim();

    if (line !== "") cleanedLines.push(line);
  }

  return parseNameTokens(cleanedLines.join("\n"));
}

function stripFrontmatter(md: string): string {
  const m = md.match(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n?/);
  return m ? md.slice(m[0].length) : md;
}

function stripFencedCode(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, "")
    .replace(/~~~[\s\S]*?~~~/g, "");
}

function stripInlineMarkup(s: string): string {
  let t = s;
  t = t.replace(/%%[\s\S]*?%%/g, ""); // Obsidian comments
  t = t.replace(/!\[[^\]]*\]\([^)]*\)/g, ""); // images
  // Wikilinks: [[target|display]] -> display, [[target]] -> target
  t = t.replace(
    /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,
    (_m, target: string, display?: string) => (display ?? target)
  );
  t = t.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1"); // [text](url) -> text
  t = t.replace(/`([^`]*)`/g, "$1"); // inline code
  t = t.replace(/(\*\*|__|\*|_|~~)/g, ""); // bold / italic / strike
  return t;
}

/**
 * Split a cleaned block into individual names. Commas and newlines always
 * separate; a trailing non-Oxford conjunction ("Bob and Carol") is split;
 * a run of 3+ space-separated tokens on one line is split (short quoted
 * phrases stay together); noise tokens ("and", "&", "etc") are dropped.
 */
function parseNameTokens(text: string): string[] {
  const tokens = text
    .split(/[\n,;]/)
    .flatMap((t) => splitOnJoiners(t))
    .flatMap((t) => splitSpaceSeparatedList(t))
    .map((t) => t.trim())
    .filter((t) => t.length > 0);

  const names: string[] = [];
  for (const token of tokens) {
    const cleaned = cleanToken(stripLeadingConjunction(token));
    if (cleaned === "" || isNoise(cleaned)) continue;
    names.push(cleaned);
  }
  return dedupe(names);
}

/**
 * A line (or comma-chunk) with 3+ space-separated tokens is a pasted name
 * dump, not one multi-word name. One or two words stay intact so "Mary Jane"
 * and "Great Stowe" on their own line are preserved.
 *
 * If quote-aware splitting still yields one blob, fall back to a raw
 * whitespace split so a dump wrapped in quotes (or with a stray apostrophe)
 * is not kept as a single name.
 */
function splitSpaceSeparatedList(token: string): string[] {
  const parts = splitOnUnquotedWhitespace(token);
  if (parts.length >= 3) return parts;

  const loose = unwrapOuterQuotes(token.trim()).split(/\s+/).filter((p) => p.length > 0);
  if (loose.length >= 3) return loose;
  return [token];
}

function unwrapOuterQuotes(s: string): string {
  const pairs: Array<[string, string]> = [
    ['"', '"'],
    ["\u201C", "\u201D"],
    ["'", "'"],
    ["\u2018", "\u2019"],
  ];
  for (const [open, close] of pairs) {
    if (s.length >= 2 && s.startsWith(open) && s.endsWith(close)) {
      return s.slice(open.length, s.length - close.length).trim();
    }
  }
  return s;
}

/**
 * Split on whitespace, but keep short "quoted phrases" as a single token.
 * Apostrophes are not quote openers (O'Donovan, stray ' from copy-paste).
 */
function splitOnUnquotedWhitespace(token: string): string[] {
  const parts: string[] = [];
  let current = "";
  let quote: string | null = null;

  for (const char of token) {
    if (quote) {
      current += char;
      if (char === matchingQuote(quote)) quote = null;
      continue;
    }
    if (char === '"' || char === "\u201C") {
      quote = char;
      current += char;
      continue;
    }
    if (/\s/.test(char)) {
      if (current.trim()) parts.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function matchingQuote(open: string): string {
  if (open === "\u201C") return "\u201D";
  if (open === "\u2018") return "\u2019";
  return open;
}

/** Split "Cutha and Dunstan" → ["Cutha", "Dunstan"] wherever a joiner occurs. */
function splitOnJoiners(token: string): string[] {
  let parts = [token];
  for (const joiner of JOINERS) {
    const next: string[] = [];
    for (const part of parts) {
      let rest = part;
      let idx: number;
      while ((idx = rest.toLowerCase().indexOf(joiner)) >= 0) {
        next.push(rest.slice(0, idx));
        rest = rest.slice(idx + joiner.length);
      }
      next.push(rest);
    }
    parts = next;
  }
  return parts;
}

function stripLeadingConjunction(token: string): string {
  const lower = token.toLowerCase();
  for (const lead of LEADERS) {
    if (lower.startsWith(lead)) return token.slice(lead.length).trim();
  }
  return token;
}

/**
 * Trim whitespace, trailing list punctuation, and matched surrounding quotes.
 * Apostrophes inside a name (O'Donovan) are preserved.
 */
function cleanToken(s: string): string {
  let t = s.trim();
  while (t.length > 0 && (t.endsWith(";") || t.endsWith(","))) {
    t = t.slice(0, -1);
  }
  t = t.trim();

  const quotePairs: Array<[string, string]> = [
    ['"', '"'],
    ["“", "”"],
    ["'", "'"],
  ];
  for (const [open, close] of quotePairs) {
    if (t.length >= 2 && t.startsWith(open) && t.endsWith(close)) {
      t = t.slice(open.length, t.length - close.length);
      break;
    }
  }
  return t.trim();
}

function isNoise(s: string): boolean {
  const t = s.toLowerCase().replace(/^[.\s…]+|[.\s…]+$/g, "");
  return t === "" || t === "..." || NOISE.has(t);
}

function dedupe(names: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const n of names) {
    const key = n.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(n);
    }
  }
  return out;
}

// ===========================================================================
// PlaceNameModel — Markov remainder, fixed parts intact
// ===========================================================================
//
// Place names in most cultures carry fixed parts: openings such as Llan-,
// Aber- or Inver-, and endings such as -by, -ingham or -yama. This model finds
// them in the pack's own names, whatever the culture, and keeps them letter for
// letter:
//
//   1. FINDING THE FIXED PARTS. Every run of letters at either edge is a
//      candidate. It qualifies on how many names carry it and how varied the
//      letters beside it are, so a part that merely happens to repeat ("dford")
//      gives way to the real unit ("ford"). Parts listed in the pack's note,
//      and the built-in English endings when the pack is English enough to
//      want them, qualify on a single occurrence.
//   2. ENCODING. Each name becomes an optional opening symbol, its core letters
//      and an optional ending symbol: Grimsby is g r i m s ⟨by⟩, Llandudno is
//      ⟨llan⟩ d u d n o, York is y o r k.
//   3. ONE CHAIN. A single MarkovModel is trained on the encoded names, so it
//      learns which letters lead into which ending, which openings start a name
//      and how often a name has no fixed part at all. Generation samples it and
//      writes each symbol back as its letters, untouched.
//
// Multi-word names: affix words (Great, Little, Upper, on, upon, cum, …) are
// set aside as a template and the core word is used, so "Great Snoring"
// contributes "snoring" and "Stoke-on-Trent" contributes "stoke".
//
// Usage mirrors MarkovModel:
//   const model = PlaceNameModel.build(names);          // or with options
//   const { names: out, seed } = model.generateDetailed({ count: 20 });
//   model.openings, model.endings                       // the parts found, with counts

/** Real British toponymic generics; a single occurrence qualifies once the list is switched on. */
const PLACE_SUFFIX_GAZETTEER = new Set([
  "ham", "ton", "tun", "don", "den", "dean", "ley", "leigh", "low", "hoe",
  "ford", "forth", "bury", "borough", "brough", "burgh", "by", "thorpe",
  "thorp", "thwaite", "toft", "wick", "wich", "wych", "stowe", "stow",
  "stoke", "stead", "sted", "worth", "worthy", "field", "feld", "combe",
  "coombe", "cott", "cote", "cot", "hurst", "mere", "port", "mouth",
  "bridge", "gate", "shot", "shott", "holt", "hithe", "hythe", "wold",
  "wood", "fell", "dale", "beck", "ness", "ing", "ings", "ingham",
  "ington", "chester", "caster", "cester", "minster", "hampton", "pool",
  "head", "cliffe", "cliff", "well", "bourne", "bourn", "burn", "brook",
  "hall", "hill", "moor", "marsh", "mead", "ey", "sea", "tree", "try",
]);

/** Words dropped when normalising multi-word names. */
const PLACE_AFFIX_WORDS = new Set([
  "great", "little", "much", "upper", "lower", "nether", "higher", "high",
  "east", "west", "north", "south", "new", "old", "long", "the", "le", "la",
  "cum", "on", "upon", "under", "over", "by", "next", "juxta", "in", "de",
  "st", "saint", "market", "chipping", "castle", "sible", "abbots", "kings",
  "queens", "bishops", "monks",
]);

// --- Finding the fixed parts: every constant in one place -------------------

/** Letters a split must always leave between or beside the fixed parts. */
const MIN_CORE_LENGTH = 2;
const ENDING_LENGTHS = { min: 2, max: 7 };
const OPENING_LENGTHS = { min: 3, max: 6 };
/** Names a discovered part of this length must be carried by, in a pack of `n` distinct names. */
const partThreshold = (length: number, n: number): number =>
  length === 2 ? Math.max(4, Math.ceil(n / 40)) : length === 3 ? Math.max(3, Math.ceil(n / 75)) : Math.max(2, Math.ceil(n / 150));
/** Different letters that must be seen beside a discovered part of this length. */
const partMinNeighbours = (length: number): number => (length <= 3 ? 3 : 2);
/** If one neighbour accounts for this share of a part's names, the real unit is longer. */
const PART_NEIGHBOUR_SHARE = 0.85;
/** Share of a pack's names that must use the built-in English endings to switch them on. */
const GAZETTEER_SHARE = 0.25;
/** Letters a part listed in a pack's note may have. */
export const LISTED_PART_MAX_LENGTH = 12;

/** Fixed parts are single private-use symbols in the encoded names: one plane for each edge. */
const OPENING_SYMBOLS = 0xf0000;
const ENDING_SYMBOLS = 0x100000;

/** How a place pack finds its fixed parts; every field comes from the pack's note. */
export interface PlaceBuildOptions {
  /** "auto" (default): discovered parts plus listed ones. "listed": listed parts only. "off": none. */
  fixedParts?: "auto" | "listed" | "off";
  /** Openings that qualify on a single occurrence. */
  openings?: string[];
  /** Endings that qualify on a single occurrence. */
  endings?: string[];
  /** Parts never treated as fixed. */
  ignore?: string[];
}

/** A fixed ending and how many source names carry it. */
export interface PlaceEnding {
  suffix: string; // "" = names with no ending
  count: number;
}

/** A fixed opening and how many source names carry it. */
export interface PlaceOpening {
  prefix: string; // "" = names with no opening
  count: number;
}

/** The parts of one generated core name, in lowercase; "" for none. */
export interface PlaceNameParts {
  opening: string;
  core: string;
  ending: string;
}

/**
 * A discovered affix template — a full-name shape with "{}" marking where the
 * core name goes: "{}" (bare, the majority), "great {}", "{}-on-trent",
 * "castle {}". Kept intact, like the fixed parts.
 */
export interface PlaceTemplate {
  template: string;
  count: number;
}

export interface PlaceGenerateOptions extends GenerateOptions {
  /**
   * Whether to apply corpus affix templates (Great …, …-on-…). Default true:
   * templates are drawn weighted by corpus frequency, so if 10% of source
   * names carry an affix, roughly 10% of output will. Set false for bare
   * cores only. Which settlement DESERVES a "Great" or sits on which river
   * remains the creator's call — this only reproduces the corpus shapes.
   */
  affixes?: boolean;
}

/** A part as the pack lists it: trimmed, lowercase, without its leading or trailing hyphens. */
export function normalisePlacePart(raw: string): string {
  return raw.normalize("NFC").trim().toLowerCase().replace(/^[-‐‑–—\s]+|[-‐‑–—\s]+$/gu, "");
}

const listedParts = (raw: string[] | undefined): Set<string> =>
  new Set(
    (raw ?? []).map(normalisePlacePart).filter((p) => {
      const length = Array.from(p).length;
      return length >= 1 && length <= LISTED_PART_MAX_LENGTH;
    }),
  );

interface EdgeSearch {
  edge: "opening" | "ending";
  lengths: { min: number; max: number };
  /** Listed and built-in parts: a single occurrence qualifies, and they beat discovered ones. */
  given: Set<string>;
  ignore: Set<string>;
  discover: boolean;
}

/** The part each name takes at one edge ("" for none), in the order of `names`. */
function assignParts(names: string[][], { edge, lengths, given, ignore, discover }: EdgeSearch): string[] {
  const total = names.length;
  const cut = (chars: string[], length: number): string =>
    (edge === "opening" ? chars.slice(0, length) : chars.slice(chars.length - length)).join("");
  const sitsInside = (part: string, inner: string): boolean => (edge === "opening" ? part.startsWith(inner) : part.endsWith(inner));

  // Every run of letters at this edge, with its count and the letters on its inner side.
  const carried = new Map<string, { length: number; count: number; neighbours: Map<string, number> }>();
  const givenLengths = new Set([...given].map((p) => Array.from(p).length));
  const longest = Math.max(lengths.max, ...givenLengths);
  for (const chars of names) {
    for (let length = 1; length <= longest && chars.length - length >= MIN_CORE_LENGTH; length++) {
      const discoverable = discover && length >= lengths.min && length <= lengths.max;
      if (!discoverable && !givenLengths.has(length)) continue;
      const part = cut(chars, length);
      let entry = carried.get(part);
      if (!entry) carried.set(part, (entry = { length, count: 0, neighbours: new Map() }));
      entry.count++;
      const neighbour = edge === "opening" ? chars[length] : chars[chars.length - length - 1];
      entry.neighbours.set(neighbour, (entry.neighbours.get(neighbour) ?? 0) + 1);
    }
  }

  const fixed = new Set([...given].filter((p) => carried.has(p) && !ignore.has(p)));

  const candidates = !discover
    ? []
    : [...carried.entries()]
        .filter(([part, { length, count, neighbours }]) => {
          if (length < lengths.min || length > lengths.max || fixed.has(part) || ignore.has(part)) return false;
          if (count < partThreshold(length, total) || neighbours.size < partMinNeighbours(length)) return false;
          return Math.max(...neighbours.values()) < count * PART_NEIGHBOUR_SHARE;
        })
        .sort(([a, x], [b, y]) => x.length - y.length || (a < b ? -1 : 1));

  // Shortest first: a longer part must earn its place over the part already accepted inside it.
  const accepted = new Set(fixed);
  for (const [part, { length, count }] of candidates) {
    let inner = 0;
    for (const other of accepted) {
      if (sitsInside(part, other)) inner = Math.max(inner, carried.get(other)!.length);
    }
    if (inner === 0 || count * (length - inner) >= length) accepted.add(part);
  }

  const longestOf = (chars: string[], parts: (part: string) => boolean): string => {
    for (let length = Math.min(longest, chars.length - MIN_CORE_LENGTH); length >= 1; length--) {
      const part = cut(chars, length);
      if (parts(part)) return part;
    }
    return "";
  };
  for (;;) {
    const assigned = names.map((chars) => longestOf(chars, (p) => fixed.has(p)) || longestOf(chars, (p) => accepted.has(p)));
    const uses = new Map<string, number>();
    for (const part of assigned) uses.set(part, (uses.get(part) ?? 0) + 1);
    // A discovered part most of whose names went to a longer part no longer earns its place.
    const dropped = [...accepted].filter((p) => !fixed.has(p) && (uses.get(p) ?? 0) < partThreshold(carried.get(p)!.length, total));
    if (dropped.length === 0) return assigned;
    for (const part of dropped) accepted.delete(part);
  }
}

/** Parts with their counts, most frequent first, ties alphabetical. */
function countParts(parts: string[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const part of parts) counts.set(part, (counts.get(part) ?? 0) + 1);
  return [...counts.entries()].sort(([a, x], [b, y]) => y - x || (a < b ? -1 : 1));
}

export class PlaceNameModel {
  /** One chain over the encoded names. */
  private readonly chain: MarkovModel;
  /** Fixed-part symbols back to their letters. */
  private readonly openingOf: Map<string, string>;
  private readonly endingOf: Map<string, string>;
  /** Full source names (normalised, lowercase) for copy/novelty checks. */
  private readonly sourceSet: Set<string>;
  private readonly sourceByLength: Map<number, string[]>;
  private readonly minFullLength: number;
  private readonly maxFullLength: number;
  /** Letters, first letters and first letter pairs seen in source names — phonotactic gates. */
  private readonly bigrams = new Set<string>();
  private readonly initials = new Set<string>();
  private readonly startBigrams = new Set<string>();
  private readonly shapes: NameShapes;
  /** The openings names were given, most frequent first; "" counts names with none. */
  readonly openings: PlaceOpening[];
  /** The endings names were given, most frequent first; "" counts names with none. */
  readonly endings: PlaceEnding[];
  /** Discovered affix templates, most frequent first — display in the UI. */
  readonly templates: PlaceTemplate[];
  /** Template cumulative weights for seeded weighted choice. */
  private readonly templateCum: Float64Array;
  private readonly templateTot: number;
  /** Raw multi-word source names (lowercase) for full-name copy checks. */
  private readonly rawSet: Set<string>;

  private constructor(names: string[], weights: number[], openings: string[], endings: string[], templates: PlaceTemplate[], rawSet: Set<string>) {
    this.sourceSet = new Set(names);
    this.sourceByLength = bucketByLength(this.sourceSet);
    this.templates = templates;
    this.rawSet = rawSet;

    this.shapes = nameShapes(names);
    const lengths: number[] = [];
    for (const name of names) {
      const chars = Array.from(name);
      lengths.push(chars.length);
      this.initials.add(chars[0]);
      this.startBigrams.add(chars[0] + chars[1]);
      for (let i = 1; i < chars.length; i++) this.bigrams.add(chars[i - 1] + chars[i]);
    }
    this.minFullLength = Math.min(...lengths);
    this.maxFullLength = maxNameLength(lengths);

    this.openings = countParts(openings).map(([prefix, count]) => ({ prefix, count }));
    this.endings = countParts(endings).map(([suffix, count]) => ({ suffix, count }));
    const symbols = (parts: string[], base: number): Map<string, string> =>
      new Map(parts.filter((p) => p !== "").map((p, i) => [p, String.fromCodePoint(base + i)]));
    const openingSymbols = symbols(this.openings.map((o) => o.prefix), OPENING_SYMBOLS);
    const endingSymbols = symbols(this.endings.map((e) => e.suffix), ENDING_SYMBOLS);
    this.openingOf = new Map([...openingSymbols].map(([part, symbol]) => [symbol, part]));
    this.endingOf = new Map([...endingSymbols].map(([part, symbol]) => [symbol, part]));
    this.chain = MarkovModel.build(
      names.flatMap((name, i) => {
        const core = name.slice(openings[i].length, name.length - endings[i].length);
        const encoded = (openingSymbols.get(openings[i]) ?? "") + core + (endingSymbols.get(endings[i]) ?? "");
        return new Array<string>(weights[i]).fill(encoded);
      }),
    );

    this.templateCum = new Float64Array(templates.length);
    let trun = 0;
    for (let i = 0; i < templates.length; i++) {
      trun += templates[i].count;
      this.templateCum[i] = trun;
    }
    this.templateTot = trun;
  }

  static build(names: string[], options: PlaceBuildOptions = {}): PlaceNameModel {
    const mode = options.fixedParts ?? "auto";
    const listedOpenings = mode === "off" ? new Set<string>() : listedParts(options.openings);
    const listedEndings = mode === "off" ? new Set<string>() : listedParts(options.endings);
    const ignore = listedParts(options.ignore);

    // Normalise: lowercase, find each name's core word and affix template.
    // A name given more than once (a weighted mix) weighs that much more in the chain; the parts and
    // checks use each name once. Two different names with one core ("Great Stowe", "Little Stowe") don't add up.
    const weights = new Map<string, number>();
    const repeats = new Map<string, number>();
    const templateCounts = new Map<string, number>();
    const rawSet = new Set<string>();
    const generics = new Set([...PLACE_SUFFIX_GAZETTEER, ...listedEndings]);
    for (const name of names) {
      const raw = name.normalize("NFC");
      const n = normalisePlaceName(raw, generics);
      if (n === null) continue;
      templateCounts.set(n.template, (templateCounts.get(n.template) ?? 0) + 1);
      const full = raw.trim().toLowerCase().replace(/\s+/g, " ");
      rawSet.add(full);
      repeats.set(full, (repeats.get(full) ?? 0) + 1);
      weights.set(n.core, Math.max(weights.get(n.core) ?? 0, repeats.get(full)!));
    }
    const templates: PlaceTemplate[] = Array.from(templateCounts.entries())
      .map(([template, count]) => ({ template, count }))
      .sort((a, b) => b.count - a.count);

    const distinct = [...weights.keys()];
    const letters = distinct.map((n) => Array.from(n));

    // The built-in English endings are for packs that are English enough to use them.
    const usesGazetteer = (chars: string[]): boolean => {
      for (let length = ENDING_LENGTHS.min; length <= ENDING_LENGTHS.max && chars.length - length >= MIN_CORE_LENGTH; length++) {
        if (PLACE_SUFFIX_GAZETTEER.has(chars.slice(chars.length - length).join(""))) return true;
      }
      return false;
    };
    const english = mode === "auto" && distinct.length > 0 && letters.filter(usesGazetteer).length >= distinct.length * GAZETTEER_SHARE;

    const discover = mode === "auto";
    const openings = assignParts(letters, { edge: "opening", lengths: OPENING_LENGTHS, given: listedOpenings, ignore, discover });
    const endings = assignParts(letters, {
      edge: "ending",
      lengths: ENDING_LENGTHS,
      given: english ? new Set([...PLACE_SUFFIX_GAZETTEER, ...listedEndings]) : listedEndings,
      ignore,
      discover,
    });
    // A name too short to carry both keeps its ending.
    distinct.forEach((_, i) => {
      if (letters[i].length - Array.from(openings[i]).length - Array.from(endings[i]).length < MIN_CORE_LENGTH) openings[i] = "";
    });

    return new PlaceNameModel(distinct, [...weights.values()], openings, endings, templates, rawSet);
  }

  /** Convenience wrapper — use `generateDetailed` when the UI needs the seed. */
  generate(options: PlaceGenerateOptions): string[] {
    return this.generateDetailed(options).names;
  }

  /**
   * One stem — a place name without its ending — capitalised, or null if none passed the checks
   * within a few tries. An opening stays on the stem. Used by place-name recipes in stem mode.
   * Draws from `rng` only; `generateDetailed` is unaffected.
   */
  sampleStem(rng: () => number, faithfulness = 2, strictness = 3): string | null {
    const parts = this.sampleStemParts(rng, faithfulness, strictness);
    return parts && capitaliseFirst(parts.opening + parts.core);
  }

  /** @internal The name `sampleStem` takes its stem from, in its parts. */
  sampleStemParts(rng: () => number, faithfulness = 2, strictness = 3): PlaceNameParts | null {
    const wbase = [2.5, 4.0, 7.0][clampInt(faithfulness, 1, 3) - 1];
    const [minP, maxP] = strictnessBounds(clampInt(strictness, 1, 5));
    this.chain.ensureCache(wbase);
    for (let i = 0; i < 200; i++) {
      const parts = this.sampleParts(rng, wbase, minP, maxP, clampInt(strictness, 1, 5));
      if (parts === null) continue;
      const stem = parts.opening + parts.core;
      if (Array.from(stem).length < MIN_CORE_LENGTH || (parts.ending !== "" && stem.endsWith(parts.ending))) continue;
      return parts;
    }
    return null;
  }

  /**
   * Generate place names: the chain's names with their fixed parts written back, optionally
   * wrapped in a corpus affix template ("Great {}", "{}-on-Trent"). Options behave as on
   * MarkovModel; copy rejection and novelty apply to the core name, and affixed results are
   * additionally checked against the raw multi-word source names.
   */
  generateDetailed(options: PlaceGenerateOptions): GenerateResult {
    const { names, seed } = this.generateWithParts(options);
    return { names, seed };
  }

  /** As `generateDetailed`, with the opening, core and ending of each name's core word. */
  generateWithParts(options: PlaceGenerateOptions): GenerateResult & { parts: PlaceNameParts[] } {
    const count = Math.max(0, Math.floor(options.count));
    const faithfulness = clampInt(options.faithfulness ?? 2, 1, 3);
    const strictness = clampInt(options.strictness ?? 3, 1, 5);
    const allowCopies = options.allowSourceCopies ?? false;
    const novelty = clampInt(options.novelty ?? 0, 0, 3);
    const affixes = options.affixes ?? true;
    const seed =
      options.seed !== undefined && Number.isFinite(options.seed)
        ? options.seed >>> 0
        : (Math.random() * 0xffffffff) >>> 0;
    const rng = mulberry32(seed);

    const wbase = [2.5, 4.0, 7.0][faithfulness - 1];
    const [minP, maxP] = strictnessBounds(strictness);
    this.chain.ensureCache(wbase);

    const result: string[] = [];
    const resultParts: PlaceNameParts[] = [];
    const seen = new Set<string>();
    let tries = 0;
    const maxTries = Math.max(1000, count * 300);

    while (result.length < count && tries < maxTries) {
      tries++;
      const parts = this.sampleParts(rng, wbase, minP, maxP, clampInt(strictness, 1, 5));
      if (parts === null) continue;
      const w = parts.opening + parts.core + parts.ending;
      if (!allowCopies && this.sourceSet.has(w)) continue;
      if (seen.has(w)) continue;
      if (novelty > 0 && tooCloseToAny(w, Array.from(w).length, this.sourceByLength, novelty)) continue;

      // Corpus-proportioned affixing: draw a template (usually the bare
      // "{}") and wrap the core in it. An affixed full name must not
      // reproduce a raw source name.
      let full = capitaliseFirst(w);
      if (affixes && this.templateTot > 0) {
        const template = this.pickTemplate(rng);
        if (template !== "{}") {
          const joined = template.replace("{}", w);
          if (!allowCopies && this.rawSet.has(joined)) continue;
          full = renderPlaceName(joined);
        }
      }

      seen.add(w);
      result.push(full);
      resultParts.push(parts);
    }

    return { names: result, seed, parts: resultParts };
  }

  /** One name from the chain with its symbols written back as letters, or null if it fails a check. */
  private sampleParts(rng: () => number, wbase: number, minP: number, maxP: number, strictness: number): PlaceNameParts | null {
    const encoded = this.chain.trySampleWord(rng, wbase, minP, maxP);
    if (encoded === null) return null;
    const symbols = Array.from(encoded);
    // An opening may only come first and an ending only last.
    const opening = this.openingOf.get(symbols[0]) ?? "";
    const ending = this.endingOf.get(symbols[symbols.length - 1]) ?? "";
    const core = symbols.slice(opening === "" ? 0 : 1, symbols.length - (ending === "" ? 0 : 1));
    if (core.some((s) => this.openingOf.has(s) || this.endingOf.has(s))) return null;
    const parts = { opening, core: core.join(""), ending };
    return this.validName(opening + parts.core + ending, ending !== "", strictness) ? parts : null;
  }

  /**
   * The checks on a decoded name, all driven by the source names: a length in their range, a first
   * letter and first pair that start one of them, a last pair that ends one of them, every pair of
   * letters found in one of them, no letter three times in a row and no repeated block of their
   * own. At strictness 4 and 5, every run of three letters must be found in one of them too.
   */
  private validName(w: string, fixedEnding: boolean, strictness: number): boolean {
    const chars = Array.from(w);
    if (chars.length < this.minFullLength || chars.length > this.maxFullLength) return false;
    if (!this.initials.has(chars[0]) || !this.startBigrams.has(chars[0] + chars[1])) return false;
    for (let i = 1; i < chars.length; i++) {
      if (!this.bigrams.has(chars[i - 1] + chars[i])) return false;
    }
    if (hasTripledLetter(chars) || (!fixedEnding && !endsAsSource(chars, this.shapes))) return false;
    return runsAttested(chars, this.shapes, strictness) && !hasRepeat(w, this.shapes.doubledBlocks);
  }

  /** Seeded weighted pick over the affix templates ("{}" possible). */
  private pickTemplate(rng: () => number): string {
    const r = rng() * this.templateTot;
    for (let i = 0; i < this.templateCum.length; i++) {
      if (r < this.templateCum[i]) return this.templates[i].template;
    }
    return "{}";
  }
}

/** Convenience: extract names from markdown + build the place model. */
export function buildPlaceModelFromMarkdown(
  markdown: string | string[],
  options?: PlaceBuildOptions
): PlaceNameModel {
  return PlaceNameModel.build(extractNamesFromMarkdown(markdown), options);
}

/**
 * Lowercase and identify the CORE word plus the TEMPLATE — the full name
 * with the core replaced by "{}", so "great snoring" → core "snoring",
 * template "great {}", and "stoke-on-trent" → core "stoke", template
 * "{}-on-trent". The core is the word that carries a gazetteer generic
 * ending (that's the toponymically significant one: "saffron WALDEN"), or
 * failing that the longest non-affix word. Single-word names get the bare
 * template "{}". Returns null if nothing usable remains.
 */
function normalisePlaceName(
  raw: string,
  gazetteer: Set<string>
): { core: string; template: string } | null {
  const lower = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (lower === "") return null;

  // The ending must be a PROPER suffix — a word that simply IS a generic
  // ("sea", "ford") is not a settlement core in its own right.
  const hasGenericEnding = (word: string): boolean => {
    for (const suffix of gazetteer) {
      if (word.length > suffix.length && word.endsWith(suffix)) return true;
    }
    return false;
  };

  // Words in order, with their separators preserved for the template.
  const parts = lower.split(/([\s-]+)/); // words at even indices
  let coreIdx = -1;
  let coreHasEnding = false;
  for (let i = 0; i < parts.length; i += 2) {
    const word = parts[i];
    if (word.length === 0 || PLACE_AFFIX_WORDS.has(word)) continue;
    const ending = hasGenericEnding(word);
    const better =
      coreIdx === -1 ||
      (ending && !coreHasEnding) ||
      (ending === coreHasEnding && word.length > parts[coreIdx].length);
    if (better) {
      coreIdx = i;
      coreHasEnding = ending;
    }
  }
  if (coreIdx === -1 || parts[coreIdx].length < 3) return null;

  const core = parts[coreIdx];
  const template =
    parts.length === 1
      ? "{}"
      : parts
          .map((p, i) => (i === coreIdx ? "{}" : p))
          .join("");
  return { core, template };
}

/** Connective words that stay lowercase inside a rendered place name. */
const PLACE_CONNECTIVES = new Set([
  "on", "upon", "under", "over", "by", "next", "le", "la", "cum", "de",
  "the", "in", "juxta", "super", "sub", "en",
]);

/**
 * Capitalise a lowercase multi-word place name: every word capitalised
 * except connectives ("stoke-on-trent" → "Stoke-on-Trent",
 * "great snoring" → "Great Snoring"), and the first word always capitalised.
 */
function renderPlaceName(lower: string): string {
  const parts = lower.split(/([\s-]+)/);
  let firstWord = true;
  return parts
    .map((p, i) => {
      if (i % 2 === 1 || p.length === 0) return p; // separator
      const cap = firstWord || !PLACE_CONNECTIVES.has(p);
      firstWord = false;
      return cap ? capitaliseFirst(p) : p;
    })
    .join("");
}

// ===========================================================================
// ListGenerator — picks whole names verbatim. Fisher–Yates partial shuffle
// (the old rejection loop degraded to O(n²) when count approached list size).
// ===========================================================================
export class ListGenerator {
  private names: string[] = [];

  train(names: string[]): void {
    this.names = names.filter((name) => name.trim().length > 0);
  }

  /**
   * `rng` defaults to `Math.random` but accepts a seeded generator (e.g.
   * `mulberry32(seed)`) so batches can be reproduced.
   */
  generateMultiple(count: number, rng: () => number = Math.random): string[] {
    const pool = Array.from(new Set(this.names));
    const n = Math.min(count, pool.length);
    for (let i = 0; i < n; i++) {
      const j = i + Math.floor(rng() * (pool.length - i));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, n);
  }
}

// ===========================================================================
// Compound names — 2 or 3 independently-generated parts, joined either fused
// into one word ("joined") or kept as separate words ("spaced").
// ===========================================================================
export interface CompoundGenerateOptions {
  count: number;
  /** "combined": each part uses its own entry in `partGenerators` (Compound brief §4). */
  generator: "breakdown" | "list" | "combined";
  joining: "joined" | "spaced";
  faithfulness?: number;
  strictness?: number;
  /** Compound brief §4.1: how often each part is used, as percentages; missing = 100. */
  partUse?: number[];
  /** Compound brief §4.1: each part's generator when `generator` is "combined"; missing = breakdown. */
  partGenerators?: ("breakdown" | "list")[];
  /** Place generators brief §2.3: "place" builds breakdown parts on PlaceNameModel; default "plain". */
  breakdownModel?: "plain" | "place";
  /** Place fixed parts brief §7: the pack's fixed-part options, read when `breakdownModel` is "place". */
  placeOptions?: PlaceBuildOptions;
  /**
   * RNG seed. Same seed + same source parts + same options = identical
   * output. Omit for a random seed — the seed actually used is always
   * returned by `generateCompoundNamesDetailed`.
   */
  seed?: number;
}

export function joinCompoundParts(fragments: string[], joining: "joined" | "spaced"): string {
  if (joining === "spaced") {
    return fragments.map((f) => capitaliseFirst(f)).join(" ");
  }
  return fragments
    .map((f, i) => (i === 0 ? capitaliseFirst(f.toLowerCase()) : f.toLowerCase()))
    .join("");
}

/**
 * Build a compound-name generator from 2 or 3 lists of name fragments (one
 * list per "part"/column), and return `count` unique joined results, plus
 * the seed that produced them. A single master seed is used to derive a
 * sub-seed for each part's pool (so each part's generator is itself
 * reproducible) and is then reused for the final fragment-combination
 * sampling, so the whole batch is reproducible from one number.
 */
/** Compound brief §2: Breakdown lists under this many names are warned about on save and loosened at generation. */
export const BREAKDOWN_MIN_NAMES = 20;

export function generateCompoundNamesDetailed(
  parts: string[][],
  options: CompoundGenerateOptions
): GenerateResult & { loosened?: number[] } {
  const count = Math.max(0, Math.floor(options.count));
  const seed =
    options.seed !== undefined && Number.isFinite(options.seed)
      ? options.seed >>> 0
      : (Math.random() * 0xffffffff) >>> 0;

  if (count === 0 || parts.length < 2) return { names: [], seed };

  const masterRng = mulberry32(seed);
  const nextSubSeed = (): number => Math.floor(masterRng() * 0xffffffff) >>> 0;

  const poolSize = Math.max(count, 30);
  const loosened: number[] = [];
  const pools: string[][] = parts.map((part, index) => {
    if (part.length === 0) return [];
    const partGenerator = options.generator === "combined" ? options.partGenerators?.[index] ?? "breakdown" : options.generator;
    if (partGenerator === "list") {
      const generator = new ListGenerator();
      generator.train(part);
      return generator.generateMultiple(poolSize, mulberry32(nextSubSeed()));
    }
    const model = options.breakdownModel === "place" ? PlaceNameModel.build(part, options.placeOptions) : MarkovModel.build(part);
    const subSeed = nextSubSeed();
    const strictness = options.strictness ?? 3;
    const pool = model.generateDetailed({ count: poolSize, faithfulness: options.faithfulness ?? 2, strictness, seed: subSeed }).names;
    // Compound brief §2.3: a small part that gives nothing is loosened (same sub-seed, so the
    // order of draws is unchanged); parts that already give names are untouched.
    if (pool.length > 0 || part.length >= BREAKDOWN_MIN_NAMES) return pool;
    loosened.push(index);
    return model.generateDetailed({
      count: poolSize,
      faithfulness: options.faithfulness ?? 2,
      strictness: Math.max(1, strictness - 1),
      allowSourceCopies: true,
      seed: subSeed,
    }).names;
  });

  if (pools.some((pool) => pool.length === 0)) return { names: [], seed, loosened };

  const result: string[] = [];
  const seen = new Set<string>();
  let tries = 0;
  const maxTries = Math.max(1000, count * 300);

  // §4.3: parts used less than all of the time roll to be included; parts at 100% never draw,
  // so packs without frequencies give exactly the batches they always have.
  const use = pools.map((_, i) => options.partUse?.[i] ?? 100);
  while (result.length < count && tries < maxTries) {
    tries++;
    const included = use.map((u) => u >= 100 || masterRng() * 100 < u);
    if (!included.includes(true)) continue;
    const fragments = pools.filter((_, i) => included[i]).map((pool) => pool[Math.floor(masterRng() * pool.length)]);
    const name = joinCompoundParts(fragments, options.joining);
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(name);
  }

  return { names: result, seed, loosened };
}

/** Convenience wrapper — use `generateCompoundNamesDetailed` when the UI needs the seed. */
export function generateCompoundNames(parts: string[][], options: CompoundGenerateOptions): string[] {
  return generateCompoundNamesDetailed(parts, options).names;
}

// ===========================================================================
// Mix packs — weighted virtual list from 2+ source packs, then Breakdown or
// List on that combined pool. Weights are relative shares of training/pick
// mass, not file size, so a short list at 60% is not drowned by a long list
// at 40%.
// ===========================================================================
export interface MixSourceCorpus {
  names: string[];
  weight: number;
}

export interface MixGenerateOptions {
  count: number;
  /** Set when every source is a breakdown place pack: the mix then uses the place model, with these options. */
  placeOptions?: PlaceBuildOptions;
  faithfulness?: number;
  strictness?: number;
  /**
   * RNG seed. Same seed + same sources + same weights + same options =
   * identical output. Omit for a random seed — the seed actually used is
   * always returned by `generateMixNamesDetailed`.
   */
  seed?: number;
}

/**
 * Expand each source by cycling its names so the source occupies
 * `weight / totalWeight` of the bag. Deterministic — no RNG — so Breakdown
 * Mix packs only consume the seed inside Markov generation.
 */
export function buildWeightedCorpus(sources: MixSourceCorpus[]): string[] {
  const filtered = sources.filter((source) => source.names.length > 0 && source.weight > 0);
  if (filtered.length === 0) return [];

  const totalWeight = filtered.reduce((sum, source) => sum + source.weight, 0);
  if (totalWeight <= 0) return [];

  const uniqueTotal = filtered.reduce((sum, source) => sum + source.names.length, 0);
  const target = Math.max(200, uniqueTotal);
  const out: string[] = [];

  for (const source of filtered) {
    const n = Math.max(1, Math.round((source.weight / totalWeight) * target));
    for (let i = 0; i < n; i++) {
      out.push(source.names[i % source.names.length]);
    }
  }

  return out;
}

/**
 * Generate from a Mix pack's resolved source corpora. Trains Breakdown on
 * the weighted blend of source names: the place model when every source is a
 * breakdown place pack, the plain model otherwise.
 */
export function generateMixNamesDetailed(
  sources: MixSourceCorpus[],
  options: MixGenerateOptions
): GenerateResult {
  const count = Math.max(0, Math.floor(options.count));
  const seed =
    options.seed !== undefined && Number.isFinite(options.seed)
      ? options.seed >>> 0
      : (Math.random() * 0xffffffff) >>> 0;

  const viable = sources.filter((source) => source.names.length > 0 && source.weight > 0);
  if (count === 0 || viable.length === 0) return { names: [], seed };

  const corpus = buildWeightedCorpus(viable);
  if (corpus.length === 0) return { names: [], seed };

  const model = options.placeOptions ? PlaceNameModel.build(corpus, options.placeOptions) : MarkovModel.build(corpus);
  const result = model.generateDetailed({
    count,
    faithfulness: options.faithfulness ?? 2,
    strictness: options.strictness ?? 3,
    seed,
  });
  return { names: result.names, seed };
}
