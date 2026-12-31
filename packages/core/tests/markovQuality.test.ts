// Markov quality brief §8: whole endings, pack-led length and repeats, the three-letter check, accents, and mixes of place packs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { extractNamesFromMarkdown, MarkovModel, maxNameLength } from "../src/markov";

const PACKS = ["english-towns", "latin-towns", "native-places", "welsh-places", "gaelic-places", "japanese-places", "hawaiian-places"] as const;
type Pack = (typeof PACKS)[number];
const LISTS = Object.fromEntries(
  PACKS.map((p) => [p, readFileSync(`packages/core/tests/fixtures/packs/${p}.txt`, "utf8").split("\n").filter((n) => n && !/[\s-]/.test(n))]),
) as Record<Pack, string[]>;
const lower = (names: string[]) => names.map((n) => n.toLowerCase());
const runsOf = (names: string[]) => new Set(names.flatMap((n) => Array.from({ length: Math.max(0, n.length - 2) }, (_, i) => n.slice(i, i + 3))));
const doubledIn = (name: string): string[] => {
  const found: string[] = [];
  for (const size of [2, 3]) {
    for (let i = 0; i + 2 * size <= name.length; i++) {
      if (name.slice(i, i + size) === name.slice(i + size, i + 2 * size)) found.push(name.slice(i, i + 2 * size));
    }
  }
  return found;
};

const batches = PACKS.flatMap((pack) => {
  const model = MarkovModel.build(LISTS[pack]);
  return [1, 2, 99].map((seed) => ({ pack, seed, model, names: lower(model.generate({ count: 200, seed })) }));
});

test("no chopped names: none reaches the maximum length, and batches stay nearly full", () => {
  for (const { pack, seed, model, names } of batches) {
    assert.ok(names.length >= 170, `${pack} ${seed}: ${names.length}`);
    for (const n of names) assert.ok(n.length < model.maxLength, `${pack}: ${n}`);
  }
});

test("names end as a source name ends, and never run a letter three times", () => {
  for (const { pack, names } of batches) {
    const ends = new Set(lower(LISTS[pack]).map((n) => n.slice(-2)));
    for (const n of names) {
      assert.ok(ends.has(n.slice(-2)), `${pack}: ${n}`);
      assert.ok(!/(.)\1\1/u.test(n), `${pack}: ${n}`);
    }
  }
});

test("the length cap follows the pack, and one very long name doesn't stretch it", () => {
  assert.equal(MarkovModel.build(LISTS["welsh-places"]).maxLength, 14);
  const long = Array.from({ length: 20 }, (_, i) => "abcdefghijklmnopqrst".slice(0, 16 + (i % 4)));
  assert.ok(MarkovModel.build([...long, "abcdefghijklmnopqrst"]).maxLength > 15);
  assert.equal(maxNameLength([5, 5, 5, 5, 5, 5, 5, 5, 5, 20]), 8);
  assert.equal(maxNameLength([4, 5, 6]), 7);
});

test("repeats are judged against the pack", () => {
  const own = new Set(lower(LISTS["hawaiian-places"]).flatMap(doubledIn));
  const model = MarkovModel.build(LISTS["hawaiian-places"]);
  const found = Array.from({ length: 10 }, (_, i) => lower(model.generate({ count: 200, seed: i + 1 }))).flat().flatMap(doubledIn);
  assert.ok(found.length > 0);
  for (const block of found) assert.ok(own.has(block), block);
  for (const { pack, names } of batches) if (pack === "english-towns") assert.deepEqual(names.flatMap(doubledIn), []);
});

test("three-letter check: strictness 4 and 5 only", () => {
  for (const pack of PACKS) {
    const attested = runsOf(lower(LISTS[pack]));
    const model = MarkovModel.build(LISTS[pack]);
    for (const strictness of [4, 5]) {
      const names = lower(model.generate({ count: 200, seed: 1, strictness }));
      assert.ok(names.length > 0, `${pack} ${strictness}`);
      for (const run of runsOf(names)) assert.ok(attested.has(run), `${pack}: ${run}`);
    }
  }
  const english = runsOf(lower(LISTS["english-towns"]));
  const loose = batches.filter((b) => b.pack === "english-towns").flatMap((b) => b.names);
  assert.ok([...runsOf(loose)].some((run) => !english.has(run)));
});

