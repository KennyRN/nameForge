// Place fixed parts brief §8: openings and endings found in any culture's list and kept letter for letter.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mulberry32, type PlaceBuildOptions, PlaceNameModel } from "../src/markov";

const PACKS = ["english-towns", "latin-towns", "native-places", "welsh-places", "gaelic-places", "japanese-places"] as const;
type Pack = (typeof PACKS)[number];
const LISTS = Object.fromEntries(
  PACKS.map((p) => [p, readFileSync(`tests/fixtures/packs/${p}.txt`, "utf8").split("\n").filter(Boolean)]),
) as Record<Pack, string[]>;
const SEEDS = [1, 2, 99];

const build = (pack: Pack, options?: PlaceBuildOptions) => PlaceNameModel.build(LISTS[pack], options);
const openingsOf = (m: PlaceNameModel) => new Map(m.openings.filter((o) => o.prefix).map((o) => [o.prefix, o.count]));
const endingsOf = (m: PlaceNameModel) => new Map(m.endings.filter((e) => e.suffix).map((e) => [e.suffix, e.count]));

interface Expected {
  openings?: string[];
  noOpenings?: boolean;
  notOpenings?: string[];
  endings?: string[];
  notEndings?: string[];
  counts?: Record<string, number>;
}

const EXPECTED: Record<Pack, Expected> = {
  "english-towns": {
    noOpenings: true,
    endings: ["ford", "by", "cester", "bury", "borough", "ton", "wich", "ham", "bridge", "field"],
    notEndings: ["dford", "ester", "ter", "er", "on"],
    counts: { ford: 5, by: 4 },
  },
  "latin-towns": { endings: ["ium", "nium", "dunum", "aria", "acum"], notEndings: ["ham", "ton", "by", "ey", "sea", "tree", "try", "ing", "don", "den"] },
  "native-places": { noOpenings: true, endings: ["anee", "naki", "eta", "paug"] },
  "welsh-places": {
    openings: ["llan", "aber", "pen", "tre", "caer", "pont", "cwm", "rhos", "nant", "porth"],
    notOpenings: ["pontyp"],
    notEndings: ["pool", "by", "ham"],
    counts: { llan: 10, aber: 9, pont: 4 },
  },
  "gaelic-places": { openings: ["inver", "kil", "dun", "glen", "aber", "strath", "loch", "ard"], notOpenings: ["ki"], notEndings: ["tree"] },
  "japanese-places": { noOpenings: true, endings: ["shima", "yama", "oka", "moto", "matsu", "hama"], notEndings: ["ahama", "uoka", "gasaki"] },
};

test("discovery: each culture's own openings and endings are found with no keys set", () => {
  for (const pack of PACKS) {
    const want = EXPECTED[pack];
    const model = build(pack);
    const openings = openingsOf(model);
    const endings = endingsOf(model);
    if (want.noOpenings) assert.deepEqual([...openings.keys()], [], pack);
    for (const o of want.openings ?? []) assert.ok(openings.has(o), `${pack}: opening ${o}`);
    for (const o of want.notOpenings ?? []) assert.ok(!openings.has(o), `${pack}: no opening ${o}`);
    for (const e of want.endings ?? []) assert.ok(endings.has(e), `${pack}: ending ${e}`);
    for (const e of want.notEndings ?? []) assert.ok(!endings.has(e), `${pack}: no ending ${e}`);
    for (const [part, n] of Object.entries(want.counts ?? {})) assert.equal(openings.get(part) ?? endings.get(part), n, `${pack}: ${part}`);
  }
});

const batches = PACKS.flatMap((pack) => {
  const model = build(pack);
  return SEEDS.map((seed) => ({ pack, seed, model, result: model.generateWithParts({ count: 25, seed, affixes: false }) }));
});

test("fixed parts are kept letter for letter, and every batch is full", () => {
  for (const { pack, seed, model, result } of batches) {
    const openings = openingsOf(model);
    const endings = endingsOf(model);
    assert.equal(result.names.length, 25, `${pack} ${seed}`);
    assert.equal(result.parts.length, 25, `${pack} ${seed}`);
    result.names.forEach((name, i) => {
      const { opening, core, ending } = result.parts[i];
      assert.equal(name.toLowerCase(), opening + core + ending, `${pack} ${seed}`);
      assert.ok(opening === "" || openings.has(opening), `${name}: ${opening}`);
      assert.ok(ending === "" || endings.has(ending), `${name}: ${ending}`);
    });
    assert.deepEqual(model.generateDetailed({ count: 25, seed, affixes: false }), { names: result.names, seed: result.seed });
  }
});

test("names start as a source name starts, copy none and never run a letter three times", () => {
  for (const { pack, result } of batches) {
    const sources = LISTS[pack].map((n) => n.toLowerCase());
    // A multi-word name's core may be any of its words (Pons Aelius).
    const starts = new Set(sources.flatMap((n) => n.split(/[\s-]+/)).map((w) => w.slice(0, 2)));
    for (const name of result.names.map((n) => n.toLowerCase())) {
      assert.ok(starts.has(name.slice(0, 2)), `${pack}: ${name}`);
      assert.ok(!sources.includes(name), `${pack}: ${name}`);
      assert.ok(!/(.)\1\1/u.test(name), `${pack}: ${name}`);
    }
  }
});

test("doubled letters survive the join", () => {
  const names = ["Sutton", "Hutton", "Dutton", "Litton", "Britton", "Walton", "Milton", "Dalton", "Hilton", "Compton", "Hampton", "Brampton", "Skipton"];
  const model = PlaceNameModel.build(names);
  const all = [1, 2, 3, 4, 5].flatMap((seed) => model.generate({ count: 25, seed }));
  assert.ok(all.some((n) => n.includes("tton")), all.join(", "));
});

test("off: no fixed parts, and still a full batch", () => {
  const model = build("welsh-places", { fixedParts: "off", openings: ["llan"], endings: ["ford"] });
  assert.equal(openingsOf(model).size, 0);
  assert.equal(endingsOf(model).size, 0);
  assert.equal(model.generate({ count: 25, seed: 1 }).length, 25);
});

test("same seed, same pack, same options: same names", () => {
  for (const pack of PACKS) {
    const options: PlaceBuildOptions = { endings: ["ford"], ignore: ["llan"] };
    assert.deepEqual(
      build(pack, options).generateWithParts({ count: 25, seed: 7 }),
      build(pack, options).generateWithParts({ count: 25, seed: 7 }),
    );
  }
});

test("a stem is the drawn name without its ending, at least two letters long", () => {
  for (const pack of PACKS) {
    const model = build(pack);
    const endings = endingsOf(model);
    let withEnding = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const stem = model.sampleStem(mulberry32(seed));
      const parts = model.sampleStemParts(mulberry32(seed));
      assert.ok(stem && parts, `${pack} ${seed}`);
      assert.equal(stem.toLowerCase(), parts.opening + parts.core);
      assert.ok(stem.length >= 2, stem);
      if (parts.ending === "") continue;
      withEnding++;
      assert.ok(endings.has(parts.ending), parts.ending);
      assert.ok(!stem.toLowerCase().endsWith(parts.ending), `${stem} + ${parts.ending}`);
    }
    assert.ok(withEnding > 0, pack);
  }
});
