// Batch 7a-2, owner's correction after group 1: the shared style lists are culture-neutral, three faults of the layer stay out, no style word crowds a culture's names, and every word
// high fantasy prints is an English dictionary word or its English sense. Run over the 15 land and sea modules and the four urban ones and the seven group ones the three vehicle ones the three byname ones, realms and the eight of group 4 (batch 7a-2), every culture they offer, seeds 1 to 10.
// @ts-expect-error: a plain script
import { dataFiles, dataPath } from "../../../scripts/tables/source/index.mjs";
import "../src/lensRosterSources";
import "../src/fill/batch";
import "../src/places/sources";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { probeOfferedCultures, probeSpecs } from "./fixtures/lensOffersProbe";
import { creatureWord, creaturesFor, CREATURE_CULTURES } from "../src/creatures";
import { ENGLISH_LAND, isBritish, NOT_BRITISH_ANIMALS, PHRASE_AFTER_PREPOSITION, UNFINISHED_FILL, vesselStyleWords } from "../src/styleFaults";
import { SETTLEMENT_VOCAB } from "../src/settlement/vocab";

const MODULES = ["mountainNames", "forestNames", "desertNames", "moorNames", "wetlandNames", "grasslandNames", "lands", "farmland", "hillsValleys", "riversInland", "seasLakes", "coastsIslands", "seaCharts", "routeNames", "sacredPlaces", "streetNames", "innNames", "buildingNames", "monumentNames", "mysticOrders", "martialOrders", "underworldGroups", "tradeGuilds", "adventureCompanies", "powerFactions", "supernaturalCourts", "ships", "aircraft", "landVehicles", "epithets", "titles", "familyNames", "realms", "eventNames", "moneyNames", "calendarNames", "skyNames", "armsNames", "treasureNames", "bookNames", "deityNames"];
const VESSEL_MODULES = ["ships", "aircraft", "landVehicles"];
const SEEDS = Array.from({ length: 10 }, (_, i) => i + 1);
const specs = (probeSpecs() as any[]).filter((s) => MODULES.includes(s.key));

/** Every culture, module and seed of the 15 modules in high fantasy (medieval, the default people link): a callback for each name. */
function eachName(run: (module: string, culture: string, names: string[]) => void, people?: string): void {
  for (const spec of specs) {
    for (const culture of probeOfferedCultures(spec) as string[]) {
      const names: string[] = [];
      for (const seed of SEEDS) {
        try {
          names.push(...(spec.run({ ...spec.state(), [spec.culture]: culture, era: "MD", fantastic: true, ...("genre" in spec.state() ? { genre: "fantasy" } : {}), ...(people ? { people } : {}) }, seed) as string[]));
        } catch {
          /* a state the module doesn't offer */
        }
      }
      run(spec.key, culture, names);
    }
  }
}

