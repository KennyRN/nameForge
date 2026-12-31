// Shared lens brief §6.1, §7.2 (M3a): the coverage framework's rules, hand-counted cells for two modules,
// and a check that the adapters read the shared pools the documented modules read.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vocabData from "../../../scripts/tables/source/settlement-vocab.json";
import { COVERAGE_MODULES, LENS_MODULES } from "../src/lens";
import { buildCoverage, COVERAGE_ADAPTERS, moduleCoverage } from "../src/coverage";
import { type CoverageAdapter, makeRow, vocabularyRows, VOCAB_POOL_NAMES, eraReading, cultureTags, regionMultipliers } from "../src/coverageRows";
import { poolReaders, POOL_READER_TEXT, READER_PHRASES } from "../src/coverageReaders";
import { renderCoverageMarkdown } from "../src/coverageReport";

const adapterOf = (module: string) => COVERAGE_ADAPTERS.find((a) => a.module === module)!;
const cell = (module: string, culture: string) => {
  const c = moduleCoverage(adapterOf(module)).cultures[culture];
  return `${c.words}/${c.shapes}`;
};

// ── The rules (§6.1) ───────────────────────────────────────────────────────

test("an entry counts once per lens culture it is restricted to; open entries and exclusions count as open", () => {
  assert.deepEqual(cultureTags("routeNames", { c: ["anglo-saxon", "norman-british"] }), ["english"], "two legacy keys, one lens culture, counted once");
  assert.deepEqual(cultureTags("routeNames", { c: ["norse", "roman"] }), ["norse", "roman"]);
  assert.equal(cultureTags("routeNames", {}), undefined, "no tag: open");
  assert.equal(cultureTags("routeNames", { c: ["!indian", "!west-african"] }), undefined, "exclusions: open, not signature");
  assert.deepEqual(cultureTags("routeNames", { c: ["!indian", "roman"] }), ["roman"], "a positive tag beside an exclusion is signature");
  assert.deepEqual(cultureTags("routeNames", { c: ["british"] }), ["english", "celtic", "welsh", "scottish", "irish", "cornish"], "a group expands to its lens cultures (Celtic is a lens culture of its own in the batch 5a modules)");
  assert.equal(cultureTags("routeNames", { culture: "general" }), undefined, "general is the unmarked baseline");
});

test("five or more eras read as open; a land module reads the land band as one", () => {
  assert.deepEqual(eraReading("routeNames", ["AN", "MD"]), ["AN", "MD"]);
  assert.equal(eraReading("routeNames", ["MD", "EM", "ST", "MO", "NF", "IS"]), undefined, "six eras: open");
  assert.equal(eraReading("routeNames", ["AN", "MD", "EM", "ST", "MO"]), undefined, "five eras: open");
  assert.deepEqual(eraReading("routeNames", ["EM"]), ["EM"], "an urban module keeps the three apart");
  // A land module: one band era covers EM, ST and MO, and with AN and MD that is five.
  assert.deepEqual(eraReading("mountainNames", ["ST"]), ["EM", "ST", "MO"]);
  assert.deepEqual(eraReading("mountainNames", ["AN", "ST"]), ["AN", "EM", "ST", "MO"], "AN and the band: four eras, kept");
  assert.equal(eraReading("mountainNames", ["AN", "MD", "ST"]), undefined, "AN, MD and the band: five, so open");
});

test("fixed whole names are words; a table's own culture and `cultureExtra` words are signature", () => {
  const fixed = makeRow({ f: "fixed", culture: "norse" }, { module: "mountainNames", source: "cultureShapes" });
  assert.equal(fixed.type, "word");
  assert.deepEqual(fixed.cultures, ["norse"]);
  assert.equal(makeRow({}, { module: "mountainNames", source: "shapes/x" }).type, "shape");
  // routeGoods' extras for a culture are rows for that culture, counted as words.
  const rows = vocabularyRows("routeNames").filter((r) => r.source === "routeGoods/cultureExtra");
  const extras = (vocabData as unknown as { pools: Record<string, { cultureExtra: Record<string, unknown[]> }> }).pools.routeGoods.cultureExtra;
  assert.equal(rows.length, Object.values(extras).reduce((n, w) => n + w.length, 0));
  assert.ok(rows.every((r) => r.type === "word" && r.cultures && r.cultures.length > 0));
});

test("region tables read as the regions an entry is restricted to or multiplied for", () => {
  assert.deepEqual(regionMultipliers({ COR: 0, SHH: 3, NSI: 0.5, SLO: 1 }), ["SHH", "SLO"], "multiplied (×3) and, where others are barred, the unchanged one");
  assert.deepEqual(regionMultipliers({ COR: 1, SHH: 1 }), undefined, "no change: no region");
});

