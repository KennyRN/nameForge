// Ageing and takeover refinement (docs/ageing-refinement-brief.md): the engine's sound distance,
// cluster checks, first-sound rule, held-out scoring, one-way trails, wear, word floors and the
// takeover limits. Engine only: no Obsidian imports.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MarkovModel, mulberry32 } from "../src/markov";
import {
  AGEING,
  AGEING_MOVES,
  NEAREST_NOTICE,
  TAKEOVER,
  TAKEOVER_MOVES,
  adoptName,
  ageName,
  buildInventory,
  clusterFaults,
  prepareTakeoverTarget,
  recognisability,
  wordFloor,
  wordVariants,
  wordsRecognisable,
} from "../src/ageing/engine";

const pack = (file: string) =>
  readFileSync(`packages/core/tests/fixtures/packs/${file}.txt`, "utf8").split("\n").map((l) => l.trim()).filter((l) => l);
const ENGLISH = pack("english-towns");
const LATIN = pack("latin-towns");
const NATIVE = pack("native-places");

const buildScorer = (names: string[]) => {
  const model = MarkovModel.build(names);
  return (word: string) => model.scoreWord(word);
};
const age = (source: string, targetNames: string[], depth: number, seed = 2026) =>
  ageName({ source, targetNames, buildScorer, depth, count: 5, rng: mulberry32(seed) });

