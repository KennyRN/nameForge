// Brief §16: the sensitive gate for words. No sacred word in a Polynesian or Andean name, in any module and any era.
// @ts-expect-error: a plain script
import { dataFiles, dataPath } from "../../../scripts/tables/source/index.mjs";
import "../src/lensRosterSources";
import "../src/fill/batch";
import "../src/places/sources";
import { test } from "node:test";
import assert from "node:assert/strict";
import { probeOfferedCultures, probeSpecs } from "./fixtures/lensOffersProbe";
import { breaksSacred, CHRISTIAN_DEDICATIONS, saintPool, saintsAllowed, sensitiveParent, SACRED_WORDS } from "../src/saints";
import { generateBuildingNames } from "../src/buildings/engine";
import { generateWorldPlaceNames, WORLD_CULTURES } from "../src/world/engine";
import { generateGroupNames, GROUP_FAMILIES, groupSetting, typesInSetting } from "../src/groups/engine";
import { deityTitleForTradition } from "../src/deities/engine";
import { isSensitive } from "../src/timesky/data";

const SENSITIVE = ["polynesian", "andean"];
/** Every culture key that maps to one of them. */
const KEYS = [...SENSITIVE, "hawaiian", "maori", "w-polynesian"];
/** The two exceptions, and no wider: Andean's Sun Temple in faith buildings and the settlement kit, and "the Blessed" before a saint of the Andean list. */
function allowed(name: string, module: string, culture: string, era: string): boolean {
  if (culture !== "andean") return false;
  let rest = module === "buildingNames" || module === "settlementKit" ? name.replace(/^(- )?Sun Temple of /, "") : name;
  if (saintsAllowed(culture, era)) for (const dedication of CHRISTIAN_DEDICATIONS) rest = rest.split(dedication).join("");
  for (const [saint] of saintPool(culture, era)) rest = rest.replace(new RegExp(`[Tt]he Blessed (?=${saint}(?!\\p{L}))`, "gu"), "");
  return !SACRED_WORDS.test(rest);
}

test("§16: the words, their forms and compounds are matched, and only the two exceptions pass", () => {
  for (const name of ["Sacred Ground", "Marae of Teiva", "the Holy Keepers", "the Hallowed Register", "The Pilgrims' Road", "Priest's Bay", "Herbs-Holy Charter", "Wars-Ancestral Epic", "Ancestors-Black Charter", "Spirit Lamp", "the Kahuna's Cove", "Tohunga Rise", "[prophet]'s Circle", "League of the Holy Friars"])
    for (const c of SENSITIVE) assert.ok(breaksSacred(name, c, "MD"), `${c}: ${name}`);
  for (const name of ["Spiritualist Circle", "Pack of the Bronze Shallows", "Book of Prophecy"]) for (const c of SENSITIVE) assert.ok(!breaksSacred(name, c, "MO"), name);
  assert.ok(!breaksSacred("the Blessed Teresa's Ford", "andean", "NF"));
  assert.ok(breaksSacred("Sisters of the Blessed Lantern", "andean", "MO"));
  assert.ok(breaksSacred("the Blessed Teresa", "andean", "AN"), "not before the saint eras");
  assert.ok(breaksSacred("the Blessed Teresa", "polynesian", "NF"));
  assert.ok(breaksSacred("Sun Temple of Northmere", "andean", "AN"), "only the buildings engine lets Sun Temple through");
  assert.ok(!breaksSacred("Sacred Ground", "greek", "AN"));
});

test("§16: Andean's saint eras keep the Christian dedications; no other era, culture or use of the words", () => {
  for (const dedication of CHRISTIAN_DEDICATIONS) {
    assert.ok(!breaksSacred(`${dedication} Plaza`, "andean", "EM"), dedication);
    assert.ok(breaksSacred(`${dedication} Plaza`, "andean", "MD"), dedication);
    for (const c of KEYS.filter((k) => k !== "andean")) assert.ok(breaksSacred(`${dedication} Plaza`, c, "MO"), `${c}: ${dedication}`);
  }
  for (const name of ["Holy Path", "Holy Well", "Holy Crossing", "Mountain Spirit", "Sacred Rock"]) assert.ok(breaksSacred(name, "andean", "MO"), name);
});