test("a module's cells: culture targets by tier, excluded and unoffered cultures, the land band", () => {
  const adapter: CoverageAdapter = {
    module: "mountainNames",
    kinds: ["range"],
    roster: ["general", "norse", "anglo-saxon"],
    excluded: [{ cultures: ["polynesian"] }],
    regions: true,
    rows: () => [
      { module: "mountainNames", kind: "range", type: "word", source: "w", cultures: ["norse"], n: 1 },
      { module: "mountainNames", kind: "range", type: "shape", source: "s", cultures: ["norse"], eras: ["EM", "ST", "MO"], tones: ["grim"], regions: ["SHH"], n: 1 },
      { module: "mountainNames", kind: "range", type: "shape", source: "s", n: 1 },
    ],
  };
  const m = moduleCoverage(adapter);
  assert.deepEqual([m.cultures.norse.words, m.cultures.norse.shapes], [1, 1]);
  assert.deepEqual(m.cultures.norse.target, { words: 30, shapes: 10 }, "core tier");
  assert.equal(m.cultures.norse.below, true);
  assert.deepEqual(m.cultures.roman.notOffered, true, "not in the roster");
  assert.equal(m.cultures.polynesian.excluded, true);
  assert.equal(m.cultures.polynesian.below, false);
  assert.equal(m.cultures.french.target?.words, 30, "brief 6a: French is at core depth");
  assert.equal(m.cultures.iberian.target?.words, 12, "the Iberian mix keeps the second-tier target");
  assert.deepEqual([m.eras.EM, m.eras.ST, m.eras.MO, m.eras.AN], [1, 1, 1, 0]);
  assert.equal(m.tones.grim, 1);
  assert.equal(m.regions?.SHH, 1);
  assert.equal(m.kinds.range, 1, "only the culture-free shape is open to general");
});

// ── Hand-counted cells ─────────────────────────────────────────────────────

// Counted by hand from the data. Mountains: a culture's own wild lands shapes (`f: "fixed"` ones are words),
// the `{wildWeather} Monastery` and `Temple` settlement shapes tagged for Chinese and Indian, and the words
// of the shared pools "wild lands" reads that are tagged for the culture (Chinese 3, Indian 3, Norse 0).
// 6c: each of the four cultures has its own thirty mountain words and ten shapes besides its older fixed names and shapes.
// Brief 7a-1: one new folklore mountain word, so that Chinese mountains keep three fantastic words (37 words).
test("mountains: Chinese 3 fixed names and 3 pool words, 2 settlement shapes, and (6c) its own thirty words and ten shapes", () => assert.equal(cell("mountainNames", "chinese"), "42/12"));
test("mountains: Indian 2 fixed names and 3 pool words, 2 settlement shapes, and (6c) its own thirty words and ten shapes", () => assert.equal(cell("mountainNames", "indian"), "40/12"));
test("mountains: Norse reaches the batch target (30 signature words, 10 shapes)", () => {
  const [w, s] = cell("mountainNames", "norse").split("/").map(Number);
  assert.ok(w >= 30 && s >= 10, cell("mountainNames", "norse"));
});

// Inns: a culture's `cultureShapes` list (Norse 4, Japanese 4, Polynesian 2) and the tagged words of the
// pools "inns and taverns" reads (Norse 3, Japanese 23, Polynesian 1).
test("inns and taverns: Scandinavian reaches the batch target (30 signature words, 10 shapes)", () => {
  const [w, sh] = cell("innNames", "scandinavian").split("/").map(Number);
  assert.ok(w >= 30 && sh >= 10, cell("innNames", "scandinavian"));
});
// 6c: Japanese gains its own thirty words and ten shapes (its older shapes are retired: 53 words, 10 shapes).
// Brief 7a-1: one new folklore inn word, so that Japanese inns keep three fantastic words (54 words). Brief 8 §44.5 (5D): three more of its own folklore (57).
test("inns and taverns: Japanese 57 words and 10 shapes", () => assert.equal(cell("innNames", "japanese"), "57/10"));
// Brief 6d: Polynesian has inn words and shapes of its own now (they carry no light, grim or fantastic entry: the sensitive rule stands).
// Brief 7a-1: Polynesian holds no fantastic entry (30 words).
test("inns and taverns: Polynesian 30 words and 12 shapes", () => assert.equal(cell("innNames", "polynesian"), "30/12"));

// ── Adapters and the reader table ──────────────────────────────────────────