test("accents: one accented letter is one symbol, however it was typed", () => {
  const names = [
    "Orléans", "Besançon", "Nîmes", "Angoulême", "Béziers", "Alençon", "Évreux", "Mâcon", "Châlons", "Épinal",
    "Sète", "Saint-Lô", "Périgueux", "Compiègne", "Orange", "Rennes", "Nevers", "Bourges", "Limoges", "Troyes",
  ];
  const composed = names.map((n) => n.normalize("NFC"));
  const decomposed = names.map((n) => n.normalize("NFD"));
  assert.notDeepEqual(composed, decomposed);
  for (const seed of [1, 2, 99]) {
    assert.deepEqual(MarkovModel.build(decomposed).generate({ count: 25, seed }), MarkovModel.build(composed).generate({ count: 25, seed }));
  }
  assert.deepEqual(extractNamesFromMarkdown([...composed, ...decomposed].join("\n")), composed);
});

test("small lists still work at the loosened settings", () => {
  for (const pack of PACKS) {
    const names = MarkovModel.build(LISTS[pack].slice(0, 12)).generate({ count: 10, seed: 1, allowSourceCopies: true, strictness: 2 });
    assert.ok(names.length >= 5, `${pack}: ${names.join(", ")}`);
  }
});

test("scoreWord is as it was before this work", () => {
  const model = MarkovModel.build(readFileSync("packages/core/tests/fixtures/packs/english-towns.txt", "utf8").split("\n").filter(Boolean));
  const before: Record<string, [number, number, number]> = {
    oxford: [-0.6413133865714719, -0.568963963176423, -0.536268454867228],
    grimsby: [-0.7051835671033518, -0.5904965578139796, -0.5246300049215077],
    loucesterboro: [-1.1035733097771743, -1.1305799124021791, -1.2296058263439764],
    zzz: [-7.430721294401735, -7.430721294401735, -7.430721294401735],
    york: [-1.0044970716118784, -0.8901879818051193, -0.8183008812570709],
    dur: [-1.9517846131912246, -2.06814566406353, -2.273626765586143],
  };
  for (const [word, scores] of Object.entries(before)) {
    scores.forEach((score, i) => assert.ok(Math.abs(model.scoreWord(word, i + 1) - score) < 1e-12, `${word} at ${i + 1}`));
  }
});

// ── Mix packs made of place packs (§7) ──────────────────────────────────────
import { buildWeightedCorpus, generateMixNamesDetailed, PlaceNameModel } from "../src/markov";
import { type MixPackIndexEntry, parseNamesFileContent, resolveMixSources } from "../src/nameParser";
import { placeBuildOptions } from "../src/packs/placeParts";
import { nativeDrawer } from "../src/registry/packTargets";
import { mulberry32 } from "../src/markov";

const entry = (name: string, type: string, body: string, extra = ""): MixPackIndexEntry => ({
  path: `${name}.md`,
  parsed: parseNamesFileContent(`---\ntype: namePack\npackType: ${type}\n${extra}packName: ${name}\nsetting: \n---\n\n${body}\n`),
});
const place = (name: string, pack: Pack, extra = "") => entry(name, "placePack", LISTS[pack].join("\n"), extra);
const mix = (name: string, sources: string) => entry(name, "mixPack", `## Sources\n\n${sources}`);
const resolve = (m: MixPackIndexEntry, index: MixPackIndexEntry[]) => resolveMixSources(m.path, m.parsed, index);

test("a mix of breakdown place packs keeps both packs' fixed parts, letter for letter", () => {
  const index = [place("English", "english-towns"), place("Welsh", "welsh-places")];
  const m = mix("Marches", "- [[English]] 50\n- [[Welsh]] 50");
  const resolved = resolve(m, [...index, m]);
  assert.ok(resolved.placeParts);
  const placeOptions = placeBuildOptions(resolved.placeParts);
  const model = PlaceNameModel.build(buildWeightedCorpus(resolved.sources), placeOptions);
  const openings = new Set(model.openings.map((o) => o.prefix));
  const endings = new Set(model.endings.map((e) => e.suffix));
  assert.ok(openings.has("llan") && endings.has("ford"));
  // Counts are of distinct names, not of the weighted blend.
  assert.equal(model.openings.find((o) => o.prefix === "llan")!.count, 10);
  for (const seed of [1, 2, 99]) {
    const { names, parts } = model.generateWithParts({ count: 25, seed });
    assert.equal(names.length, 25);
    names.forEach((n, i) => {
      assert.equal(n.toLowerCase(), parts[i].opening + parts[i].core + parts[i].ending);
      assert.ok(openings.has(parts[i].opening) || parts[i].opening === "");
      assert.ok(endings.has(parts[i].ending) || parts[i].ending === "");
    });
    assert.deepEqual(generateMixNamesDetailed(resolved.sources, { count: 25, seed, placeOptions }).names, names);
  }
  const draw = nativeDrawer(m, [...index, m], { faithfulness: 2, strictness: 3 });
  assert.equal(typeof draw, "function");
  const subSeed = Math.floor(mulberry32(5)() * 0x100000000) >>> 0;
  assert.equal((draw as (rng: () => number) => string | null)(mulberry32(5)), model.generate({ count: 1, seed: subSeed })[0]);
});

