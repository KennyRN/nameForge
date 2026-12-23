// Name ageing engine (part 3).
//
// Ages an old name through a number of eras towards a target language, represented only by the
// target pack's names and a scoring function from its Markov model. Small, language-neutral edits
// ("moves") propose changes; the target model judges them. No Obsidian imports, so it can be
// tested under Node and later ported.
//
// Refined by docs/ageing-refinement-brief.md ("Refinement §n" below): sounds that pass into one
// another, first sounds kept, clusters the target never uses, held-out scoring of the pack's own
// names, wear with depth, word floors, one-way trails and the takeover limits.

import { mulberry32 } from "../markov";

// ── Fixed values from the brief (to be tuned later) ─────────────────────────

export const AGEING = {
  /** §1: minimum names in a target pack. */
  minTargetNames: 30,
  /** §1: minimum letters per source word. */
  minWordLetters: 3,
  /** §1: depth range and default; count options and default. */
  depth: { min: 1, max: 5, default: 3 },
  count: { options: [1, 2, 3, 4, 5] as const, default: 5 },
  /** §2.2: multi-letter consonant units, longest match first. */
  consonantUnits: ["sch", "th", "sh", "ch", "gh", "ph", "wh", "ck", "ng", "qu"],
  /** §2.4: target inventories. */
  vowelRunInventorySize: 20,
  endingLengths: [2, 3, 4],
  endingMinNames: 3,
  endingMinShare: 0.02,
  endingInventorySize: 30,
  /** Refinement §9: an ending is dropped when a longer one accounts for this share of its names. */
  endingTailShare: 0.8,
  /** §4: every move leaves at least this many vowel runs and letters. */
  minVowelRuns: 1,
  minLetters: 3,
  /** §4.1 M9: maximum weighted distance between replaced letters and the ending. */
  endingSnapMaxDistance: 1.5,
  /** §5.2: weighted Levenshtein costs, over sound units (refinement brief §2). */
  cost: {
    insertDelete: 1.0,
    /** A letter beside its own double (gemination either way). */
    doubled: 0.2,
    /** h, or a vowel letter beside another vowel letter, coming or going. */
    weak: 0.5,
    /** Letters worn off the end of a word. */
    finalLoss: 0.5,
    /** Vowels: the same letter under a different accent; neighbours on i–e–a–o–u; any other pair. */
    vowelSame: 0.1,
    vowelNear: 0.35,
    vowelFar: 0.7,
    /** Consonants: close pairs (voicing, spelling variants); related pairs (lenition and the like). */
    consonantClose: 0.3,
    consonantRelated: 0.6,
    /** A semivowel against its vowel (y/i, w/u). */
    semivowel: 0.5,
    other: 1.0,
    /** A change to a word's first sound costs this many times as much. */
    initialWeight: 2,
  },
  /** Refinement §3: a vowel run only shifts to a target run within this distance of it. */
  vowelShiftMaxDistance: 0.75,
  /** Refinement §4: plausibility is multiplied by this for each cluster the target never uses. */
  faultPenalty: 0.7,
  /** Refinement §4: a letter pair the target never shows counts as avoided once the target's
   *  letters would have been expected to show it this many times. */
  avoidedExpectation: 2,
  /** Refinement §3: a word's first vowel run (taken as the stressed one) only shifts this far. */
  stressedVowelShiftMaxDistance: 0.5,
  /** Refinement §5: a form this plausible is plausible enough; beyond it, plausibility adds nothing. */
  plausibleEnough: 0.9,
  /** Refinement §6: a word wears down by this share of its length each era, though no shorter
   *  than the target's shorter words (the length a quarter of them are under). Each letter more
   *  than `lengthSlack` over that costs `lengthPenalty`, and each under it `shortPenalty`, down
   *  to `lengthFloor`. */
  erosionPerEra: 0.05,
  lengthSlack: 1,
  lengthPenalty: 0.12,
  shortPenalty: 0.2,
  lengthFloor: 0.4,
  /** Refinement §8: the recognisability an era aims for is `drift.start − drift.perEra × era`;
   *  within `drift.band` of it is on target, and `drift.reach` beyond that scores nothing. */
  drift: { start: 0.91, perEra: 0.0625, band: 0.05, reach: 0.25 },
  /** Refinement §7: every word meets the form's recognisability floor by itself, and a word
   *  under this many letters is held closer still, in proportion (a four-letter word may change
   *  four-sevenths as much as the floor allows). */
  shortWordLetters: 7,
  /** §5.3: w(e) = base + span × (e ÷ D). */
  eraWeight: { base: 0.2, span: 0.6 },
  /** §5.4: step limit against the previous era's form; R floor per depth at final filtering. */
  stepLimit: 0.5,
  depthFloor: { 1: 0.7, 2: 0.64, 3: 0.57, 4: 0.5, 5: 0.45 } as Record<number, number>,
  /** §5.1 (deviation, approved): target names are scored by models that did not see them, in
   *  this many held-out folds, so the reference reflects how a new name scores. */
  heldOutFolds: 10,
  /** §6: search. */
  runs: 4,
  beamWidth: 12,
  stepsPerEra: 2,
  temperature: 0.05,
  /** §7.1: minimum plausibility of a final candidate. */
  minPlausibility: 0.15,
  /** §7.2: diversity thresholds (normalised distance), first pass then fallback. */
  diversity: [0.25, 0.15],
  /** Refinement §10: letters compared at the end of two forms for variety; the first pass only
   *  takes names scoring within `varietyMargin` of the best. */
  varietyTail: 3,
  varietyMargin: 0.12,
  /** §7.2: fewer survivors than this triggers the notice. */
  noticeBelow: 3,
} as const;

/** Takeover profile (takeover brief). A second profile of this engine. */
export const TAKEOVER = {
  /** §3: words with fewer letters than this pass through unchanged. */
  passthroughBelow: 3,
  /** §4.2: search — one era, no step limit. */
  eras: 1,
  stepsPerEra: 3,
  runs: 4,
  beamWidth: 12,
  temperature: 0.05,
  /** §4.3: score = pWeight × P + (1 − pWeight) × R. */
  pWeight: 0.7,
  /** §4.4: filters. */
  minRecognisability: 0.6,
  minPlausibility: 0.15,
  /** §5: per-word limits for M10 and M11 in one adoption. */
  maxEndingAdditions: 1,
  maxVowelInsertions: 2,
  /** §2.1: native names generated at most this many times the batch size. */
  nativeCapFactor: 3,
  /** Refinement §6: letters a word may gain freely; each one beyond costs `lengthPenalty`, and
   *  no word gains more than `maxGrowth`. A word already as long as the pack's long words (nine
   *  in ten are shorter) takes no ending. */
  freeGrowth: 2,
  maxGrowth: 3,
  lengthPenalty: 0.15,
  lengthFloor: 0.4,
  /** Refinement §9: one change of ending (M9 or M10) per word in one adoption. */
  maxEndingChanges: 1,
} as const;

/** §2.1: vowel letters. */
const VOWELS = new Set(Array.from("aeiouyáàâäãåæéèêëíìîïóòôöõøœúùûüýÿ"));

/** §4.2: the consonants of the alphabet fit. */
const ALPHABET_FIT_CONSONANTS: Record<string, string> = { ð: "th", þ: "th" };

/**
 * §3 (refined): consonants that pass into one another. Close pairs are voicing partners and
 * spellings of one sound; related pairs are the well-worn paths of sound change (lenition,
 * palatalisation, l/r, m/n, rhotacism). Anything not listed is unrelated.
 */
const CLOSE_PAIRS =
  "p b|t d|k g|c g|c k|k ck|c ck|q k|q c|qu k|qu c|f v|s z|th t|th d|sh s|ch sh|ch j|j g|ph f|ph p|" +
  "wh w|wh h|x s|x z|c s|c z|gh g|gh h|ng n|ng g|sch sh|sch s|y j|w v";
const RELATED_PAIRS =
  "b v|p f|t s|t ch|d j|k ch|c ch|g y|g w|l r|m n|s r|x ch|x j|x sh|j h|j sh|j z|f h|b w|th s|th f|" +
  "th z|h ch|qu g|d z|k h|g h|ck ch|sh j|z r";