test("the reader texts agree with the document's table, pool by pool", () => {
  const rows = readFileSync("docs/vocabulary-pools.md", "utf8")
    .split("\n")
    .filter((l) => l.startsWith("| `"))
    .map((l) => l.split("|").map((c) => c.trim()))
    .filter((cells) => cells.length === 6) // the pools table: pool, holds, tags, read by (the entry-key table has three columns)
    .map((cells) => ({ pool: cells[1].replace(/`/g, ""), readers: cells[cells.length - 2] }));
  assert.equal(rows.length, VOCAB_POOL_NAMES.length, "the document lists every pool");
  for (const { pool, readers } of rows) {
    assert.equal(POOL_READER_TEXT[pool], readers, `readers of ${pool}`);
    // Every phrase the document uses is one the adapters know.
    for (const phrase of readers.split(/[,;]/).map((p) => p.trim()).filter((p) => p)) assert.ok(READER_PHRASES[phrase], `“${phrase}” (${pool}) is a known module name`);
  }
});

test("every adapter reads exactly the shared pools the document says its module reads", () => {
  const pools = (vocabData as unknown as { pools: Record<string, { entries: unknown[]; cultureExtra?: Record<string, unknown[]> }> }).pools;
  for (const adapter of COVERAGE_ADAPTERS) {
    const sources = new Set(adapter.rows().map((r) => r.source.replace(/\/cultureExtra$/, "")));
    const read = Object.keys(pools).filter((p) => poolReaders(p).includes(adapter.module));
    for (const pool of read) {
      const has = pools[pool].entries.length > 0 || Object.keys(pools[pool].cultureExtra ?? {}).length > 0;
      assert.equal(sources.has(pool), has, `${adapter.module} ${has ? "reads" : "has no entries in"} ${pool}`);
    }
    for (const pool of Object.keys(pools)) if (!read.includes(pool)) assert.ok(!sources.has(pool), `${adapter.module} reads ${pool}, which the document doesn't list for it`);
  }
});

test("every module in the lens either has an adapter or is listed as not yet reported", () => {
  const report = buildCoverage();
  const have = new Set(report.modules.map((m) => m.module));
  for (const adapter of COVERAGE_ADAPTERS) assert.ok(have.has(adapter.module));
  assert.equal(new Set(COVERAGE_ADAPTERS.map((a) => a.module)).size, COVERAGE_ADAPTERS.length, "no module twice");
  assert.equal(have.size + report.withoutAdapter.length, COVERAGE_MODULES.length, "the measured lens modules, reported or pending");
});

test("the report builds and reads in British English with its cells marked", () => {
  const text = renderCoverageMarkdown();
  assert.match(text, /^# Coverage report/);
  assert.match(text, /## 1\. Module × culture/);
  assert.match(text, /## 6\. Thin pools/);
  assert.doesNotMatch(text, /\b(color|neighbor|center)\b/i);
});

test("adapters are pure: running them twice gives the same rows", () => {
  for (const adapter of COVERAGE_ADAPTERS) assert.deepEqual(adapter.rows(), adapter.rows(), adapter.module);
});

// ── M3b: realms hand-counted, and every module reports ─────────────────────

test("realms: hand-counted cells (words/shapes), counted by hand from realms.json", () => {
  // A culture's own forms, its qualifying words (cultQualExtra), its tribal noun and its homeland word.
  assert.equal(cell("realms", "chinese"), "39/10", "cultQualExtra 2 + tribal 1, and (6c) the culture's own thirty words and ten shapes");
  // Brief 5c adds each core culture's own thirty words and ten frames (Scandinavian also reads Norse's four).
  assert.equal(cell("realms", "scandinavian"), "49/10", "norse: forms 2 + cultQualExtra 1 + tribal 1, and Scandinavian's own words and 10 shapes (5d: no longer Norse's as well)");
  assert.equal(cell("realms", "egyptian"), "41/10", "forms 1 + cultQualExtra 3 + tribal 1, and (brief 6b) the culture's own thirty words and ten shapes");
  assert.equal(cell("realms", "english"), "53/10", "anglo-saxon tribal 1; norman-british forms 2 + tribal 1 + homeland 1, and the batch's own 30 and 10");
  // Entries confined to an era: the weighted forms (era weights above nought), the modifiers and the
  // ideology words (5d: the batch's era words are tagged to the eras the module offers). Batch 7c gives the realms a steam age: an entry that now
  // fits five eras or more reads as open and leaves the count, so the other eras fall by up to 12, and no entry is lost.
  assert.deepEqual(moduleCoverage(adapterOf("realms")).eras, { AN: 399, MD: 535, EM: 452, ST: 18, MO: 232, NF: 25, IS: 30 }); // Brief 6d: the five cultures of the batch add their realm words, tagged to their eras. Second pass (brief §12): the 6b cultures' timeless words are tagged to the eras they stand in, and Aurora left the Scandinavian orders;  Anglo-Saxon adds its own realms words (sibling-distinctness brief); batch 6b adds its eight cultures' and the mixes' era words
});

test("every module in the lens has an adapter and reports, none left 'not yet reported'", () => {
  const report = buildCoverage();
  assert.deepEqual(report.withoutAdapter, []);
  assert.equal(report.modules.length, COVERAGE_MODULES.length);
  assert.deepEqual(report.modules.map((m) => m.module).sort(), [...COVERAGE_MODULES].sort());
  // Place modules split brief §9: the three retired place modules are not measured.
  for (const m of ["placeShapes", "explorationPlaceShapes", "empireExpansionPlaceShapes"]) assert.ok(LENS_MODULES.includes(m) && !COVERAGE_MODULES.includes(m), m);
  // Only the settlement kit has no tables of its own; every other module reports rows.
  for (const m of report.modules) assert.ok(m.noTables ? m.module === "settlementKit" : m.rowCount > 0, `${m.module} has rows`);
  assert.match(renderCoverageMarkdown(report), /Realms|realms/);
  assert.doesNotMatch(renderCoverageMarkdown(report), /Not yet reported/);
});

test("the deity and money exclusions read 'excluded', and the deity pair excludes Polynesian and Andean", () => {
  for (const module of ["deityNames", "sacredPlaces"]) {
    const m = moduleCoverage(adapterOf(module));
    assert.ok(m.cultures["polynesian"].excluded && m.cultures["andean"].excluded, `${module}: excluded`);
    assert.equal(m.cultures["polynesian"].below, false);
  }
});

// ── Corrections after the first report (shared lens brief §11) ─────────────

test("§11.1: a word's region multipliers (`regionTags`) are not pools: none is a thin pool, and they count towards module × region", () => {
  const report = buildCoverage();
  assert.ok(report.thinPools.every((p) => !p.pool.startsWith("regionTags/")), "no regionTags entry in the thin pools");
  const mountains = report.modules.find((m) => m.module === "mountainNames")!;
  assert.ok((mountains.regions!.SHH ?? 0) > 0, "the Highlands multiplier words count towards the region");
});

test("§11.2: a culture with its own row in a per-culture weight table has a profile; an empty row (general) has none", () => {
  const report = buildCoverage();
  const cultureCell = (module: string, culture: string) => report.modules.find((m) => m.module === module)!.cultures[culture];
  // wilds.json `cultureMult`: English (anglo-saxon, norman-british) and Chinese have rows; `general` has an empty one.
  assert.equal(cultureCell("mountainNames", "english").profile, true);
  assert.equal(cultureCell("mountainNames", "chinese").profile, true);
  assert.equal(cultureCell("mountainNames", "general")?.profile ?? false, false);
  // A profile is not words: the targets and the counts are unchanged ("6/2" for Chinese mountains before 6c; Polynesian here).
  // Brief 6d: Polynesian has its own mountain words now (32 and 10), so it meets the target on its words, not on its profile.
  assert.equal(cultureCell("mountainNames", "polynesian").profile, true);
  assert.equal(cultureCell("mountainNames", "polynesian").below, false);
  // waters.json `cultureMult`, peoples-tongues.json `weights`, money-names.json `cultureMult`.
  assert.equal(cultureCell("seasLakes", "roman").profile, true);
  assert.equal(cultureCell("peoplesTongues", "scandinavian").profile, true);
  assert.equal(cultureCell("moneyNames", "aztec").profile, true);
  // A module with no weight table has none, whatever its words.
  assert.ok(Object.values(report.modules.find((m) => m.module === "streetNames")!.cultures).every((c) => !c.profile));
  // Hyperspace charts reads no culture weights.
  assert.ok(Object.values(report.modules.find((m) => m.module === "hyperspaceCharts")!.cultures).every((c) => !c.profile));
});

test("§11.3: the settlement names sizes are delegated and sky lore's signs closed; neither is held to the kind target", () => {
  const report = buildCoverage();
  const settlement = report.modules.find((m) => m.module === "settlementNames")!;
  assert.deepEqual(Object.values(settlement.kindFlags!).sort(), ["delegated", "delegated", "delegated", "delegated", "delegated"]);
  assert.deepEqual(report.modules.find((m) => m.module === "skyNames")!.kindFlags, { sign: "closed" });
  assert.equal(report.modules.find((m) => m.module === "mountainNames")!.kindFlags, undefined);
});
