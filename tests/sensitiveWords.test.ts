// Brief §16: the sensitive gate for words. No sacred word in a Polynesian or Andean name, in any module and any era.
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
      const states: [string, object][] = spec.key === "realms" ? ["ancient", "medieval", "earlyModern", "modern", "nearFuture", "interstellar"].map((e) => [e, { era: e }]) : spec.family === "B" ? ["fantasy", "modern", "scifi"].map((g) => [g, { genre: g }]) : ["AN", "MD", "EM", "ST", "MO", "NF", "IS"].map((e) => [e, { era: e }]);
      for (const [label, extra] of states) {
        const era = ({ ancient: "AN", medieval: "MD", earlyModern: "EM", modern: "MO", nearFuture: "NF", interstellar: "IS", fantasy: "MD", scifi: "IS" } as Record<string, string>)[label] ?? label;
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
  for (const culture of KEYS) for (const family of GROUP_FAMILIES) for (const genre of ["fantasy", "modern", "scifi"]) for (const type of typesInSetting(family, groupSetting(genre as never, false))) for (const seed of [1, 2, 3]) {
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