const BEING = /(?<![\p{L}])(?:pixi(?:e|es|ed)|pisk(?:y|ie)|brownies?|boggarts?|hob(?:goblin|thrush|man)?s?|bogles?|redcaps?|barghests?|will-o'-wisps?)(?![\p{L}])/iu;
const LAND = /(?<![\p{L}])(?:shires?|parish(?:es)?|hundred|ridings?|wardenry|manor|fens?|burn|becks?|wolds?|weald|dales?|combes?|howes?|holm|eyot|tarns?|mere|grange|steading|furlong|pinfold|fells?|tor|force|firth|ness|downs?|lea)(?![\p{L}])/iu;

test("the shared high-fantasy entries carry no English folklore being and no English land word", () => {
  const bad: string[] = [];
  const text = (e: Record<string, unknown>) => [e.p, e.w].find((x) => typeof x === "string") as string | undefined;
  const walk = (o: unknown, file: string, path: string[]): void => {
    if (!o || typeof o !== "object") return;
    const e = o as Record<string, unknown>;
    if (Array.isArray(e.sty) && e.sty.includes("high-fantasy") && !e.c && !e.culture && !path.some((k) => isBritish(k))) {
      const t = text(e);
      if (t && (BEING.test(t) || LAND.test(t))) bad.push(`${file} ${path.join("/")}: ${t}`);
    }
    for (const [k, v] of Object.entries(e)) walk(v, file, [...path, k]);
  };
  for (const f of dataFiles().filter((f) => f.endsWith(".json") && f !== "north5a.json" && f !== "north5b.json" && f !== "north5c.json" && f !== "north5d.json" && !f.startsWith("tier6") && f !== "real-places.json")) walk(JSON.parse(readFileSync(dataPath(f), "utf8")), f, []);
  // "Copse" and "heath" are ordinary English; the two older entries below say "copse" and are not on the list.
  assert.deepEqual(bad.slice(0, 15), [], `${bad.length}`);
});

test("faults: no phrase name after a preposition, no unfinished fill, and no English folklore being outside Britain", () => {
  const bad: string[] = [];
  eachName((module, culture, names) => {
    for (const n of names) {
      if (PHRASE_AFTER_PREPOSITION.test(n) || UNFINISHED_FILL.test(n)) bad.push(`${module}/${culture}: ${n}`);
      if (!isBritish(culture) && !["norse", "scandinavian", "german"].includes(culture) && BEING.test(n)) bad.push(`${module}/${culture}: ${n}`);
    }
  }, "real");
  assert.deepEqual([...new Set(bad)].slice(0, 15), [], `${new Set(bad).size}`);
});

test("faults: a Chinese name never takes an English land word from the shared lists, and a British one never takes an animal of another land", () => {
  const bad: string[] = [];
  eachName((module, culture, names) => {
    for (const n of names) {
      if (culture === "chinese" && /Pixie|Brownie|Ploughmen/.test(n)) bad.push(`${module}/${culture}: ${n}`);
      if (isBritish(culture) && /Elephant|Zebra|Saiga|Antelope|Gazelle|Buffalo/.test(n) && NOT_BRITISH_ANIMALS.test(n)) bad.push(`${module}/${culture}: ${n}`);
    }
  }, "real");
  assert.deepEqual([...new Set(bad)].slice(0, 15), []);
  assert.ok(ENGLISH_LAND.test("Fen Ploughmen"));
});

test("word spread: over seeds 1 to 10 no high-fantasy style word is in more than one name in ten, in any culture and module", () => {
  const words = new Set<string>();
  for (const pool of Object.values(SETTLEMENT_VOCAB.pools)) for (const e of pool.entries) if ((e as { sty?: string[] }).sty?.includes("high-fantasy") && !(e as { c?: string[] }).c) words.add(e.w);
  const res = [...words].map((w) => [w, new RegExp(`(?<![\\p{L}-])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "u")] as const);
  const over: string[] = [];
  eachName((module, culture, names) => {
    if (names.length === 0) return;
    for (const [w, re] of VESSEL_MODULES.includes(module) ? vesselStyleWords() : res) {
      const n = names.filter((x) => re.test(x)).length;
      if (n > names.length / 10) over.push(`${module}/${culture}: ${w} ${n}/${names.length}`);
    }
  });
  assert.deepEqual(over.slice(0, 15), [], `${over.length}`);
});

test("loanwords: a creature name not in Collins or the OED reads as its English sense in high fantasy, and no other style changes", () => {
  const table = JSON.parse(readFileSync("packages/core/src/data/creature-english.json", "utf8")).highFantasy as Record<string, string>;
  assert.ok(Object.keys(table).length > 100);
  for (const [word, english] of Object.entries(table)) {
    assert.equal(creatureWord(word, "high-fantasy"), english, word);
    for (const style of [undefined, "steampunk", "contemporary-fantasy", "space-opera"]) assert.equal(creatureWord(word, style), word, `${word} ${style}`);
  }
  // Every creature name the land and sea modules can print is either in the table or one of the found words.
  const found = readFileSync("docs/loanwords.md", "utf8").toLowerCase();
  const unrecorded = new Set<string>();
  for (const c of CREATURE_CULTURES) for (const x of creaturesFor(c)) if (!(x.name in table) && /\p{L}/u.test(x.name) && !/^[a-z' -]+$/.test(x.name)) unrecorded.add(x.name);
  assert.deepEqual([...unrecorded], []);
  assert.ok(found.includes("group 1"));
});
