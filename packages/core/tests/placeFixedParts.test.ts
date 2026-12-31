// Place fixed parts brief §8: openings and endings found in any culture's list and kept letter for letter.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mulberry32, type PlaceBuildOptions, PlaceNameModel } from "../src/markov";

const PACKS = ["english-towns", "latin-towns", "native-places", "welsh-places", "gaelic-places", "japanese-places"] as const;
type Pack = (typeof PACKS)[number];
const LISTS = Object.fromEntries(
  PACKS.map((p) => [p, readFileSync(`packages/core/tests/fixtures/packs/${p}.txt`, "utf8").split("\n").filter(Boolean)]),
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

// ── The pack note's keys (§5) ───────────────────────────────────────────────
import { applyTemplate, createCompoundNamesFileContent, createNamesFileContent, parseNamesFileContent } from "../src/nameParser";
import { generateCompoundNamesDetailed } from "../src/markov";
import { generateLabelledNames } from "../src/packs/labelled";
import { placePackDraw } from "../src/packs/placeDraw";
import { placeBuildOptions, placePartKeys } from "../src/packs/placeParts";

const note = (extra: string, body: string) => `---\ntype: namePack\npackType: placePack\n${extra}packName: P\nsetting: \n---\n\n${body}`;
const COMPOUND_KEYS = "placeGenerator: compound\ncompoundParts: 2\ncompoundGenerator: combined\ncompoundJoining: spaced\ncompoundPartGenerators: breakdown, list\n";
const ALL_KEYS = { placeFixedParts: "listed", placeOpenings: ["llan", "aber"], placeEndings: ["by", "ham", "ingham"], placeIgnore: ["ton"] };

test("keys: one-line and YAML-list forms, with hyphens, capitals, brackets and quotes", () => {
  const forms = [
    "placeFixedParts: listed\nplaceOpenings: Llan-, Aber-\nplaceEndings: -by, -HAM, ingham\nplaceIgnore: ton\n",
    'placeFixedParts: "Listed"\nplaceOpenings: ["llan", \'aber\']\nplaceEndings: [by, ham , ingham]\nplaceIgnore: "-ton"\n',
    "placeFixedParts: listed\nplaceOpenings:\n  - Llan-\n  - Aber-\nplaceEndings:\n- -by\n- \"ham\"\n- ingham\nplaceIgnore:\n  - ton\n",
  ];
  for (const form of forms) {
    for (const text of [form, form.replace(/\n/g, "\r\n")]) assert.deepEqual(placePartKeys(parseNamesFileContent(note(text, "York"))), ALL_KEYS, text);
    assert.deepEqual(placePartKeys(parseNamesFileContent(note(COMPOUND_KEYS + form, "# Part 1\nAsh\n\n# Part 2\nford"))), ALL_KEYS, form);
  }
  assert.deepEqual(placePartKeys(parseNamesFileContent(note("placeFixedParts: wibble\nplaceOpenings:\nplaceEndings: []\nplaceIgnore: abcdefghijklm\n", "York"))), {});
  assert.deepEqual(placePartKeys(parseNamesFileContent(note(forms[0], "York").replace("placePack", "listPack"))), {});
});

test("keys: kept by both writers; a pack without them is written without them", () => {
  const p = parseNamesFileContent(note("placeFixedParts: listed\nplaceOpenings: llan, aber\nplaceEndings: by, ham, ingham\nplaceIgnore: ton\n", "York"));
  const single = createNamesFileContent("P", p.names, "placePack", { placeParts: p });
  assert.deepEqual(placePartKeys(parseNamesFileContent(single)), ALL_KEYS);
  const compound = createCompoundNamesFileContent("P", [["Ash"], ["ford"]], "combined", "joined", undefined, { place: true, placeParts: p });
  assert.deepEqual(placePartKeys(parseNamesFileContent(compound)), ALL_KEYS);
  const none = placePartKeys(parseNamesFileContent(note("", "York")));
  for (const text of [
    createNamesFileContent("P", ["York"], "placePack", { placeParts: none }),
    createNamesFileContent("P", ["York"], "listPack", { placeParts: p }),
    createCompoundNamesFileContent("P", [["Ash"], ["ford"]], "list", "joined", undefined, { place: true, placeParts: none }),
    createCompoundNamesFileContent("P", [["Ash"], ["ford"]], "list", "joined", undefined, { placeParts: p }),
  ]) {
    assert.doesNotMatch(text, /placeFixedParts|placeOpenings|placeEndings|placeIgnore/);
  }
});

test("keys: a derived pack uses its own and falls back to its template's", () => {
  const template = parseNamesFileContent(note("template: true\nplaceFixedParts: listed\nplaceEndings: by\nplaceIgnore: ton\n", "York"));
  const derived = parseNamesFileContent(note('template-of: "[[T]]"\nplaceEndings: ham\n', ""));
  const { parsed, error } = applyTemplate(derived, template);
  assert.equal(error, undefined);
  assert.deepEqual(placePartKeys(parsed), { placeFixedParts: "listed", placeEndings: ["ham"], placeIgnore: ["ton"] });
});

test("listed: only the note's parts are fixed", () => {
  const p = parseNamesFileContent(note("placeFixedParts: listed\nplaceEndings: saki, zaki, kawa, gawa\n", LISTS["japanese-places"].join("\n")));
  const model = PlaceNameModel.build(p.names, placeBuildOptions(p));
  assert.deepEqual([...endingsOf(model).keys()].sort(), ["gawa", "kawa", "saki", "zaki"]);
  assert.equal(openingsOf(model).size, 0);
});

test("placeIgnore: a part it names is never fixed; a listed part no name carries is ignored", () => {
  const p = parseNamesFileContent(note("placeIgnore: Llan-\nplaceEndings: zzz\n", LISTS["welsh-places"].join("\n")));
  const model = PlaceNameModel.build(p.names, placeBuildOptions(p));
  assert.ok(!openingsOf(model).has("llan"));
  assert.ok(openingsOf(model).has("aber"));
  assert.ok(!endingsOf(model).has("zzz"));
});

test("the keys reach recipe draws, compound parts and labelled lists", () => {
  const names = LISTS["welsh-places"];
  const keys = "placeFixedParts: off\n";
  const off = PlaceNameModel.build(names, { fixedParts: "off" });
  const p = parseNamesFileContent(note(keys, names.join("\n")));
  assert.equal(placePackDraw(p, {})({}, "stem", mulberry32(3)), off.sampleStem(mulberry32(3)));

  const placeOptions = placeBuildOptions(p);
  const subSeed = Math.floor(mulberry32(11)() * 0xffffffff) >>> 0;
  const labelled = generateLabelledNames([{ tag: "w", names }], { generator: "place", placeOptions, count: 10, seed: 11 });
  assert.deepEqual(labelled.names.map((n) => n.name), off.generate({ count: 10, seed: subSeed }));

  const pool = off.generate({ count: 30, seed: subSeed });
  const compound = generateCompoundNamesDetailed([names, ["Bridge"]], {
    count: 10, generator: "combined", partGenerators: ["breakdown", "list"], joining: "spaced", breakdownModel: "place", placeOptions, seed: 11,
  });
  assert.equal(compound.names.length, 10);
  for (const n of compound.names) assert.ok(pool.includes(n.replace(/ Bridge$/, "")), n);
});
