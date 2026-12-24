// Brief §16 (replacing 6d fixes §2): saint wording, named or generic, and saints' names come only in the eras lens.json `saintEras` gives a culture, and a saint
// only from the culture's own list, from the first era a place could be named for them. Every module, culture and era. Standing stones: only where they stand.
import "../src/lensRosterSources";
import "../src/fill/batch";
import "../src/places/sources";
import { test } from "node:test";
import assert from "node:assert/strict";
import LENS from "../src/data/lens.json";
import PEOPLE from "../src/data/people.json";
import { drawSaint, isUniversalSaint, SAINT_DATA, SAINT_WORDING, saintPool, saintsAllowed } from "../src/saints";
import { WORLD_CULTURES, generateWorldPlaceNames } from "../src/world/engine";
import { mulberry32 } from "../src/markov";
import { fillEra } from "../src/fill/index";
import { probeOfferedCultures, probeSpecs } from "./fixtures/lensOffersProbe";

const ERAS = ["AN", "MD", "EM", "ST", "MO", "NF", "IS"];
const REALM_ERAS: Record<string, string> = { ancient: "AN", medieval: "MD", earlyModern: "EM", steamAge: "ST", modern: "MO", nearFuture: "NF", interstellar: "IS" };
const BANDS = ["fantasy", "steam", "modern", "scifi"];
const SEEDS = [1, 2, 3];

/** §1.1, as the owner's table has it. */
const TABLE: Record<string, string> = { byzantine: "AN", aztec: "EM", maya: "EM", andean: "EM" };
for (const c of ["welsh", "scottish", "irish", "cornish", "norman-british", "anglo-saxon", "french", "german", "dutch", "italian", "spanish", "portuguese", "slavic", "scandinavian", "egyptian", "ethiopian", "general"]) TABLE[c] = "MD";
Object.assign(TABLE, { celtic: "MD", iberian: "MD", "greek-byzantine": "AN" });
const NONE = ["american", "polynesian", "greek", "roman", "norse", "hellenistic", "turkic", "mongol", "arabic", "persian", "bantu", "west-african", "indian", "chinese", "japanese", "korean"];

test("§16: saintEras is the owner's table, and the christian group and its copy play no part", () => {
  for (const [c, from] of Object.entries(TABLE)) for (const era of ERAS) assert.equal(saintsAllowed(c, era), ERAS.indexOf(era) >= ERAS.indexOf(from), `${c} ${era}`);
  for (const c of NONE) for (const era of ERAS) assert.ok(!saintsAllowed(c, era), `${c} ${era}`);
});

test("§16: every list has at least twenty counted names in every era it names saints, no bare John, and universal saints take at most half the weight", () => {
  const keys = [...Object.keys(SAINT_DATA.lists), ...Object.keys(SAINT_DATA.colonialRegional)];
  const from = (LENS as unknown as { saintEras: { from: Record<string, string> } }).saintEras.from;
  for (const c of keys) for (const era of ERAS.slice(ERAS.indexOf(from[c]))) {
    const pool = saintPool(c, era);
    assert.ok(pool.length >= 20, `${c} ${era}: ${pool.length}`);
    assert.ok(!pool.some(([n]) => n === "John" || n === "Jean"), `${c}: an ambiguous name`);
    const total = pool.reduce((s, [, w]) => s + w, 0);
    const universal = pool.filter(([n]) => isUniversalSaint(n, c)).reduce((s, [, w]) => s + w, 0);
    assert.ok(universal <= total / 2 + 1e-9, `${c} ${era}: universal ${universal / total}`);
  }
  for (const c of ["egyptian", "aztec", "maya", "andean"]) for (const table of Object.values((PEOPLE as unknown as { cultures: Record<string, Record<string, { holy?: unknown }>> }).cultures[c])) assert.equal(table.holy, undefined, `${c}: one source`);
});

const names = (culture: string, era: string): Set<string> => new Set(saintPool(culture, era).map(([n]) => n));
/** What is wrong with a name's saint wording for a culture in an era, if anything. A mix draws its halves' lists. */
function fault(text: string, culture: string, era: string): string | undefined {
  if (!SAINT_WORDING.test(text)) return undefined;
  if (!saintsAllowed(culture, era)) return "saint wording outside saintEras";
  const own = [...names(culture, fillEra(era))];
  for (const m of text.matchAll(/\b(?:Saint|St\.?) (?=\p{Lu})/gu)) {
    const rest = text.slice(m.index! + m[0].length);
    if (!own.some((n) => rest.startsWith(n) && !/^(?!shire\b)\p{L}/u.test(rest.slice(n.length)))) return "a saint from outside the culture's list";
  }
  return undefined;
}