test("§16: every key that maps to Polynesian or Andean passes through every sensitive gate", () => {
  for (const key of KEYS) {
    assert.ok(SENSITIVE.includes(sensitiveParent(key)!), key);
    assert.ok(breaksSacred("Sacred Ground", key, "MD"), key);
    assert.ok(isSensitive(key), `${key}: calendars and sky lore`);
    for (const setting of ["FH", "MR", "MF", "SF"] as const) assert.equal(deityTitleForTradition(key, setting, () => 0.5), undefined, `${key}: no deity titles`);
  }
  assert.equal(sensitiveParent("greek"), undefined);
});

test("§16: no module gives a Polynesian or Andean name a sacred word", () => {
  const bad: string[] = [];
  for (const spec of probeSpecs() as any[]) {
    for (const culture of KEYS) {
      if (!(probeOfferedCultures(spec) as string[]).includes(culture)) continue;
      const states: [string, object][] = spec.key === "realms" ? ["ancient", "medieval", "earlyModern", "steamAge", "modern", "nearFuture", "interstellar"].map((e) => [e, { era: e }]) : spec.family === "B" ? ["fantasy", "steam", "modern", "scifi"].map((g) => [g, { genre: g }]) : ["AN", "MD", "EM", "ST", "MO", "NF", "IS"].map((e) => [e, { era: e }]);
      for (const [label, extra] of states) {
        const era = ({ ancient: "AN", medieval: "MD", earlyModern: "EM", steamAge: "ST", modern: "MO", nearFuture: "NF", interstellar: "IS", fantasy: "MD", steam: "ST", scifi: "IS" } as Record<string, string>)[label] ?? label;
        for (const people of ["invented", "real"]) for (const seed of [1, 2, 3]) {
          let names: string[] = [];
          try { names = spec.run({ ...spec.state(), [spec.culture]: culture, ...extra, count: 12, people }, seed); } catch { continue; }
          for (const name of names) if (SACRED_WORDS.test(name) && !allowed(name, spec.key, sensitiveParent(culture)!, era)) bad.push(`${spec.key}/${culture}/${label}: ${name}`);
        }
      }
    }
  }
  for (const w of WORLD_CULTURES.filter((c) => SENSITIVE.includes(c.id))) for (const e of w.eras) for (const seed of [1, 2, 3])
    for (const n of generateWorldPlaceNames({ culture: w.id, era: e.id, count: 30, seed }).names) if (SACRED_WORDS.test(n.text) && !allowed(n.text, "world", w.id, e.id === "inca" ? "AN" : "EM")) bad.push(`world/${w.id}/${e.id}: ${n.text}`);
  for (const culture of KEYS) for (const family of GROUP_FAMILIES) for (const genre of ["fantasy", "steam", "modern", "scifi"]) for (const type of typesInSetting(family, groupSetting(genre as never, false))) for (const seed of [1, 2, 3]) {
    const era = ({ fantasy: "MD", modern: "MO", scifi: "IS" } as Record<string, string>)[genre];
    for (const n of generateGroupNames({ family: family.key, type: type.key, culture, tradition: culture, genre: genre as never, people: "invented", count: 12, seed }).names)
      if (SACRED_WORDS.test(n.text) && !allowed(n.text, "groups", sensitiveParent(culture)!, era)) bad.push(`${family.key}:${type.key}/${culture}/${genre}: ${n.text}`);
  }
  assert.deepEqual([...new Set(bad)].slice(0, 20), []);
});

test("§16: Sun Temple stays Andean's faith building, with a full list", () => {
  for (const era of ["AN", "MD"]) {
    const names = generateBuildingNames({ culture: "andean", era, kind: "faith", people: "invented", count: 12, seed: 3 } as never).names.map((n) => n.text);
    assert.equal(names.length, 12);
    assert.ok(names.every((n) => n.startsWith("Sun Temple of ")), names.join("; "));
  }
});