const lower = (s: string) => s.toLowerCase();
const words = (form: string) => form.split(/[ \-']/).filter((w) => w.length > 0);
const letters = (form: string) => Array.from(form.replace(/[ \-']/g, "")).length;

/** Sources whose every word starts in a way the English fixture pack starts a word. */
const AGE_CASES: [string, number][] = [
  ["Londinium", 1], ["Londinium", 3], ["Londinium", 5], ["Camulodunum", 3], ["Camulodunum", 5],
  ["Durovernum", 3], ["Durovernum", 5], ["Breukelen", 3], ["Grantabrycge", 5], ["Burh-Stede", 3],
  ["Lindum Colonia", 3], ["Lindum Colonia", 5], ["Novum Castrum", 5],
];

// ── §2 Distance ──────────────────────────────────────────────────────────────

test("distance: related sounds are nearer than unrelated ones, and digraphs are one sound", () => {
  // d and t are partners; d and m are not.
  assert.ok(recognisability("lunden", "lunten") > recognisability("lunden", "lunmen"));
  // l does not pass into t, n or s: the old consonant classes allowed it.
  assert.equal(recognisability("malon", "maton"), recognisability("malon", "mamon"));
  // th → t is one close step, not a letter lost.
  assert.ok(recognisability("northwic", "nortwic") > recognisability("norkhwic", "norkwic") - 1e-9);
  assert.ok(recognisability("northwic", "nortwic") > 1 - 0.5 / 8);
  // Neighbouring vowels are nearer than distant ones.
  assert.ok(recognisability("lunden", "londen") > recognisability("lunden", "linden"));
});

test("distance: a word's first sound counts double", () => {
  assert.ok(recognisability("darton", "tarton") < recognisability("tardon", "tarton"));
  const first = 1 - recognisability("darton", "tarton");
  const later = 1 - recognisability("tardon", "tarton");
  assert.ok(Math.abs(first - AGEING.cost.initialWeight * later) < 1e-9);
});

test("distance: letters worn off the end are cheap in ageing, full price in takeover", () => {
  const worn = recognisability("londinium", "londin");
  const adopted = recognisability("londinium", "londin", false);
  assert.ok(worn > adopted);
  // A letter and its alphabet-fit spelling are one sound.
  assert.ok(recognisability("þorsmork", "thorsmork") > 0.95);
});

// ── §3 Moves ─────────────────────────────────────────────────────────────────

test("first sound: kept wherever the target starts words that way", () => {
  const inv = buildInventory(ENGLISH);
  for (const word of ["londinium", "camulodunum", "breukelen", "durovernum", "oxenaford"]) {
    assert.deepEqual(clusterFaults(word.slice(0, 1), inv).filter((f) => f.startsWith("^")), [], word);
    for (const moves of [AGEING_MOVES, TAKEOVER_MOVES]) {
      for (const variant of wordVariants(word, inv, moves).keys()) assert.equal(variant[0], word[0], `${word} → ${variant}`);
    }
  }
  for (const [source, depth] of AGE_CASES) {
    const first = words(lower(source)).map((w) => w[0]);
    for (const c of age(source, ENGLISH, depth).candidates) {
      for (const form of c.trail) assert.deepEqual(words(lower(form)).map((w) => w[0]), first, `${source} → ${form}`);
    }
  }
});

test("first sound: a start the target never uses may move, and only to a close partner", () => {
  const inv = buildInventory(ENGLISH);
  // No English fixture town starts with J or Tl.
  assert.ok(clusterFaults("jorvik", inv).includes("^j"));
  assert.ok(clusterFaults("tlapan", inv).includes("^tl"));
  const firsts = new Set([...wordVariants("jorvik", inv).keys()].map((v) => v[0]));
  assert.ok(firsts.size > 1, "J is free to move");
  for (const f of firsts) assert.ok(["j", "y", "g", "c"].includes(f), f);
  // Tl- may lose a sound (takeover and ageing alike).
  const tl = [...wordVariants("tlapan", inv, TAKEOVER_MOVES).keys()];
  assert.ok(tl.includes("tapan") || tl.includes("lapan"));
});

test("moves: no letter three times running and no new stutter", () => {
  for (const inv of [buildInventory(ENGLISH), buildInventory(LATIN), buildInventory(NATIVE)]) {
    for (const word of ["londinium", "tilla", "mannahatta", "london", "tototepec", "camulodunum"]) {
      for (const moves of [AGEING_MOVES, TAKEOVER_MOVES]) {
        for (const variant of wordVariants(word, inv, moves).keys()) {
          assert.ok(!/(.)\1\1/u.test(variant), `${word} → ${variant}`);
          const stutter = /(.{2,})\1/u.exec(variant)?.[0];
          assert.ok(!stutter || word.includes(stutter), `${word} → ${variant}`);
        }
      }
    }
  }
});

test("endings: an ending that is nearly always the tail of a longer one is left to it", () => {
  const names = [
    "Oxford", "Bedford", "Hereford", "Stafford", "Guildford", "Bradford", "Watford", "Romford", "Ilford", "Dartford",
    "Luton", "Preston", "Bolton", "Taunton", "Boston", "London", "Swindon", "Maldon", "Croydon", "Huntingdon",
    "Durham", "Evesham", "Oakham", "Chatham", "Witham", "Fakenham", "Dereham", "Swaffham", "Horsham", "Farnham",
  ];
  const { endings } = buildInventory(names);
  assert.ok(endings.includes("ford"));
  assert.ok(!endings.includes("ord") && !endings.includes("rd"));
  assert.ok(endings.includes("ham"));
  assert.ok(!endings.includes("am"));
  // "on" ends as many names without a t before it as with one, so both stay.
  assert.ok(endings.includes("on") && endings.includes("ton"));
});

// ── §4 Clusters ──────────────────────────────────────────────────────────────

test("clusters: faults name what the target never uses; unseen is not avoided", () => {
  const inv = buildInventory(ENGLISH);
  assert.deepEqual(clusterFaults("london", inv), []);
  assert.deepEqual(clusterFaults("lincoln", inv), []);
  assert.ok(clusterFaults("ntefram", inv).includes("^nt"));
  assert.ok(clusterFaults("medntilla", inv).includes("dnt"));
  assert.ok(clusterFaults("jorvik", inv).includes("!j"));
  // A single consonant passes at a start if any start has it there, even only in a cluster.
  const small = buildInventory(["Florentia", "Roma", "Capua", "Ostia", "Verona"]);
  assert.ok(!clusterFaults("fama", small).some((f) => f === "^f"));
  // Five names are too few to call any letter pair avoided.
  assert.deepEqual(clusterFaults("ramo", small).filter((f) => f.startsWith("…")), []);
});

test("clusters: a move never makes a new fault unless it mends more than it makes", () => {
  for (const inv of [buildInventory(ENGLISH), buildInventory(LATIN), buildInventory(NATIVE)]) {
    for (const word of ["londinium", "tlapan", "stockholm", "ystradgynlais", "jorvik", "kessapaug", "breukelen"]) {
      const before = clusterFaults(word, inv);
      for (const moves of [AGEING_MOVES, TAKEOVER_MOVES]) {
        for (const variant of wordVariants(word, inv, moves).keys()) {
          const after = clusterFaults(variant, inv);
          const fresh = after.filter((f) => !before.includes(f));
          assert.ok(fresh.length === 0 || after.length < before.length, `${word} → ${variant}: ${fresh.join(" ")}`);
        }
      }
    }
  }
});

// ── §5 Held-out scoring ──────────────────────────────────────────────────────

test("plausibility: the pack's own names score as new names do, not at the top", () => {
  for (const names of [ENGLISH, LATIN, NATIVE]) {
    const { plausibility } = prepareTakeoverTarget(names, buildScorer);
    const scores = names.map((n) => plausibility(lower(n)));
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    assert.ok(mean > 0.35 && mean < 0.65, `mean ${mean}`);
    assert.ok(scores.filter((p) => p > 0.9).length < names.length / 4);
  }
});

// ── §6–§8 Ageing: wear, word floors, one-way trails ──────────────────────────

test("trails: each era moves away from the source and never returns to an earlier form", () => {
  for (const [source, depth] of AGE_CASES) {
    for (const c of age(source, ENGLISH, depth).candidates) {
      const trail = c.trail.map(lower);
      assert.equal(new Set(trail).size, trail.length, c.trail.join(" → "));
      const r = trail.map((f) => recognisability(lower(source), f));
      for (let i = 1; i < r.length; i++) assert.ok(r[i] <= r[i - 1] + 1e-9, c.trail.join(" → "));
    }
  }
});

test("depth: deeper ageing is further from the source and no longer than it", () => {
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const sources = ["Londinium", "Camulodunum", "Durovernum", "Verulamium", "Grantabrycge", "Snotingaham"];
  const stats = [1, 3, 5].map((depth) => {
    const r: number[] = [];
    const length: number[] = [];
    for (const source of sources) {
      for (const seed of [1, 2]) {
        for (const c of age(source, ENGLISH, depth, seed).candidates) {
          r.push(c.recognisability);
          length.push(letters(c.name) / letters(source));
        }
      }
    }
    return { r: mean(r), length: mean(length) };
  });
  assert.ok(stats[0].r > stats[1].r + 0.05 && stats[1].r > stats[2].r + 0.05, JSON.stringify(stats));
  assert.ok(stats[2].length < stats[0].length && stats[2].length < 1, JSON.stringify(stats));
});

test("word floors: every word of a final form stays recognisable; short words are held closer", () => {
  assert.ok(Math.abs(wordFloor(0.45, 7) - 0.45) < 1e-9);
  assert.ok(Math.abs(wordFloor(0.45, 12) - 0.45) < 1e-9);
  assert.ok(Math.abs(wordFloor(0.45, 4) - (1 - 0.55 * (4 / 7))) < 1e-9);
  assert.ok(!wordsRecognisable("aquae sulis", "ungay luton", AGEING.depthFloor[3]));
  for (const [source, depth] of [["Aquae Sulis", 3], ["Aquae Sulis", 5], ["Caer Luel", 5], ["Old Stede", 5], ["Lindum Colonia", 5]] as const) {
    const { candidates } = age(source, ENGLISH, depth);
    assert.ok(candidates.length > 0, source);
    const floor = AGEING.depthFloor[depth];
    const from = words(lower(source));
    for (const c of candidates) {
      words(lower(c.name)).forEach((w, i) => {
        assert.ok(recognisability(from[i], w) >= wordFloor(floor, Array.from(from[i]).length) - 1e-9, `${source} → ${c.name}`);
      });
    }
  }
});

test("nearest forms: a light ageing into a very different pack still answers, with the notice", () => {
  const result = age("Stockholm", LATIN, 1);
  assert.ok(result.candidates.length > 0);
  assert.equal(result.notice, NEAREST_NOTICE);
  for (const c of result.candidates) assert.ok(c.plausibility < AGEING.minPlausibility);
  // Where forms are plausible enough, none below the minimum is shown and the notice is not this one.
  const usual = age("Londinium", ENGLISH, 3);
  assert.notEqual(usual.notice, NEAREST_NOTICE);
  for (const c of usual.candidates) assert.ok(c.plausibility >= AGEING.minPlausibility);
});

// ── §9 Takeover limits ───────────────────────────────────────────────────────

test("takeover: first sounds kept, growth capped, one change of ending per word", () => {
  const target = prepareTakeoverTarget(ENGLISH, buildScorer);
  const inv = buildInventory(ENGLISH);
  let adopted = 0;
  [...NATIVE, ...LATIN].forEach((native, i) => {
    const a = adoptName({ native, target, rng: mulberry32(100 + i) });
    if (!a) return;
    adopted++;
    const from = words(lower(native));
    words(lower(a.adopted)).forEach((w, k) => {
      assert.ok(Array.from(w).length <= Array.from(from[k]).length + TAKEOVER.maxGrowth, `${native} → ${a.adopted}`);
      const firstFault = clusterFaults(from[k], inv).some(
        (f) => f.startsWith("^") || f === `!${from[k][0]}` || (f.startsWith("~") && from[k].startsWith(f.slice(1))),
      );
      if (!firstFault) assert.equal(w[0], from[k][0], `${native} → ${a.adopted}`);
    });
    assert.ok(wordsRecognisable(lower(native), lower(a.adopted), TAKEOVER.minRecognisability, false), `${native} → ${a.adopted}`);
    if (from.length === 1) {
      assert.ok(a.moves.filter((m) => m === "M9" || m === "M10").length <= TAKEOVER.maxEndingChanges, `${native}: ${a.moves.join()}`);
    }
  });
  assert.ok(adopted >= 60, `adopted ${adopted} of 80`);
});