/** §15: the American mission names are settlement names, and stay where a settlement name is used. */
const MISSION = new Set(WORLD_CULTURES.filter((c) => c.id === "american").flatMap((c) => [...Object.values(c.lists), ...c.eras.flatMap((e) => Object.values(e.lists ?? {}))].flat()).filter((w) => SAINT_WORDING.test(w)));
const withoutMissions = (text: string, culture: string): string => (culture === "american" ? [...MISSION].reduce((t, m) => t.split(m).join(""), text) : text);

type Spec = { key: string; family: "A" | "B"; culture: string; state: () => Record<string, unknown>; run: (s: Record<string, unknown>, seed: number) => string[] };

test("§16: every module, culture and era: no saint wording and no saint outside the culture's own list and eras", () => {
  const bad: string[] = [];
  for (const spec of probeSpecs() as unknown as Spec[]) {
    if (spec.key === "peoplesTongues") continue; // the names are the writer's own
    for (const culture of probeOfferedCultures(spec as never) as string[]) {
      const states: [string, Record<string, unknown>][] =
        spec.key === "realms" ? Object.entries(REALM_ERAS).map(([id, code]) => [code, { era: id }])
        : spec.family === "B" ? BANDS.map((genre) => [genre, { genre }])
        : ERAS.map((era) => [era, { era }]);
      for (const [era, extra] of states) for (const people of ["invented", "real"]) for (const seed of SEEDS) {
        let out: string[] = [];
        try { out = spec.run({ ...spec.state(), [spec.culture]: culture, ...extra, count: 12, people }, seed); } catch { continue; }
        for (const text of out) {
          const why = fault(withoutMissions(text, culture), culture, era);
          if (why) bad.push(`${spec.key} ${culture} ${era} ${people}: ${text} (${why})`);
        }
      }
    }
  }
  assert.deepEqual([...new Set(bad)].slice(0, 25), [], `${bad.length} saint faults`);
});

test("§16: settlement names, every world culture and era: a saint, said or named bare, only where saintEras allows, and only the culture's own", () => {
  const codes = (LENS as unknown as { mappings: { eras: { world: Record<string, string[]> } } }).mappings.eras.world;
  const bad: string[] = [];
  for (const culture of WORLD_CULTURES) {
    if (culture.id === "american") continue;
    for (const era of culture.eras) {
      const spans = codes[`${culture.id}:${era.id}`] ?? [];
      const allowed = spans.length > 0 && spans.every((code) => saintsAllowed(culture.id, code));
      for (const seed of SEEDS) for (const n of generateWorldPlaceNames({ culture: culture.id, era: era.id, count: 60, seed }).names) {
        if (!allowed && (SAINT_WORDING.test(n.text) || /\{(?:saint|holyperson)[}:]/.test(n.template))) bad.push(`${culture.id} ${era.id}: ${n.text} (${n.template})`);
        else if (allowed) { const why = fault(n.text, culture.id, spans[0]); if (why) bad.push(`${culture.id} ${era.id}: ${n.text} (${why})`); }
      }
    }
  }
  assert.deepEqual([...new Set(bad)].slice(0, 25), [], `${bad.length} saint faults`);
});

test("§16: germanic and mediterranean name saints from the medieval era, from their own lists only, and never in Roman, Greek or Norse output", async () => {
  const lists: Record<string, string[]> = { germanic: ["anglo-saxon", "norman-british", "scandinavian", "german", "dutch"], mediterranean: ["italian", "byzantine"] };
  for (const [mix, halves] of Object.entries(lists)) {
    assert.deepEqual([...SAINT_DATA.mixes[mix]].sort(), [...halves].sort());
    assert.ok(!saintsAllowed(mix, "AN") && saintsAllowed(mix, "MD"), mix);
  }
  const { familyForSection, generateGroupNames } = await import("../src/groups/engine");
  const { GROUP_NAME_SECTIONS } = await import("../src/sections");
  const bad: string[] = [];
  let runs = 0;
  for (const section of GROUP_NAME_SECTIONS) {
    const family = familyForSection(section);
    if (!family) continue;
    for (const culture of ["roman", "greek", "norse"]) for (const tradition of ["germanic", "mediterranean"]) for (const genre of ["fantasy", "modern", "scifi"]) for (const people of ["invented", "real"]) for (const seed of [1, 2, 3, 4, 5, 6]) {
      let out: { text: string }[];
      try { out = generateGroupNames({ family: family.key, culture, tradition, genre: genre as "fantasy", people: people as "real", count: 12, seed }).names; } catch { continue; }
      runs++;
      for (const n of out) if (SAINT_WORDING.test(n.text)) bad.push(`${section} ${culture}/${tradition} ${genre} ${people}: ${n.text}`);
    }
  }
  assert.ok(runs > 500, `${runs} runs`);
  assert.deepEqual([...new Set(bad)].slice(0, 15), [], `${bad.length} saints in Roman, Greek or Norse output`);
});