const CONSONANT_PAIRS = new Map<string, number>();
for (const [list, cost] of [[CLOSE_PAIRS, AGEING.cost.consonantClose], [RELATED_PAIRS, AGEING.cost.consonantRelated]] as const) {
  for (const pair of list.split("|")) {
    const [a, b] = pair.split(" ");
    CONSONANT_PAIRS.set(`${a}|${b}`, cost);
    CONSONANT_PAIRS.set(`${b}|${a}`, cost);
  }
}

// A letter and the spelling the alphabet fit gives it (þ → th) are one sound.
for (const [letter, fit] of Object.entries(ALPHABET_FIT_CONSONANTS)) {
  CONSONANT_PAIRS.set(`${letter}|${fit}`, AGEING.cost.vowelSame);
  CONSONANT_PAIRS.set(`${fit}|${letter}`, AGEING.cost.vowelSame);
}

/** The cost of one consonant unit passing into another; `other` when they are unrelated. */
function consonantCost(a: string, b: string): number {
  return a === b ? 0 : (CONSONANT_PAIRS.get(`${a}|${b}`) ?? AGEING.cost.other);
}

/** §4.2: alphabet fit, era 1 only. */
const ALPHABET_FIT: Record<string, string> = {
  ð: "th", þ: "th", æ: "a", œ: "e", ø: "o", ö: "o",
  å: "a", ä: "a", á: "a", à: "a", â: "a", ã: "a",
  é: "e", è: "e", ê: "e", ë: "e", í: "i", ì: "i", î: "i", ï: "i",
  ó: "o", ò: "o", ô: "o", õ: "o", ú: "u", ù: "u", û: "u", ü: "u", ý: "y", ÿ: "y",
};