test("a 90:10 mix leans towards the heavier source", () => {
  const partsOf = (pack: Pack) => {
    const m = PlaceNameModel.build(LISTS[pack]);
    return { openings: new Set(m.openings.map((o) => o.prefix).filter(Boolean)), endings: new Set(m.endings.map((e) => e.suffix).filter(Boolean)) };
  };
  const english = partsOf("english-towns");
  const welsh = partsOf("welsh-places");
  const share = (englishWeight: number) => {
    const corpus = buildWeightedCorpus([{ names: LISTS["english-towns"], weight: englishWeight }, { names: LISTS["welsh-places"], weight: 100 - englishWeight }]);
    const { parts } = PlaceNameModel.build(corpus).generateWithParts({ count: 100, seed: 1 });
    const carrying = (p: typeof english) => parts.filter((x) => p.openings.has(x.opening) || p.endings.has(x.ending)).length;
    return { english: carrying(english), welsh: carrying(welsh) };
  };
  const mostlyEnglish = share(90);
  const mostlyWelsh = share(10);
  assert.ok(mostlyEnglish.english > mostlyEnglish.welsh, JSON.stringify(mostlyEnglish));
  assert.ok(mostlyWelsh.welsh > mostlyWelsh.english, JSON.stringify(mostlyWelsh));
});

test("any other mix still trains the plain model", () => {
  const people = entry("People", "breakdownPack", LISTS["gaelic-places"].join("\n"));
  const listPlace = place("Listed", "latin-towns", "placeGenerator: list\n");
  const english = place("English", "english-towns");
  for (const other of [people, listPlace]) {
    const m = mix("M", `- [[English]] 50\n- [[${other.parsed.packName}]] 50`);
    const resolved = resolve(m, [english, other, m]);
    assert.equal(resolved.placeParts, undefined);
    assert.deepEqual(
      generateMixNamesDetailed(resolved.sources, { count: 25, seed: 3 }).names,
      MarkovModel.build(buildWeightedCorpus(resolved.sources)).generate({ count: 25, seed: 3 }),
    );
  }
});

test("a mix's place keys combine its sources', through nested mixes", () => {
  const a = place("A", "english-towns", "placeFixedParts: listed\nplaceEndings: by, ham\n");
  const b = place("B", "welsh-places", "placeFixedParts: listed\nplaceOpenings: llan\nplaceEndings: ham\nplaceIgnore: pen\n");
  const c = place("C", "gaelic-places");
  const inner = mix("Inner", "- [[A]] 1\n- [[B]] 1");
  const outer = mix("Outer", "- [[Inner]] 1\n- [[C]] 1");
  const index = [a, b, c, inner, outer];
  const lists = { placeOpenings: ["llan"], placeEndings: ["by", "ham"], placeIgnore: ["pen"] };
  assert.deepEqual(resolve(inner, index).placeParts, { placeFixedParts: "listed", ...lists });
  assert.deepEqual(resolve(outer, index).placeParts, lists);
});

import { type App, TFile } from "obsidian";
import { RecipeHost } from "./helpers/recipeHost";

test("a recipe drawing from a mix of breakdown place packs uses the place model, stems included", async () => {
  const sources = [place("English", "english-towns"), place("Welsh", "welsh-places")];
  const content = "---\ntype: namePack\npackType: mixPack\npackName: Marches\nsetting: \n---\n\n## Sources\n\n- [[English]] 50\n- [[Welsh]] 50\n";
  const file = new (TFile as unknown as new (path: string) => TFile)("Marches.md");
  const app = { vault: { cachedRead: async () => content }, metadataCache: { getFirstLinkpathDest: () => file } } as unknown as App;
  const { draw, notices } = await new RecipeHost(app, {}, sources).packDraw("Marches", "");
  assert.deepEqual(notices, []);
  assert.ok(draw);
  const model = PlaceNameModel.build(buildWeightedCorpus(sources.map((s) => ({ names: s.parsed.names, weight: 50 }))));
  const seed = Math.floor(mulberry32(8)() * 0x100000000) >>> 0;
  assert.equal(draw({}, "whole", mulberry32(8)), model.generate({ count: 1, seed })[0]);
  assert.equal(draw({}, "stem", mulberry32(8)), model.sampleStem(mulberry32(8)));
});
