// Ageing and takeover, the amendment of 22 December 2026 (docs/ageing-refinement-brief.md §15):
// punctuation, short words, letters the target lacks, notices and short takeover batches.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MarkovModel, mulberry32 } from "../src/markov";
import { adoptName, ageName, buildInventory, fewNotice, NEAREST_NOTICE, NEAREST_NOTICE_DEEPEST, prepareTakeoverTarget, soundFit, validateSource } from "../src/ageing/engine";
import { takeOver } from "../src/takeover/batch";

const pack = (file: string) =>
  readFileSync(`packages/core/tests/fixtures/packs/${file}.txt`, "utf8").split("\n").map((l) => l.trim()).filter((l) => l);
const ENGLISH = pack("english-towns");
const JAPANESE = pack("japanese-places");
const buildScorer = (names: string[]) => {
  const model = MarkovModel.build(names);
  return (word: string) => model.scoreWord(word);
};
const age = (source: string, targetNames: string[], depth: number, seed = 1) =>
  ageName({ source, targetNames, buildScorer, depth, count: 5, rng: mulberry32(seed) });
const english = prepareTakeoverTarget(ENGLISH, buildScorer);
const adopt = (native: string, seed = 1) => adoptName({ native, target: english, rng: mulberry32(seed) })?.adopted;

test("curly apostrophes and full stops are accepted and kept (§15.1)", () => {
  for (const name of ["King’s Lynn", "King's Lynn", "L’Aquila", "St. Ives", "Y Fenni", "Košice".normalize("NFD")]) assert.equal(validateSource(name), null, name);
  for (const { name } of age("King’s Lynn", ENGLISH, 3).candidates) assert.match(name, /^\p{L}+’s \p{L}+$/u);
  for (const { name, trail } of age("St. Ives", ENGLISH, 3).candidates) for (const form of [name, ...trail]) assert.match(form, /^St\. \p{L}+$/u);
  assert.match(adopt("L’Aquila") ?? "", /^L’\p{L}+$/u);
  assert.match(adopt("Ste. Marie") ?? "", /^Ste\. \p{L}+$/u);
});

test("a straight and a curly apostrophe give the same names (§15.1)", () => {
  const plain = (r: ReturnType<typeof age>) => r.candidates.map((c) => c.name.replace(/’/g, "'"));
  assert.deepEqual(plain(age("King’s Lynn", ENGLISH, 3)), plain(age("King's Lynn", ENGLISH, 3)));
});

test("ageing holds short words, but wants one longer word (§15.1)", () => {
  const { candidates } = age("Y Fenni", ENGLISH, 3);
  assert.ok(candidates.length > 0);
  for (const { trail } of candidates) for (const form of trail) assert.match(form, /^Y /);
  for (const name of ["Ox", "St.", "Y Fo", "'"]) assert.ok(validateSource(name), name);
});

test("soundFit leaves no letter the target lacks, and nothing else changed (§15.2)", () => {
  const { letters } = buildInventory(JAPANESE);
  for (const word of ["londinium", "llantrisant", "caer", "kraków", "xanten", "vilvoorde", "łódź"]) {
    for (const ch of soundFit(word, letters)) assert.ok(letters.has(ch), `${word}: ${ch}`);
  }
  assert.equal(soundFit("londinium", letters), "rondinium");
  assert.equal(soundFit("nagahama", letters), "nagahama");
});

test("ageing into a very different pack finds names at every depth (§15.2)", () => {
  const { letters } = buildInventory(JAPANESE);
  for (const source of ["Londinium", "Llantrisant", "Caer Luel"]) {
    for (const depth of [1, 3, 5]) {
      const { candidates } = age(source, JAPANESE, depth);
      assert.ok(candidates.length > 0, `${source}, depth ${depth}`);
      for (const { name } of candidates) for (const ch of name.toLowerCase().replace(/ /g, "")) assert.ok(letters.has(ch), name);
    }
  }
});

test("notices never ask for a lower depth, nor a deeper one than there is (§15.3)", () => {
  assert.equal(fewNotice(3, 3, 1), undefined);
  assert.equal(fewNotice(0, 3, 1), "This name doesn't fit the target pack. Try a deeper age or a different target pack.");
  assert.equal(fewNotice(1, 3, 5), "Only 1 name found. Try a different target pack.");
  assert.match(NEAREST_NOTICE, /deeper/);
  assert.doesNotMatch(NEAREST_NOTICE_DEEPEST, /deeper/);
  // Asking for one name and getting it is no shortfall.
  const one = ageName({ source: "Londinium", targetNames: ENGLISH, buildScorer, depth: 3, count: 1, rng: mulberry32(1) });
  assert.equal(one.candidates.length, 1);
  assert.equal(one.notice, undefined);
});

test("a short takeover batch fills from the names that failed, last and with a notice (§15.4)", () => {
  const adoption = (native: string) => ({ native, adopted: `${native}um`, score: 1, plausibility: 1, recognisability: 1, moves: [] });
  let draws = 0;
  const run = (nearest: boolean) => {
    draws = 0;
    return takeOver({
      drawNative: () => (draws++ % 6 === 0 ? `Good${draws}` : `Fail${draws}`),
      adopt: (native) => (native.startsWith("Fail") ? null : adoption(native)),
      adoptNearest: nearest ? adoption : undefined,
      batchSize: 4,
      seed: 1,
    });
  };
  const filled = run(true);
  assert.deepEqual(filled.rows.map((r) => r.native), ["Good1", "Good7", "Fail2", "Fail3"]);
  assert.equal(filled.notice, "The last 2 names don't sound much like the takeover pack: the two packs are very different.");
  assert.equal(run(false).rows.length, 2);
});