// Brief 7a-1, the owner's decision of 29 November 2026: no fantasy for any key that maps to Polynesian or Andean, in any module.
test("fantasy is off: every module gives these cultures the same output with fantasy on as with it off, and offers no fantastic world", () => {
  const differ: string[] = [];
  const offered: string[] = [];
  let runs = 0;
  const same = (where: string, run: (fantastic: boolean, seed: number) => unknown) => {
    for (let seed = 1; seed <= 5; seed++) {
      let on: string, off: string;
      try { off = JSON.stringify(run(false, seed)); } catch { continue; }
      try { on = JSON.stringify(run(true, seed)); } catch (error) { on = String(error); }
      runs++;
      if (on !== off) differ.push(`${where} s${seed}: ${on.slice(0, 120)} / ${off.slice(0, 120)}`);
    }
  };
  for (const spec of probeSpecs() as any[]) {
    for (const culture of probeOfferedCultures(spec) as string[]) {
      if (!KEYS.includes(culture)) continue;
      assert.notEqual(spec.key, "supernaturalCourts", `supernatural courts are not offered to ${culture}`);
      const states: object[] = spec.key === "realms" ? ["ancient", "medieval", "earlyModern", "steamAge", "modern", "nearFuture", "interstellar"].map((era) => ({ era })) : spec.family === "B" ? ["fantasy", "steam", "modern", "scifi"].map((genre) => ({ genre })) : [{}, ...["AN", "MD", "EM", "ST", "MO", "NF", "IS"].map((era) => ({ era }))];
      for (const extra of states) {
        for (const people of ["real", "invented"]) same(`${spec.key} ${culture} ${JSON.stringify(extra)} ${people}`, (fantastic, seed) => spec.run({ ...spec.state(), [spec.culture]: culture, ...extra, people, fantastic }, seed));
        const state = { ...spec.state(), [spec.culture]: culture, ...extra, fantastic: true };
        for (const segment of spec.sentence(state) as { field?: string; choices?: { id?: string }[] }[]) if (typeof segment !== "string" && segment.field === "world" && segment.choices!.some((c) => c.id === "fantastic")) offered.push(`${spec.key} ${culture} ${JSON.stringify(extra)}`);
      }
    }
  }
  for (const culture of KEYS) for (const family of GROUP_FAMILIES) for (const genre of ["fantasy", "steam", "modern", "scifi"] as const) {
    const run = (fantastic: boolean, seed: number) => generateGroupNames({ family: family.key, culture, tradition: culture, genre, fantastic, people: "invented", count: 12, seed }).names.map((n) => n.text);
    same(`groups ${family.key} ${culture} ${genre}`, run);
    if (family.key === "supernatural") assert.deepEqual(run(true, 1), [], `${culture}: no courts`);
  }
  assert.ok(runs > 5000, `${runs} runs`);
  assert.deepEqual(offered.slice(0, 10), [], `${offered.length} fantastic worlds offered`);
  assert.deepEqual(differ.slice(0, 15), [], `${differ.length} outputs change with fantasy on`);
});

test("fantasy is off: the tables hold no fantastic entry for these cultures", async () => {
  const bad: string[] = [];
  const walk = (value: unknown, where: string, keyed: boolean): void => {
    if (Array.isArray(value)) return value.forEach((v) => walk(v, where, keyed));
    if (!value || typeof value !== "object") return;
    const e = value as { h?: unknown; c?: unknown; culture?: unknown; w?: unknown; p?: unknown };
    // A word or a pattern: a weighting setting that also says `h` is not an entry.
    if (e.sty && (typeof e.w === "string" || typeof e.p === "string" || Array.isArray(e.p)) && (keyed || (typeof e.culture === "string" && KEYS.includes(e.culture)) || (Array.isArray(e.c) && e.c.some((c) => KEYS.includes(c as string))))) bad.push(`${where}: ${e.w ?? e.p}`);
    for (const [k, v] of Object.entries(value)) walk(v, `${where}/${k}`, keyed || KEYS.includes(k));
  };
  const { readdirSync, readFileSync } = await import("node:fs");
  for (const file of dataFiles().filter((f) => f.endsWith(".json"))) walk(JSON.parse(readFileSync(dataPath(file), "utf8")), file, false);
  assert.deepEqual(bad.slice(0, 15), [], `${bad.length} fantastic entries`);
});