test("§16: a family name that may not say a standing stone takes another land word in the same frame, never a name of another kind", async () => {
  const { signatureDrawer } = await import("../src/north5c");
  const north5c = (await import("../src/data/north5c.json")).default as unknown as { modules: { familyNames: { cultures: Record<string, { n: string[][] }> } } };
  let replaced = 0;
  for (const culture of ["maya", "roman", "greek", "slavic", "spanish", "portuguese", "german", "dutch", "italian", "byzantine", "arabic"]) {
    const land = north5c.modules.familyNames.cultures[culture].n[1];
    assert.ok(land.includes("Standing Stone"), culture);
    for (let seed = 1; seed <= 400; seed++) {
      const free = signatureDrawer("familyNames", culture)!(mulberry32(seed), {});
      const held = signatureDrawer("familyNames", culture)!(mulberry32(seed), { unfit: (w) => w === "Standing Stone" });
      if (!free?.includes("Standing Stone")) assert.equal(held, free, culture);
      else {
        replaced++;
        assert.ok(land.some((w) => w !== "Standing Stone" && free.replace("Standing Stone", w).toLowerCase() === held!.toLowerCase()), `${culture}: ${free} became ${held}`);
      }
    }
  }
  assert.ok(replaced > 20, `${replaced} replaced`);
});

test("§16: a draw is always from the culture's pool, and none is made where there is none", () => {
  assert.equal(drawSaint("japanese", "MD", () => assert.fail("no draw")), undefined);
  const rng = mulberry32(7);
  for (let i = 0; i < 200; i++) assert.ok(names("andean", "EM").has(drawSaint("andean", "EM", rng)!));
  assert.ok(!names("andean", "EM").has("Martin de Porres") && names("andean", "ST").has("Martin de Porres"));
});

const CIRCLES = new Set(["welsh", "scottish", "irish", "cornish", "norman-british", "anglo-saxon", "french", "scandinavian", "norse", "celtic", "english"]);

test("§16: Standing Stone and Stone Circle are drawn only by the Stone Circle cultures and Norse, in every module; no Indigenous sacred being is a word of the lists", async () => {
  const { isRealGroup: isRealPlace } = await import("../src/realPlaces");
  const bad: string[] = [];
  for (const spec of probeSpecs() as unknown as Spec[]) {
    if (spec.key === "peoplesTongues") continue;
    for (const culture of probeOfferedCultures(spec as never) as string[]) {
      const states: Record<string, unknown>[] = spec.key === "realms" ? Object.keys(REALM_ERAS).map((era) => ({ era })) : spec.family === "B" ? BANDS.map((genre) => ({ genre })) : ERAS.map((era) => ({ era }));
      for (const extra of states) for (const seed of ["deityNames", "sacredPlaces", "monumentNames"].includes(spec.key) ? [1, 2, 3, 4, 5, 6, 7, 8] : SEEDS) {
        let out: string[] = [];
        try { out = spec.run({ ...spec.state(), [spec.culture]: culture, ...extra, count: 12, people: "invented" }, seed); } catch { continue; }
        for (const text of out) {
          if (!CIRCLES.has(culture) && /\b(?:Standing Stones?|Stone Circles?)\b/.test(text)) bad.push(`${spec.key} ${culture} ${JSON.stringify(extra)}: ${text}`);
          if (["aztec", "maya", "american"].includes(culture) && ["deityNames", "sacredPlaces"].includes(spec.key)) assert.ok(!/Thunderbird|Sasquatch|Feathered Serpent/.test(text), `${spec.key} ${culture}: ${text}`);
        }
      }
    }
  }
  assert.deepEqual([...new Set(bad)].slice(0, 25), [], `${bad.length} standing stones where none stand`);
  for (const w of ["Thunderbird", "Sasquatch", "Wendigo", "Feathered Serpent", "Hero Twins", "Taniwha", "Menehune", "Night Marchers"]) assert.ok(isRealPlace(w), w);
});