/** Refinement §15.1: apostrophes may be straight or curly, and a full stop marks a shortened word. */
const SEPARATOR = /[ \-'’‘.]/;

/** Vowel height order for §5.2: neighbours shift into one another most easily. */
const VOWEL_ORDER: Record<string, number> = { i: 0, y: 0, e: 1, a: 2, o: 3, u: 4 };
const SEMIVOWELS = new Set(["y|i", "i|y", "w|u", "u|w", "j|i", "i|j", "v|u", "u|v"]);
const vowelBase = (ch: string) => {
  const to = ALPHABET_FIT[ch];
  return to && to.length === 1 ? to : ch;
};

// ── Tokenisation (§2) ───────────────────────────────────────────────────────

interface Segment {
  vowel: boolean;
  /** Vowel runs: one letter per unit. Consonant clusters: consonant units. */
  units: string[];
}

function isVowelAt(chars: string[], i: number): boolean {
  const ch = chars[i];
  if (!VOWELS.has(ch)) return false;
  // y is a consonant when word-initial and followed by a vowel letter.
  if (ch === "y" && i === 0 && i + 1 < chars.length && VOWELS.has(chars[i + 1])) return false;
  return true;
}

export function segment(word: string): Segment[] {
  const chars = Array.from(word);
  const segments: Segment[] = [];
  const push = (vowel: boolean, unit: string) => {
    const last = segments[segments.length - 1];
    if (last && last.vowel === vowel) last.units.push(unit);
    else segments.push({ vowel, units: [unit] });
  };
  for (let i = 0; i < chars.length; ) {
    if (isVowelAt(chars, i)) {
      push(true, chars[i]);
      i++;
      continue;
    }
    const multi = AGEING.consonantUnits.find((u) => chars.slice(i, i + u.length).join("") === u);
    const unit = multi ?? chars[i];
    push(false, unit);
    i += Array.from(unit).length;
  }
  return segments;
}

const join = (segments: Segment[]) => segments.map((s) => s.units.join("")).join("");
const letterCount = (s: string) => Array.from(s.replace(/[ \-'’‘.]/g, "")).length;

/** Splits a form into words and separators, e.g. "stoke-on-trent" → ["stoke","-","on","-","trent"]. */
function splitForm(form: string): string[] {
  return form.split(/([ \-'’‘.])/).filter((p) => p.length > 0);
}

// ── Distance (§5.2) ─────────────────────────────────────────────────────────

const isVowelLetter = (ch: string) => VOWELS.has(ch);

const unitCache = new Map<string, string[]>();
/** A word as sound units: single vowel letters and consonant units (th, ch, qu…). */
function soundUnits(word: string): string[] {
  let units = unitCache.get(word);
  if (!units) {
    units = segment(word).flatMap((s) => s.units);
    if (unitCache.size > 20000) unitCache.clear();
    unitCache.set(word, units);
  }
  return units;
}

function substitutionCost(p: string, q: string): number {
  if (p === q) return 0;
  const c = AGEING.cost;
  const pv = isVowelLetter(p);
  const qv = isVowelLetter(q);
  if (pv && qv) {
    const a = vowelBase(p);
    const b = vowelBase(q);
    if (a === b) return c.vowelSame;
    const gap = Math.abs((VOWEL_ORDER[a] ?? 9) - (VOWEL_ORDER[b] ?? 99));
    return gap === 0 ? c.vowelSame : gap === 1 ? c.vowelNear : c.vowelFar;
  }
  if (!pv && !qv) return consonantCost(p, q);
  return SEMIVOWELS.has(`${p}|${q}`) ? c.semivowel : c.other;
}

/** The cost of unit `i` of `u` coming or going: doubles, h and vowels in a run are cheap. */
function presenceCost(u: string[], i: number): number {
  const c = AGEING.cost;
  const ch = u[i];
  if ((i > 0 && u[i - 1] === ch) || (i + 1 < u.length && u[i + 1] === ch)) return c.doubled;
  if (ch === "h") return c.weak;
  if (isVowelLetter(ch) && ((i > 0 && isVowelLetter(u[i - 1])) || (i + 1 < u.length && isVowelLetter(u[i + 1])))) return c.weak;
  return c.insertDelete;
}

/** Weighted Levenshtein over the sound units of two words, editing `a` into `b`. */
function wordDistance(a: string, b: string, initialWeight: number, finalLoss: number = AGEING.cost.insertDelete): number {
  const x = soundUnits(a);
  const y = soundUnits(b);
  const del = x.map((_, i) => presenceCost(x, i) * (i === 0 ? initialWeight : 1));
  const ins = y.map((_, j) => presenceCost(y, j) * (j === 0 ? initialWeight : 1));
  let prev = new Array<number>(y.length + 1);
  prev[0] = 0;
  for (let j = 1; j <= y.length; j++) prev[j] = prev[j - 1] + ins[j - 1];
  for (let i = 1; i <= x.length; i++) {
    const row = new Array<number>(y.length + 1);
    row[0] = prev[0] + del[i - 1];
    for (let j = 1; j <= y.length; j++) {
      // Letters lost after the last letter of `b` have worn off the end.
      const lost = j === y.length && i > 1 ? Math.min(del[i - 1], finalLoss) : del[i - 1];
      const sub = substitutionCost(x[i - 1], y[j - 1]) * (i === 1 && j === 1 ? initialWeight : 1);
      row[j] = Math.min(prev[j] + lost, row[j - 1] + ins[j - 1], prev[j - 1] + sub);
    }
    prev = row;
  }
  return prev[y.length];
}

const formWords = (form: string) => form.split(/[ \-'’‘.]+/).filter((w) => w.length > 0);

/**
 * Weighted distance between two forms (separators ignored). Forms with the same number of words
 * are compared word by word, each word's first sound counting double; otherwise as one string.
 * `wear` is true for ageing, where letters worn off the end of a word are cheap; false for takeover.
 */
export function weightedDistance(a: string, b: string, wear = true): number {
  const x = formWords(a);
  const y = formWords(b);
  const finalLoss = wear ? AGEING.cost.finalLoss : AGEING.cost.insertDelete;
  if (x.length !== y.length) return wordDistance(x.join(""), y.join(""), 1, finalLoss);
  let total = 0;
  for (let i = 0; i < x.length; i++) total += wordDistance(x[i], y[i], AGEING.cost.initialWeight, finalLoss);
  return total;
}

export function normalisedDistance(a: string, b: string, wear = true): number {
  const longer = Math.max(letterCount(a), letterCount(b));
  return longer === 0 ? 0 : weightedDistance(a, b, wear) / longer;
}

/** Recognisability of `b` against `a`: 1 − normalised distance, floored at 0. */
export function recognisability(a: string, b: string, wear = true): number {
  return Math.max(0, 1 - normalisedDistance(a, b, wear));
}

/** The floor a word of `letters` letters must meet where the whole form's floor is `floor`. */
export function wordFloor(floor: number, letters: number): number {
  return 1 - (1 - floor) * Math.min(1, letters / AGEING.shortWordLetters);
}

/**
 * Refinement §7: whether every word of `b` is recognisable enough against the matching word of
 * `a`, each by `wordFloor` for the length of the original word.
 */
export function wordsRecognisable(a: string, b: string, floor: number, wear = true): boolean {
  const x = formWords(a);
  const y = formWords(b);
  if (x.length !== y.length) return recognisability(a, b, wear) >= floor;
  return x.every((word, i) => recognisability(word, y[i], wear) >= wordFloor(floor, Array.from(word).length) - 1e-9);
}

// ── Target inventories (§2.4) ───────────────────────────────────────────────

export interface TargetInventory {
  vowelRuns: string[];
  consonantUnits: Set<string>;
  letters: Set<string>;
  endings: string[];
  /** Refinement §4: the consonant clusters the target's words start with, end with and hold
   *  inside ("" where a word starts or ends on a vowel). Absent: no cluster checks. */
  clusters?: {
    onsets: Set<string>;
    codas: Set<string>;
    medials: Set<string>;
    runs: Set<string>;
    firstRuns: Set<string>;
    /** The first consonant unit of any start, and the last of any end. */
    firstUnits: Set<string>;
    lastUnits: Set<string>;
    /** Letter pairs: anywhere in a word, and at its end; with how often each letter comes first
     *  and second in a pair, and how often each ends a word, to tell avoided from merely unseen. */
    pairs: Set<string>;
    lastPairs: Set<string>;
    pairFirst: Map<string, number>;
    pairSecond: Map<string, number>;
    pairTotal: number;
    lastLetters: Map<string, number>;
  };
  /** Refinement §6: the target's word lengths in letters, shortest first. Absent: no length fit. */
  lengths?: number[];
}

/**
 * Refinement §4: the clusters of `word` the target never uses, as "^tl" (start), "rs$" (end) or
 * "dnt" (inside); its vowel runs the target never uses ("~uu", or "^~ie" at the start); and its
 * letter pairs the target never uses ("…nr…" anywhere, "…ri$" at the end); and its letters the
 * target has no use for at all ("!j").
 * A cluster inside a word also passes if it splits into an end and a start.
 */
export function clusterFaults(word: string, inv: TargetInventory): string[] {
  const cl = inv.clusters;
  if (!cl) return [];
  const segs = segment(word);
  if (segs.length === 0) return [];
  const faults: string[] = [];
  // A letter the target has no use for at all.
  for (const ch of new Set(Array.from(word))) if (!inv.letters.has(ch)) faults.push(`!${ch}`);
  // A single consonant passes at a start or an end if any start or end has it there.
  const onset = segs[0].vowel ? "" : segs[0].units.join("");
  if (!(segs[0].units.length === 1 && !segs[0].vowel ? cl.firstUnits.has(onset) : cl.onsets.has(onset))) faults.push(`^${onset}`);
  const last = segs[segs.length - 1];
  const coda = last.vowel ? "" : last.units.join("");
  if (segs.length > 1 || last.vowel) {
    if (!(last.units.length === 1 && !last.vowel ? cl.lastUnits.has(coda) : cl.codas.has(coda))) faults.push(`${coda}$`);
  }
  // A pair the target never shows is a fault only where the target has letters enough that it
  // would have shown it by now: unseen is not avoided.
  const letters = Array.from(word);
  if (letters.length >= 2 && cl.pairTotal > 0) {
    const expected = (a: string, b: string) => ((cl.pairFirst.get(a) ?? 0) * (cl.pairSecond.get(b) ?? 0)) / cl.pairTotal;
    const x = letters[letters.length - 2];
    const y = letters[letters.length - 1];
    if (!cl.lastPairs.has(x + y) && ((cl.lastLetters.get(y) ?? 0) * (cl.pairFirst.get(x) ?? 0)) / cl.pairTotal >= AGEING.avoidedExpectation) {
      faults.push(`…${x}${y}$`);
    }
    for (let i = 1; i < letters.length; i++) {
      const pair = letters[i - 1] + letters[i];
      if (!cl.pairs.has(pair) && expected(letters[i - 1], letters[i]) >= AGEING.avoidedExpectation && !faults.includes(`…${pair}…`)) {
        faults.push(`…${pair}…`);
      }
    }
  }
  segs.forEach((seg, i) => {
    if (!seg.vowel) return;
    const run = seg.units.join("");
    if (!cl.runs.has(run)) faults.push(`~${run}`);
    else if (i === 0 && !cl.firstRuns.has(run)) faults.push(`^~${run}`);
  });
  for (let i = 1; i < segs.length - 1; i++) {
    if (segs[i].vowel) continue;
    const units = segs[i].units;
    const cluster = units.join("");
    if (cl.medials.has(cluster)) continue;
    let splits = false;
    for (let k = 0; k <= units.length && !splits; k++) {
      splits = cl.codas.has(units.slice(0, k).join("")) && cl.onsets.has(units.slice(k).join(""));
    }
    if (!splits) faults.push(cluster);
  }
  return faults;
}

export function buildInventory(targetNames: string[], extraEndings: string[] = []): TargetInventory {
  const names = targetNames.map((n) => n.trim().toLowerCase()).filter((n) => n.length > 0);
  const vowelCounts = new Map<string, number>();
  const consonantUnits = new Set<string>();
  const letters = new Set<string>();
  const endingCounts = new Map<string, number>();
  const clusters = {
    onsets: new Set<string>(),
    codas: new Set<string>(),
    medials: new Set<string>(),
    runs: new Set<string>(),
    firstRuns: new Set<string>(),
    firstUnits: new Set<string>(),
    lastUnits: new Set<string>(),
    pairs: new Set<string>(),
    lastPairs: new Set<string>(),
    pairFirst: new Map<string, number>(),
    pairSecond: new Map<string, number>(),
    pairTotal: 0,
    lastLetters: new Map<string, number>(),
  };
  const lengths: number[] = [];

  for (const name of names) {
    for (const ch of Array.from(name)) if (!SEPARATOR.test(ch)) letters.add(ch);
    const words = splitForm(name).filter((p) => !SEPARATOR.test(p));
    for (const word of words) {
      const segs = segment(word);
      segs.forEach((seg, i) => {
        if (seg.vowel) {
          const run = seg.units.join("");
          vowelCounts.set(run, (vowelCounts.get(run) ?? 0) + 1);
          clusters.runs.add(run);
          if (i === 0) clusters.firstRuns.add(run);
        } else {
          for (const u of seg.units) consonantUnits.add(u);
          if (i > 0 && i < segs.length - 1) clusters.medials.add(seg.units.join(""));
        }
      });
      if (segs.length === 0) continue;
      const wordLetters = Array.from(word);
      for (let i = 1; i < wordLetters.length; i++) {
        const a = wordLetters[i - 1];
        const b = wordLetters[i];
        clusters.pairs.add(a + b);
        clusters.pairFirst.set(a, (clusters.pairFirst.get(a) ?? 0) + 1);
        clusters.pairSecond.set(b, (clusters.pairSecond.get(b) ?? 0) + 1);
        clusters.pairTotal++;
      }
      if (wordLetters.length >= 2) clusters.lastPairs.add(wordLetters[wordLetters.length - 2] + wordLetters[wordLetters.length - 1]);
      const finalLetter = wordLetters[wordLetters.length - 1];
      clusters.lastLetters.set(finalLetter, (clusters.lastLetters.get(finalLetter) ?? 0) + 1);
      if (!segs[0].vowel) clusters.firstUnits.add(segs[0].units[0]);
      const lastSeg = segs[segs.length - 1];
      if (!lastSeg.vowel) clusters.lastUnits.add(lastSeg.units[lastSeg.units.length - 1]);
      lengths.push(wordLetters.length);
      clusters.onsets.add(segs[0].vowel ? "" : segs[0].units.join(""));
      const last = segs[segs.length - 1];
      clusters.codas.add(last.vowel ? "" : last.units.join(""));
    }
    const last = Array.from(words[words.length - 1] ?? "");
    const seen = new Set<string>();
    for (const len of AGEING.endingLengths) {
      if (last.length < len) continue;
      const ending = last.slice(-len).join("");
      if (seen.has(ending)) continue;
      seen.add(ending);
      endingCounts.set(ending, (endingCounts.get(ending) ?? 0) + 1);
    }
  }

  const byCount = (m: Map<string, number>) => [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const vowelRuns = byCount(vowelCounts).slice(0, AGEING.vowelRunInventorySize).map(([r]) => r);
  const minNames = Math.max(AGEING.endingMinNames, AGEING.endingMinShare * names.length);
  // Refinement §9: an ending that is nearly always the tail of a longer one ("uth" of "outh",
  // "ord" of "ford") is left to the longer one.
  const tailOfLonger = (ending: string, n: number) => {
    for (const [other, m] of endingCounts) {
      if (other.length === ending.length + 1 && other.endsWith(ending) && m >= AGEING.endingTailShare * n) return true;
    }
    return false;
  };
  const endings = byCount(endingCounts)
    .filter(([e, n]) => n >= minNames && !tailOfLonger(e, n))
    .slice(0, AGEING.endingInventorySize)
    .map(([e]) => e);
  for (const e of extraEndings.map((x) => x.toLowerCase())) if (!endings.includes(e)) endings.push(e);
  lengths.sort((a, b) => a - b);
  return { vowelRuns, consonantUnits, letters, endings, clusters, lengths };
}

/** The value `share` of the way through the target's sorted word lengths. */
function lengthAt(inv: TargetInventory, share: number): number | undefined {
  const l = inv.lengths;
  return l && l.length > 0 ? l[Math.min(l.length - 1, Math.floor(share * l.length))] : undefined;
}

// ── Moves (§4) ──────────────────────────────────────────────────────────────

export type MoveId = "M1" | "M2" | "M3" | "M4" | "M5" | "M6" | "M7" | "M8" | "M9" | "M10" | "M11";

/** The ageing profile's moves (ageing §4.1). Never includes M10 or M11. */
export const AGEING_MOVES: ReadonlySet<MoveId> = new Set<MoveId>(["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "M9"]);
/** The takeover profile's moves (takeover §4.1): no erosion (M1–M3), plus M10 and M11. */
export const TAKEOVER_MOVES: ReadonlySet<MoveId> = new Set<MoveId>(["M4", "M5", "M6", "M7", "M8", "M9", "M10", "M11"]);

function firstUnit(segments: Segment[]): string {
  return segments[0]?.units[0] ?? "";
}

/** §4 constraints; `firstMayChange` allows a substitution (M4, M6) or M7 at the first unit. */
function valid(before: Segment[], after: string, firstMayChange: boolean): boolean {
  if (Array.from(after).length < AGEING.minLetters) return false;
  // Refinement §4: no letter three times running, and no new stutter (Londonon, Londondon).
  if (/(.)\1\1/u.test(after)) return false;
  const stutter = /(.{2,})\1/u.exec(after)?.[0];
  if (stutter && !join(before).includes(stutter)) return false;
  const segs = segment(after);
  if (segs.filter((s) => s.vowel).length < AGEING.minVowelRuns) return false;
  return firstMayChange || firstUnit(segs) === firstUnit(before);
}

const clone = (segments: Segment[]) => segments.map((s) => ({ vowel: s.vowel, units: [...s.units] }));

/** All single-move variants of one word, constraint-checked and distinct. */
export function wordVariants(word: string, inv: TargetInventory, moves: ReadonlySet<MoveId> = AGEING_MOVES): Map<string, MoveId> {
  const segs = segment(word);
  const out = new Map<string, MoveId>();
  // Refinement §4: a move may mend a cluster the target never uses, never make a new one —
  // unless it mends more than it makes.
  const faults = inv.clusters ? new Set(clusterFaults(word, inv)) : undefined;
  const add = (move: MoveId, result: string, firstMayChange = false) => {
    if (!moves.has(move)) return;
    if (result === word || out.has(result) || !valid(segs, result, firstMayChange)) return;
    if (faults) {
      const after = clusterFaults(result, inv);
      if (after.length >= faults.size && after.some((f) => !faults.has(f))) return;
    }
    out.set(result, move);
  };
  const vowelIdx = segs.map((s, i) => (s.vowel ? i : -1)).filter((i) => i >= 0);
  // Refinement §3: a word keeps its first sound unless the target has no word that starts that way.
  const firstSound = segs[0] ? (segs[0].vowel ? `^~${segs[0].units.join("")}` : `^${segs[0].units.join("")}`) : "";
  const firstFree = !faults || faults.has(firstSound) || (segs[0]?.vowel === true && faults.has(firstSound.slice(1)));

  // M1 apocope, M2 final-syllable loss.
  add("M1", join(segs.slice(0, -1)));
  add("M2", join(segs.slice(0, -2)));

  // M3 syncope: delete a vowel run that is neither the first nor the last.
  for (const i of vowelIdx.slice(1, -1)) add("M3", join(segs.filter((_, j) => j !== i)));

  // M4 vowel shift.
  for (const i of vowelIdx) {
    const run = segs[i].units.join("");
    for (const r of inv.vowelRuns) {
      if (r === run) continue;
      // Refinement §3: a run shifts to a neighbouring run, not to any run at all.
      if (i === 0 && !firstFree) break;
      const reach = i === vowelIdx[0] ? AGEING.stressedVowelShiftMaxDistance : AGEING.vowelShiftMaxDistance;
      if (wordDistance(run, r, 1) > reach) continue;
      const next = clone(segs);
      next[i].units = Array.from(r);
      add("M4", join(next), i === 0);
    }
  }

  // M5 vowel shortening.
  for (const i of vowelIdx) {
    if (segs[i].units.length < 2) continue;
    for (let k = 0; k < segs[i].units.length; k++) {
      const next = clone(segs);
      next[i].units.splice(k, 1);
      add("M5", join(next));
    }
  }

  // M6 consonant shift (to a related consonant in the target inventory); M7 cluster simplification.
  segs.forEach((s, i) => {
    if (s.vowel) return;
    s.units.forEach((unit, k) => {
      for (const other of inv.consonantUnits) {
        if (other === unit) continue;
        // Refinement §3: only along a known path; a word's first sound only to a close partner.
        const cost = consonantCost(unit, other);
        if (cost >= AGEING.cost.other) continue;
        if (i === 0 && k === 0 && (!firstFree || cost > AGEING.cost.consonantClose)) continue;
        const next = clone(segs);
        next[i].units[k] = other;
        add("M6", join(next), i === 0 && k === 0);
      }
      if (s.units.length >= 2) {
        // Refinement §3: a word only loses its first sound from a start the target never uses.
        if (i === 0 && k === 0 && !firstFree) return;
        const next = clone(segs);
        next[i].units.splice(k, 1);
        add("M7", join(next), i === 0 && k === 0);
      }
    });
  });

  // M8 degemination: two identical adjacent consonant letters.
  const chars = Array.from(word);
  for (let i = 1; i < chars.length; i++) {
    if (chars[i] === chars[i - 1] && !isVowelAt(chars, i)) add("M8", [...chars.slice(0, i), ...chars.slice(i + 1)].join(""));
  }

  // M9 ending snap: replace the final 1–3 segments with a target ending close enough to them.
  // Refinement §9: the stem that stays is at least two segments, a vowel run among them.
  for (let n = 1; n <= 3 && n <= segs.length - 2; n++) {
    const replaced = join(segs.slice(-n));
    const stem = join(segs.slice(0, -n));
    const replacedVowel = segs[segs.length - n].vowel;
    for (const ending of inv.endings) {
      if (ending === replaced) continue;
      // A vowel ending takes the place of a vowel, a consonant ending of a consonant.
      if (isVowelAt(Array.from(ending), 0) !== replacedVowel) continue;
      if (wordDistance(replaced, ending, 1) <= AGEING.endingSnapMaxDistance) add("M9", stem + ending);
    }
  }

  // M10 ending addition (takeover §5): a shared boundary letter appears once.
  if (moves.has("M10")) {
    for (const ending of inv.endings) {
      if (word.endsWith(ending)) continue;
      const last = chars[chars.length - 1];
      add("M10", last === Array.from(ending)[0] ? word + Array.from(ending).slice(1).join("") : word + ending);
    }
  }

  // M11 vowel insertion (takeover §5): (a) inside a cluster of 2+ units; (b) before a word-initial
  // cluster of 2+ units — the one exception to the first-unit rule.
  if (moves.has("M11")) {
    segs.forEach((s, i) => {
      if (s.vowel || s.units.length < 2) return;
      for (let k = 1; k < s.units.length; k++) {
        for (const run of inv.vowelRuns) {
          add("M11", join(segs.slice(0, i)) + s.units.slice(0, k).join("") + run + s.units.slice(k).join("") + join(segs.slice(i + 1)));
        }
      }
    });
    // (b) only before a start the target never uses (refinement §3).
    if (segs.length > 0 && !segs[0].vowel && segs[0].units.length >= 2 && firstFree) {
      for (const run of inv.vowelRuns) add("M11", run + word, true);
    }
  }
  return out;
}

interface FormVariant {
  form: string;
  /** Index of the changed word in `splitForm(form)`. */
  part: number;
  move: MoveId;
}

/** Every single-move variant of a whole form: one move applied to one word, first move kept. */
function formVariantsDetailed(
  form: string,
  inv: TargetInventory,
  moves: ReadonlySet<MoveId>,
  held?: boolean[],
  allow?: (part: number, move: MoveId) => boolean,
  variantsOf: (word: string) => Map<string, MoveId> = (word) => wordVariants(word, inv, moves),
): FormVariant[] {
  const parts = splitForm(form);
  const out = new Map<string, FormVariant>();
  parts.forEach((part, i) => {
    if (SEPARATOR.test(part) || held?.[i]) return;
    for (const [variant, move] of variantsOf(part)) {
      if (allow && !allow(i, move)) continue;
      const next = [...parts];
      next[i] = variant;
      const joined = next.join("");
      if (!out.has(joined)) out.set(joined, { form: joined, part: i, move });
    }
  });
  return [...out.values()];
}

/** The ageing profile's variants of a whole form. */
function formVariants(form: string, inv: TargetInventory, held: boolean[]): string[] {
  return formVariantsDetailed(form, inv, AGEING_MOVES, held).map((v) => v.form);
}

/** §4.2: replace letters missing from the target set, where the replacement letters are present. */
export function alphabetFit(form: string, letters: Set<string>): string {
  return Array.from(form)
    .map((ch) => {
      if (SEPARATOR.test(ch) || letters.has(ch)) return ch;
      const to = ALPHABET_FIT[ch];
      return to && Array.from(to).every((t) => letters.has(t)) ? to : ch;
    })
    .join("");
}

/** Letters that lose no mark when decomposed, and their plain spelling. */
const PLAIN_LETTERS: Record<string, string> = { ł: "l", đ: "d", ħ: "h", ı: "i", ŋ: "ng", ß: "ss", ʻ: "", ʼ: "" };

/**
 * Refinement §15.2: what a language without a sound most readily says for it, best first. A choice is
 * taken when the target has every letter of it.
 */
const SOUND_FIT: Record<string, string[]> = {
  b: ["p", "v", "m"], c: ["k", "s", "g"], d: ["t"], f: ["p", "h", "v", "b"], g: ["k", "c", "h"], h: [""],
  j: ["y", "i", "z", "g", "s"], k: ["c", "g", "q"], l: ["r", "n"], m: ["n", "b"], n: ["m", "l"], p: ["b", "f"],
  q: ["k", "c", "g"], r: ["l", "d"], s: ["z", "h", "t"], t: ["d", "k"], v: ["b", "w", "f", "u"], w: ["v", "u", "b"],
  x: ["ks", "cs", "s", "k", "h"], y: ["i", "j", "e"], z: ["s", "j"],
  a: ["o", "e"], e: ["i", "a"], i: ["e", "y"], o: ["u", "a"], u: ["o", "w"],
};

/** Refinement §15.2: a word respelt so that it holds no letter the target lacks, as nearly as it can be. */
export function soundFit(word: string, letters: Set<string>): string {
  const has = (text: string) => Array.from(text).every((ch) => letters.has(ch));
  const fitted = Array.from(alphabetFit(word, letters))
    .map((ch) => {
      if (letters.has(ch)) return ch;
      const plain = PLAIN_LETTERS[ch] ?? ch.normalize("NFD").replace(/\p{M}/gu, "");
      return Array.from(plain)
        .map((p) => (letters.has(p) ? p : (SOUND_FIT[p]?.find(has) ?? p)))
        .join("");
    })
    .join("");
  if (fitted === word) return word;
  // Letters respelt alike may not run to three, nor open a word as a double (Llan- → Ran-).
  return fitted.replace(/(.)\1\1+/gu, "$1$1").replace(/^(.)\1/u, "$1");
}

/**
 * Refinement §15.1: which parts of a split form are held as they are: words under three letters
 * (Y, de, the s of King's) and shortened words marked by a full stop (St., Ste.).
 */
function heldParts(parts: string[]): boolean[] {
  return parts.map((p, i) => !SEPARATOR.test(p) && (isPassthroughWord(p) || parts[i + 1] === "."));
}

/** The words of a form that may change, given which parts are held; the form itself if none are. */
function changingWords(form: string, held: boolean[]): string {
  if (!held.includes(true)) return form;
  return splitForm(form)
    .filter((p, i) => !SEPARATOR.test(p) && !held[i])
    .join(" ");
}

/** The alphabet fit of every word that may change. */
function alphabetFitWords(form: string, held: boolean[], letters: Set<string>): string {
  return splitForm(form).map((p, i) => (held[i] ? p : alphabetFit(p, letters))).join("");
}

// ── Validation (§1) ─────────────────────────────────────────────────────────

const NAME_CHARACTERS = /^[\p{L} \-'’‘.]+$/u;

/** Returns a notice if the source name is unusable, otherwise null. */
export function validateSource(source: string): string | null {
  const s = source.normalize("NFC").trim();
  if (!s) return "Enter a name to age.";
  if (!NAME_CHARACTERS.test(s)) return "Use letters, spaces, hyphens, apostrophes and full stops only.";
  // Refinement §15.1: shorter words are kept as they are, so one longer word is enough.
  const parts = splitForm(s);
  const held = heldParts(parts);
  if (!parts.some((p, i) => !SEPARATOR.test(p) && !held[i])) {
    return `At least one word needs ${AGEING.minWordLetters} letters or more.`;
  }
  return null;
}

// ── Search and selection (§5–§7) ────────────────────────────────────────────

export interface AgeingInput {
  source: string;
  targetNames: string[];
  /** Extra endings for the ending inventory (Place packs: the endings the Place model recognises). */
  extraEndings?: string[];
  /**
   * Builds a scorer from a list of names: the returned function gives the per-character
   * log-probability of one lowercase word, end token included. Called once with all target names
   * (to score candidates) and once per held-out fold (to score the target names themselves).
   */
  buildScorer: (names: string[]) => (word: string) => number;
  depth: number;
  count: number;
  /** The run's RNG; four independent search streams are drawn from it. */
  rng: () => number;
}

export interface AgeingCandidate {
  /** Title-cased final form. */
  name: string;
  /** Title-cased trail, source first, consecutive repeats collapsed. */
  trail: string[];
  score: number;
  plausibility: number;
  recognisability: number;
}

export interface AgeingResult {
  candidates: AgeingCandidate[];
  notice?: string;
}

interface BeamItem {
  form: string;
  trail: string[];
}

/** Title case: first letter of each word upper, the rest lower; separators kept. */
export function titleCase(form: string): string {
  return splitForm(form)
    .map((p) => (SEPARATOR.test(p) ? p : p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()))
    .join("");
}

export function eraWeight(era: number, depth: number): number {
  return AGEING.eraWeight.base + AGEING.eraWeight.span * (era / depth);
}

/** Samples `k` items without replacement, with probability ∝ exp(score ÷ τ). */
function sampleBeam<T>(items: [T, number][], k: number, rng: () => number, temperature: number): T[] {
  if (items.length <= k) return items.map(([t]) => t);
  const max = Math.max(...items.map(([, s]) => s));
  const pool = items.map(([t, s]): [T, number] => [t, Math.exp((s - max) / temperature)]);
  const chosen: T[] = [];
  for (let n = 0; n < k; n++) {
    const total = pool.reduce((sum, [, w]) => sum + w, 0);
    let r = rng() * total;
    let idx = pool.length - 1;
    for (let i = 0; i < pool.length; i++) {
      r -= pool[i][1];
      if (r < 0) {
        idx = i;
        break;
      }
    }
    chosen.push(pool[idx][0]);
    pool.splice(idx, 1);
  }
  return chosen;
}

/**
 * §5.1: plausibility is the share of target names scoring no higher than a form. Each target name
 * is scored by a model built without its fold, so memorised names don't set the bar; and a word
 * that is itself in the target is scored the same way, so the target's own names have no pull
 * over new ones (refinement §5). A form of several words sits halfway between its weakest word
 * and the average of its words.
 */
function plausibilityScorer(targetNames: string[], buildScorer: AgeingInput["buildScorer"]): (form: string) => number {
  const words = (form: string) => splitForm(form).filter((p) => !SEPARATOR.test(p));
  const meanScore = (scoreWord: (w: string) => number, form: string) => {
    const w = words(form);
    return w.reduce((sum, x) => sum + scoreWord(x), 0) / Math.max(1, w.length);
  };
  const fullScorer = buildScorer(targetNames);
  const lowerTargets = targetNames.map((n) => n.trim().toLowerCase());
  // Folds are dealt over distinct names, so every copy of a name is held out together.
  const foldOf = new Map<string, number>();
  for (const name of lowerTargets) if (!foldOf.has(name)) foldOf.set(name, foldOf.size % AGEING.heldOutFolds);
  const heldOutWord = new Map<string, (w: string) => number>();
  const targetScores: number[] = [];
  for (let fold = 0; fold < AGEING.heldOutFolds; fold++) {
    const held = [...foldOf].filter(([, f]) => f === fold).map(([name]) => name);
    if (held.length === 0) continue;
    const scorer = buildScorer(targetNames.filter((_, i) => foldOf.get(lowerTargets[i]) !== fold));
    for (const name of held) {
      targetScores.push(meanScore(scorer, name));
      for (const w of words(name)) if (!heldOutWord.has(w)) heldOutWord.set(w, scorer);
    }
  }
  targetScores.sort((a, b) => a - b);
  const wordCache = new Map<string, number>();
  const wordPlausibility = (word: string) => {
    let p = wordCache.get(word);
    if (p === undefined) {
      const s = (heldOutWord.get(word) ?? fullScorer)(word);
      let lo = 0;
      let hi = targetScores.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (targetScores[mid] <= s) lo = mid + 1;
        else hi = mid;
      }
      p = lo / targetScores.length;
      wordCache.set(word, p);
    }
    return p;
  };
  const pCache = new Map<string, number>();
  return (form: string) => {
    let p = pCache.get(form);
    if (p === undefined) {
      // Halfway between the weakest word and the average: one poor word counts, but a short
      // word that cannot change (Old, Caer) does not sink the whole name.
      const each = words(form).map(wordPlausibility);
      p = each.length === 0 ? 0 : (Math.min(...each) + each.reduce((a, b) => a + b, 0) / each.length) / 2;
      pCache.set(form, p);
    }
    return p;
  };
}

/** Refinement §4: the plausibility multiplier for a form's clusters the target never uses. */
function faultScorer(inv: TargetInventory): (form: string) => number {
  const cache = new Map<string, number>();
  return (form: string) => {
    let n = 0;
    for (const part of splitForm(form)) {
      if (SEPARATOR.test(part)) continue;
      let c = cache.get(part);
      if (c === undefined) {
        c = clusterFaults(part, inv).length;
        cache.set(part, c);
      }
      n += c;
    }
    return n === 0 ? 1 : Math.pow(AGEING.faultPenalty, n);
  };
}

// ── Shared search (ageing §6) ───────────────────────────────────────────────

interface SearchItem<S> {
  form: string;
  trail: string[];
  state: S;
}

/** The profile-specific parts of the search. */
interface SearchProfile<S> {
  eras: number;
  stepsPerEra: number;
  runs: number;
  beamWidth: number;
  temperature: number;
  /** Score weight w for an era: score = w × P + (1 − w) × R. */
  weight: (era: number) => number;
  /** Minimum R between an era's start and end forms; undefined applies none. */
  stepLimit?: number;
  /** Whether an era may end on `form`, given the item it started from; undefined allows any. */
  eraAllows?: (start: SearchItem<S>, form: string) => boolean;
  /** Applied to each beam form at the start of era 1 (alphabet fit). */
  startForm: (form: string) => string;
  /** Single-move successors of a form, with their search state. */
  expand: (form: string, state: S) => { form: string; state: S }[];
  score: (form: string, w: number, era: number) => number;
}

/** Independent stochastic beam searches; returns every surviving end-of-search item. */
function beamSearch<S>(source: string, initial: S, profile: SearchProfile<S>, inputRng: () => number): SearchItem<S>[] {
  const pool: SearchItem<S>[] = [];
  for (let run = 0; run < profile.runs; run++) {
    const rng = mulberry32(Math.floor(inputRng() * 0x100000000) >>> 0);
    let beam: SearchItem<S>[] = [{ form: source, trail: [source], state: initial }];
    for (let era = 1; era <= profile.eras && beam.length > 0; era++) {
      const w = profile.weight(era);
      type Entry = { item: SearchItem<S>; form: string; state: S };
      let working: Entry[] = beam.map((b) => ({ item: b, form: era === 1 ? profile.startForm(b.form) : b.form, state: b.state }));
      for (let step = 0; step < profile.stepsPerEra; step++) {
        const seen = new Map<string, Entry>();
        for (const entry of working) {
          for (const next of [{ form: entry.form, state: entry.state }, ...profile.expand(entry.form, entry.state)]) {
            if (!seen.has(next.form)) seen.set(next.form, { item: entry.item, form: next.form, state: next.state });
          }
        }
        const scored = [...seen.values()].map((e): [Entry, number] => [e, profile.score(e.form, w, era)]);
        working = sampleBeam(scored, profile.beamWidth, rng, profile.temperature);
      }
      // Ageing §5.4 step limit, then record each survivor's era-end form.
      const limit = profile.stepLimit;
      beam = working
        .filter((e) => limit === undefined || recognisability(e.item.form, e.form) >= limit)
        .filter((e) => !profile.eraAllows || profile.eraAllows(e.item, e.form))
        .map((e) => ({ form: e.form, trail: [...e.item.trail, e.form], state: e.state }));
    }
    pool.push(...beam);
  }
  return pool;
}

/** Refinement §11: the notice when no form reached the minimum plausibility. */
export const NEAREST_NOTICE = "None of these sounds much like the target pack yet. Try a deeper age or a different target pack.";
/** The same at the deepest age, where there is no deeper one to try (§15.3). */
export const NEAREST_NOTICE_DEEPEST = "None of these sounds much like the target pack. Try a different target pack.";

/** Refinement §15.3: the notice when fewer names than `wanted` were found; a deeper age allows more change. */
export function fewNotice(found: number, wanted: number, depth: number): string | undefined {
  if (found >= wanted) return undefined;
  const tried = depth < AGEING.depth.max ? "Try a deeper age or a different target pack." : "Try a different target pack.";
  if (found === 0) return `This name doesn't fit the target pack. ${tried}`;
  return `Only ${found} ${found === 1 ? "name" : "names"} found. ${tried}`;
}

export function ageName(input: AgeingInput): AgeingResult {
  const sourceError = validateSource(input.source);
  if (sourceError) throw new Error(sourceError);
  if (input.targetNames.length < AGEING.minTargetNames) {
    throw new Error(`A target pack needs at least ${AGEING.minTargetNames} names.`);
  }
  const depth = Math.min(AGEING.depth.max, Math.max(AGEING.depth.min, Math.floor(input.depth)));
  const count = Math.floor(input.count);
  const written = input.source.normalize("NFC").trim().replace(/\s+/g, " ");
  const source = written.toLowerCase();
  const writtenParts = splitForm(written);
  const held = heldParts(writtenParts);
  const inv = buildInventory(input.targetNames, input.extraEndings);
  // Refinement §15.1: names are judged on the words that may change.
  const content = (form: string) => changingWords(form, held);
  const sourceContent = content(source);
  const plausibilityOf = plausibilityScorer(input.targetNames, input.buildScorer);
  const plausibility = (form: string) => plausibilityOf(content(form));
  // Refinement §15.2: the source as the target would have to spell it; used only when needed.
  const fit = (form: string) =>
    splitForm(form).map((p, i) => (SEPARATOR.test(p) || held[i] ? p : soundFit(p, inv.letters))).join("");
  const fittedContent = content(fit(source));
  let respelt = false;
  const rCache = new Map<string, number>();
  const rSource = (form: string) => {
    let r = rCache.get(form);
    if (r === undefined) {
      r = recognisability(sourceContent, content(form));
      // Letters the target cannot write are not counted against a respelt name.
      if (respelt) r = Math.max(r, recognisability(fittedContent, content(form)));
      rCache.set(form, r);
    }
    return r;
  };
  // Refinement §6: each word wears down as the eras pass, to no less than the target's shorter words.
  const faults = faultScorer(inv);
  const faultFit = (form: string) => faults(content(form));
  const short = lengthAt(inv, 0.25);
  const sourceLengths = formWords(sourceContent).map((w) => Array.from(w).length);
  const lengthFit = (form: string, era: number) => {
    if (short === undefined) return 1;
    const words = formWords(content(form));
    let fit = 0;
    words.forEach((word, i) => {
      const from = sourceLengths[i] ?? Array.from(word).length;
      const ideal = Math.max(from * (1 - AGEING.erosionPerEra * era), Math.min(from, short));
      const gap = Array.from(word).length - ideal;
      const off = Math.max(0, Math.abs(gap) - AGEING.lengthSlack);
      fit += Math.max(AGEING.lengthFloor, 1 - (gap < 0 ? AGEING.shortPenalty : AGEING.lengthPenalty) * off);
    });
    return fit / Math.max(1, words.length);
  };
  // Refinement §5 and §8: plausible enough is enough; each era aims a little further from the source.
  const enough = (p: number) => Math.min(1, p / AGEING.plausibleEnough);
  const driftFit = (form: string, era: number) => {
    const aim = AGEING.drift.start - AGEING.drift.perEra * era;
    const off = Math.max(0, Math.abs(rSource(form) - aim) - AGEING.drift.band);
    return 1 - Math.min(1, off / AGEING.drift.reach);
  };
  const score = (form: string, w: number, era: number) =>
    w * enough(plausibility(form)) * faultFit(form) * lengthFit(form, era) + (1 - w) * driftFit(form, era);
  // Refinement §7: the search never leaves the floors the final forms must meet.
  const floor = AGEING.depthFloor[depth];
  const withinFloors = (form: string) => rSource(form) >= floor && (wordsRecognisable(sourceContent, content(form), floor) || (respelt && wordsRecognisable(fittedContent, content(form), floor)));
  const variantCache = new Map<string, string[]>();
  const variants = (form: string) => {
    let v = variantCache.get(form);
    if (!v) {
      v = formVariants(form, inv, held).filter(withinFloors);
      variantCache.set(form, v);
    }
    return v;
  };

  // §6: four independent stochastic beam searches.
  const search = () => beamSearch<undefined>(
    source,
    undefined,
    {
      eras: depth,
      stepsPerEra: AGEING.stepsPerEra,
      runs: AGEING.runs,
      beamWidth: AGEING.beamWidth,
      temperature: AGEING.temperature,
      weight: (era) => eraWeight(era, depth),
      stepLimit: AGEING.stepLimit,
      // Refinement §8: a name only moves away from its origin, and never returns to an earlier form.
      eraAllows: (start, form) =>
        form === start.form || (rSource(form) <= rSource(start.form) + 1e-9 && !start.trail.includes(form)),
      startForm: (form) => (respelt ? fit(form) : alphabetFitWords(form, held, inv.letters)),
      expand: (form) => variants(form).map((f) => ({ form: f, state: undefined })),
      score,
    },
    input.rng,
  );
  let pool: BeamItem[] = search();

  // §7.1 filtering.
  const finalW = eraWeight(depth, depth);
  const filter = (minPlausibility: number) => {
    const kept = new Map<string, BeamItem & { score: number }>();
    for (const item of pool) {
      if (item.form === source) continue;
      if (!withinFloors(item.form)) continue;
      if (plausibility(item.form) < minPlausibility) continue;
      if (Array.from(content(item.form)).some((ch) => !SEPARATOR.test(ch) && !inv.letters.has(ch))) continue;
      const s = score(item.form, finalW, depth);
      const existing = kept.get(item.form);
      if (!existing || s > existing.score) kept.set(item.form, { ...item, score: s });
    }
    return kept;
  };
  // Refinement §11: when no form is plausible enough (a light ageing into a very different
  // language), the nearest forms are given anyway, with a notice.
  let best = filter(AGEING.minPlausibility);
  // Refinement §15.2: where letters the target lacks leave too few forms, the search runs again from
  // the source as the target would spell it.
  if (filter(0).size < AGEING.noticeBelow && fittedContent !== sourceContent) {
    respelt = true;
    rCache.clear();
    variantCache.clear();
    pool = [...pool, ...search()];
    best = filter(AGEING.minPlausibility);
  }
  const nearest = best.size === 0;
  if (nearest) {
    // Ranked by how little they changed, then by how few faults they keep: plausibility says
    // nothing here.
    best = filter(0);
    for (const item of best.values()) item.score = rSource(item.form) + 0.01 * faultFit(item.form);
  }

  // §7.2 ranking and diversity.
  const ranked = [...best.values()].sort((a, b) => b.score - a.score || a.form.localeCompare(b.form));
  const selected: typeof ranked = [];
  // Refinement §10: the first pass also wants a different ending from every name already chosen.
  const tail = (form: string) => Array.from(form).slice(-AGEING.varietyTail).join("");
  AGEING.diversity.forEach((threshold, pass) => {
    for (const c of ranked) {
      if (selected.length >= count) break;
      if (selected.includes(c)) continue;
      if (pass === 0 && (c.score < ranked[0].score - AGEING.varietyMargin || selected.some((s) => tail(s.form) === tail(c.form)))) continue;
      if (selected.every((s) => normalisedDistance(s.form, c.form) >= threshold)) selected.push(c);
    }
  });
  for (const c of ranked) {
    if (selected.length >= count) break;
    if (!selected.includes(c)) selected.push(c);
  }

  // §7.3 trail tidy-up; held words keep the casing they were given.
  const caseForm = (form: string) => splitForm(form).map((p, i) => (held[i] ? writtenParts[i] : titleCase(p))).join("");
  const candidates = selected.map((c) => ({
    name: caseForm(c.form),
    trail: c.trail.filter((f, i) => i === 0 || f !== c.trail[i - 1]).map(caseForm),
    score: c.score,
    plausibility: plausibility(c.form),
    recognisability: rSource(c.form),
  }));
  const notice = nearest && candidates.length > 0 ? (depth < AGEING.depth.max ? NEAREST_NOTICE : NEAREST_NOTICE_DEEPEST) : fewNotice(candidates.length, Math.min(count, AGEING.noticeBelow), depth);
  return { candidates, notice };
}

// ── Takeover profile (takeover brief) ───────────────────────────────────────

/** The takeover pack's inventories and plausibility reference, built once and shared by a batch. */
export interface TakeoverTarget {
  inv: TargetInventory;
  plausibility: (form: string) => number;
  /** Takeover-profile variants of one word, cached for the batch. */
  wordVariants: (word: string) => Map<string, MoveId>;
  /** The plausibility multiplier for a form's clusters the pack never uses (refinement §4). */
  faultFit?: (form: string) => number;
}

export function prepareTakeoverTarget(
  targetNames: string[],
  buildScorer: AgeingInput["buildScorer"],
  extraEndings?: string[],
): TakeoverTarget {
  if (targetNames.length < AGEING.minTargetNames) {
    throw new Error(`A takeover pack needs at least ${AGEING.minTargetNames} names.`);
  }
  const inv = buildInventory(targetNames, extraEndings);
  const cache = new Map<string, Map<string, MoveId>>();
  const variantsOf = (word: string) => {
    let v = cache.get(word);
    if (!v) {
      v = wordVariants(word, inv, TAKEOVER_MOVES);
      cache.set(word, v);
    }
    return v;
  };
  return { inv, plausibility: plausibilityScorer(targetNames, buildScorer), wordVariants: variantsOf, faultFit: faultScorer(inv) };
}

export interface AdoptionInput {
  /** The generated native name. */
  native: string;
  /** From prepareTakeoverTarget, or the pack itself (prepared on each call). */
  target: TakeoverTarget | { targetNames: string[]; extraEndings?: string[]; buildScorer: AgeingInput["buildScorer"] };
  /** This adoption's RNG; four independent search streams are drawn from it. */
  rng: () => number;
  /** Refinement §15.4: where no form is plausible enough, give the best of the rest instead of null. */
  nearest?: boolean;
}

export interface Adoption {
  native: string;
  adopted: string;
  score: number;
  plausibility: number;
  recognisability: number;
  /** Moves applied, in order (alphabet fit not included). */
  moves: MoveId[];
}

interface TakeoverState {
  /** M10 and M11 counts per word, indexed by `splitForm` part. */
  added: number[];
  inserted: number[];
  /** M9 and M10 together: changes of ending per word. */
  endings: number[];
  moves: MoveId[];
}

/** §3: a word under three letters passes through untouched (de, Ó, ibn). */
export function isPassthroughWord(word: string): boolean {
  return !SEPARATOR.test(word) && Array.from(word).length < TAKEOVER.passthroughBelow;
}

/**
 * Adopts one native name into the takeover pack's language in a single event (§4): the best
 * candidate passing every §4.4 filter, or null if none does (or the name has no word of 3+ letters).
 */
export function adoptName(input: AdoptionInput): Adoption | null {
  const target =
    "inv" in input.target
      ? input.target
      : prepareTakeoverTarget(input.target.targetNames, input.target.buildScorer, input.target.extraEndings);
  const native = input.native.normalize("NFC").trim().replace(/\s+/g, " ");
  if (!NAME_CHARACTERS.test(native)) return null;
  const nativeParts = splitForm(native);
  const held = heldParts(nativeParts);
  if (!nativeParts.some((p, i) => !SEPARATOR.test(p) && !held[i])) return null;

  const source = native.toLowerCase();
  const { inv, plausibility: plausibilityOf } = target;
  // §4.3: P and R are taken over the words that aren't passthrough.
  const content = (form: string) =>
    splitForm(form).filter((p, i) => !SEPARATOR.test(p) && !held[i]).join(" ");
  const sourceContent = content(source);
  const P = (form: string) => plausibilityOf(content(form));
  // Refinement §15.2: the native name as the pack would have to spell it; used only when needed.
  const fit = (form: string) =>
    splitForm(form).map((p, i) => (SEPARATOR.test(p) || held[i] ? p : soundFit(p, inv.letters))).join("");
  const fittedContent = content(fit(source));
  let respelt = false;
  const rCache = new Map<string, number>();
  const R = (form: string) => {
    let r = rCache.get(form);
    if (r === undefined) {
      r = recognisability(sourceContent, content(form), false);
      if (respelt) r = Math.max(r, recognisability(fittedContent, content(form), false));
      rCache.set(form, r);
    }
    return r;
  };
  // Refinement §4 and §6: clusters the takeover language never uses, and names grown too long.
  const faultFit = target.faultFit ?? (() => 1);
  const long = lengthAt(inv, 0.9);
  const sourceLengths = formWords(sourceContent).map((w) => Array.from(w).length);
  const lengthFit = (form: string) => {
    const words = formWords(content(form));
    let fit = 0;
    words.forEach((word, i) => {
      const from = sourceLengths[i] ?? 0;
      const length = Array.from(word).length;
      const over = Math.max(0, length - from - TAKEOVER.freeGrowth) + (long === undefined ? 0 : Math.max(0, length - Math.max(long, from)));
      fit += Math.max(TAKEOVER.lengthFloor, 1 - TAKEOVER.lengthPenalty * over);
    });
    return fit / Math.max(1, words.length);
  };
  const enough = (p: number) => Math.min(1, p / AGEING.plausibleEnough);
  const score = (form: string, w: number) =>
    w * enough(P(form)) * faultFit(content(form)) * lengthFit(form) + (1 - w) * R(form);

  // Refinement §7: the search never leaves the floors the adopted form must meet.
  const floorCache = new Map<string, boolean>();
  const withinFloors = (form: string) => {
    let ok = floorCache.get(form);
    if (ok === undefined) {
      ok = R(form) >= TAKEOVER.minRecognisability && (wordsRecognisable(sourceContent, content(form), TAKEOVER.minRecognisability, false) ||
          (respelt && wordsRecognisable(fittedContent, content(form), TAKEOVER.minRecognisability, false)));
      floorCache.set(form, ok);
    }
    return ok;
  };
  const zeros = () => nativeParts.map(() => 0);
  const search = () => beamSearch<TakeoverState>(
    source,
    { added: zeros(), inserted: zeros(), endings: zeros(), moves: [] },
    {
      eras: TAKEOVER.eras,
      stepsPerEra: TAKEOVER.stepsPerEra,
      runs: TAKEOVER.runs,
      beamWidth: TAKEOVER.beamWidth,
      temperature: TAKEOVER.temperature,
      weight: () => TAKEOVER.pWeight,
      stepLimit: undefined,
      // §4.1: alphabet fit once, before the first move step; passthrough words untouched.
      startForm: (form) =>
        respelt ? fit(form) : alphabetFitWords(form, held, inv.letters),
      expand: (form, state) =>
        formVariantsDetailed(form, inv, TAKEOVER_MOVES, held, (part, move) =>
          move === "M10"
            ? state.added[part] < TAKEOVER.maxEndingAdditions &&
              state.endings[part] < TAKEOVER.maxEndingChanges &&
              (long === undefined || Array.from(nativeParts[part]).length < long)
            : move === "M9"
              ? state.endings[part] < TAKEOVER.maxEndingChanges
              : move === "M11"
                ? state.inserted[part] < TAKEOVER.maxVowelInsertions
                : true,
          target.wordVariants,
        )
          .filter((v) => withinFloors(v.form))
          .map((v) => {
            const bump = (counts: number[]) => counts.map((n, i) => (i === v.part ? n + 1 : n));
            const added = v.move === "M10" ? bump(state.added) : state.added;
            const inserted = v.move === "M11" ? bump(state.inserted) : state.inserted;
            const endings = v.move === "M9" || v.move === "M10" ? bump(state.endings) : state.endings;
            return { form: v.form, state: { added, inserted, endings, moves: [...state.moves, v.move] } };
          }),
      score,
    },
    input.rng,
  );

  // §4.4 filtering, then the single highest-scoring candidate.
  let best: SearchItem<TakeoverState> | null = null;
  let bestScore = -Infinity;
  const pool: SearchItem<TakeoverState>[] = [];
  const choose = (minPlausibility: number) => {
    for (const item of pool) {
      if (item.form === source) continue;
      if (!withinFloors(item.form)) continue;
      if (formWords(content(item.form)).some((w, i) => Array.from(w).length > (sourceLengths[i] ?? 0) + TAKEOVER.maxGrowth)) continue;
      if (P(item.form) < minPlausibility) continue;
      if (Array.from(content(item.form)).some((ch) => !SEPARATOR.test(ch) && !inv.letters.has(ch))) continue;
      const s = score(item.form, TAKEOVER.pWeight);
      if (s > bestScore || (s === bestScore && best && item.form.localeCompare(best.form) < 0)) {
        best = item;
        bestScore = s;
      }
    }
    return best;
  };
  pool.push(...search());
  let chosen = choose(TAKEOVER.minPlausibility);
  // Refinement §15.2: letters the pack lacks can leave nothing; try again from the respelt name.
  if (!chosen && fittedContent !== sourceContent) {
    respelt = true;
    rCache.clear();
    floorCache.clear();
    pool.push(...search());
    chosen = choose(TAKEOVER.minPlausibility);
  }
  if (!chosen && input.nearest) chosen = choose(0);
  if (!chosen) return null;

  // Ageing §7.3 casing; passthrough words keep their generated casing.
  const adopted = splitForm(chosen.form)
    .map((p, i) => (SEPARATOR.test(p) ? p : held[i] ? nativeParts[i] : titleCase(p)))
    .join("");
  return {
    native,
    adopted,
    score: bestScore,
    plausibility: P(chosen.form),
    recognisability: R(chosen.form),
    moves: chosen.state.moves,
  };
}
