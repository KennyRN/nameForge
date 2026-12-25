// Brief 8 §47, §48: the lands of continental Europe take no English shire or hundred, and a ruling family of the six cultures that read General's tables is one of its own.
import "../src/lensRosterSources";
import "../src/places/sources";
import { test } from "node:test";
import assert from "node:assert/strict";
import { generateAny } from "./helpers/generate";
import { generateRealmNames } from "../src/realms/engine";
import groups from "../src/data/group-names.json";

const LANDS = ["roman", "slavic", "french", "dutch", "italian", "spanish", "portuguese", "iberian", "greek", "byzantine", "greek-byzantine"];
type Named = { names: { text: string; shape: string }[] };
const lands = (culture: string, kind: string | undefined, era: string, seed: number, fantastic: boolean, where: string): Named =>
  generateAny({ module: "lands", culture, era, where, fantastic, people: "real", count: 20, seed, extras: [], ...(kind ? { kind } : {}) } as never) as never;

test("lands: no Shire in the European cultures, whose own words stand in its place", () => {
  for (const culture of LANDS) {
    let own = 0;
    for (const era of ["AN", "MD", "EM", "ST", "MO"]) for (const fantastic of [false, true]) for (const where of ["home", "new", "settled"]) for (const kind of ["shire", undefined]) for (const n of lands(culture, kind, era, 5, fantastic, where).names) {
      assert.doesNotMatch(n.text, /shires?\b/i, `${culture} ${era} ${where}: ${n.text}`);
      if (/\{nLandsShire\}/.test(n.shape)) own++;
    }
    assert.ok(own > 0, culture);
  }
});

test("lands: no Hundred in the European cultures, of a town, of the parish list or of a realm (brief 8 §48)", () => {
  for (const culture of LANDS) for (const era of ["AN", "MD", "EM", "ST", "MO"]) for (const fantastic of [false, true]) for (const where of ["home", "new", "settled"]) for (const kind of ["shire", undefined]) for (const seed of [1, 2]) for (const n of lands(culture, kind, era, seed, fantastic, where).names)
    assert.doesNotMatch(n.text, /\bHundred(?!-)\b/, `${culture} ${era} ${where}: ${n.text}`);
});

test("lands: the English, Welsh and Nordic lands keep the Hundred", () => {
  for (const culture of ["general", "norman-british", "anglo-saxon", "welsh", "scandinavian"]) {
    const names = [1, 2, 3, 4, 5, 6].flatMap((seed) => lands(culture, "shire", "MD", seed, false, "home").names);
    assert.ok(names.some((n) => /\bHundred\b/.test(n.text)), culture);
  }
});

test("lands: Britain, and the German and Nordic lands whose own word is rendered so, keep the Shire", () => {
  for (const culture of ["general", "norman-british", "anglo-saxon", "welsh", "german", "norse", "scandinavian"]) {
    const names = [1, 2, 3].flatMap((seed) => lands(culture, "shire", "MD", seed, false, "home").names);
    assert.ok(names.some((n) => /shire\b/i.test(n.text)), culture);
  }
});

test("realms: an invented ruling family of the six cultures is never one of the English houses", () => {
  const houses = (groups as unknown as { lists: { house: { w: string }[] } }).lists.house.map((h) => h.w);
  const english = new RegExp(`\\b(?:${houses.join("|")})s?\\b`);
  for (const culture of ["german", "french", "dutch", "italian", "spanish", "portuguese", "iberian"]) for (const era of ["ancient", "medieval", "modern"]) for (let seed = 1; seed <= 5; seed++)
    for (const n of generateRealmNames({ culture, era, people: "invented", namedFor: "dynasty", signature: false, count: 12, seed } as never).names) {
      assert.doesNotMatch(n.text, english, `${culture} ${era}: ${n.text}`);
      assert.doesNotMatch(n.text, /\[/, `${culture} ${era}: ${n.text}`);
    }
});
