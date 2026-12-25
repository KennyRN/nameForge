// Brief §17: no real famous person and no holy person in a Polynesian or Andean name, for any culture key that maps to either, and none in their mystic orders.
import "../src/lensRosterSources";
import "../src/fill/batch";
import "../src/places/sources";
import { test } from "node:test";
import assert from "node:assert/strict";
import PEOPLE from "../src/data/people.json";
import { probeOfferedCultures, probeSpecs } from "./fixtures/lensOffersProbe";
import { generateGroupNames, GROUP_FAMILIES, groupSetting, typesInSetting } from "../src/groups/engine";
import { drawnPeopleTable as peopleTable } from "../src/people";
import { SACRED_WORDS } from "../src/saints";

const SENSITIVE = ["polynesian", "andean"] as const;
const KEYS = [...SENSITIVE, "hawaiian", "maori", "w-polynesian"];
/** The holy people the two cultures' lists held before §17, and the other famous figures the owner named. */
const FORMER = ["Te Kooti", "Te Whiti", "Rua Kenana", "Wiremu Rātana", "Papahurihia", "Titokowaru", "Kapihe", "Kamakau", "Haumata", "Guaman Poma", "Santacruz Pachacuti", "Titu Atauchi", "Wari Kuri", "Juan Santos", "Te Rauparaha", "Tupac Amaru", "Túpac Amaru", "Manco", "Kalakaua"];

type Row = [string, number, string?];
type Table = Record<"male" | "female" | "regnalMale" | "regnalFemale", Row[]> & { surnames?: Row[]; holy?: Row[]; holyForms: unknown[] };
const tables = SENSITIVE.flatMap((c) => Object.values((PEOPLE as unknown as { cultures: Record<string, Record<string, Table>> }).cultures[c]));
const all = tables.flatMap((t) => [...t.male, ...t.female, ...(t.surnames ?? []), ...t.regnalMale, ...t.regnalFemale]);
/** A name that is ordinary in any culture's given names ("Maria", "Cristina": a queen's and anyone's) is anyone's; the near future draws other cultures' names. */
const ordinary = new Set(Object.values((PEOPLE as unknown as { cultures: Record<string, Record<string, Table>> }).cultures).flatMap((periods) => Object.values(periods).flatMap((t) => [...t.male, ...t.female, ...(t.surnames ?? [])])).filter((e) => !e[2]?.includes("r")).map((e) => e[0]));
const FLAGGED = [...new Set([...all.filter((e) => e[2]?.includes("r")).map((e) => e[0]).filter((n) => !ordinary.has(n)), ...FORMER])];
const famous = new RegExp(`(?<!\\p{L})(?:${FLAGGED.join("|")})(?!\\p{L})`, "u");
const HOLY_FORM = /(?<!\p{L})(?:Prophet|Priest|Kahuna|Tohunga|the First Teacher|the Silent Master|the Wandering Sage|the Old Hermit) (?=\p{Lu}|\[)|(?:of the|the Wandering) (?:First Teacher|Silent Master|Sage River|Old Hermit)/u;

test("§17: every regnal name is flagged, there are no holy people or forms, and no fill's table holds a flagged name", () => {
  for (const t of tables) {
    assert.ok([...t.regnalMale, ...t.regnalFemale].every((e) => e[2] === "r"));
    assert.equal(t.holy, undefined);
    assert.deepEqual(t.holyForms, []);
  }
  for (const c of SENSITIVE) for (const period of ["historic", "modern"] as const) {
    const t = peopleTable(c, period)!;
    assert.ok([...t.male, ...t.female, ...(t.surnames ?? []), ...t.regnalMale, ...t.regnalFemale].every((e) => !e[2]?.includes("r")), `${c} ${period}`);
  }
  for (const name of ["Atahualpa", "Pachacuti", "Huayna Capac", "Kamehameha", "Liholiho", "Kalākaua", "Hongi Hika", "Taufaʻāhau", "Manco Inca"]) assert.ok(FLAGGED.includes(name), name);
});

test("§17: at seeds 1-40 no flagged name and no holy form appears in any Polynesian or Andean output", () => {
  const bad = new Set<string>();
  for (const spec of probeSpecs() as any[]) {
    if (spec.key === "peoplesTongues") continue; // the names are the writer's own
    const offered = probeOfferedCultures(spec) as string[];
    for (const culture of KEYS.filter((k) => offered.includes(k))) {
      const states: object[] = spec.key === "realms" ? ["ancient", "medieval", "earlyModern", "steamAge", "modern", "nearFuture", "interstellar"].map((era) => ({ era })) : spec.family === "B" ? ["fantasy", "steam", "modern", "scifi"].map((genre) => ({ genre })) : [{}, ...["AN", "MD", "EM", "ST", "MO", "NF", "IS"].map((era) => ({ era }))];
      for (const extra of states) for (const people of ["invented", "real"]) for (let seed = 1; seed <= 40; seed++) {
        let names: string[] = [];
        try { names = spec.run({ ...spec.state(), [spec.culture]: culture, count: 12, people, ...extra }, seed); } catch { continue; }
        for (const name of names) if (famous.test(name) || HOLY_FORM.test(name)) bad.add(`${spec.key} ${culture} ${JSON.stringify(extra)} ${people}: ${name}`);
      }
    }
  }
  assert.deepEqual([...bad].slice(0, 20), [], `${bad.size} faults`);
});

test("§17: Polynesian and Andean mystic orders draw no holy person, prophet or sacred word, and their lists stay full", () => {
  const family = GROUP_FAMILIES.find((f) => f.key === "mystic")!;
  for (const culture of KEYS) for (const genre of ["fantasy", "steam", "modern", "scifi"] as const) for (const type of [undefined, ...typesInSetting(family, groupSetting(genre, false)).map((t) => t.key)]) for (const people of ["invented", "real"] as const) for (let seed = 1; seed <= 10; seed++) {
    const names = generateGroupNames({ family: "mystic", type, culture, tradition: culture, genre, people, count: 12, seed }).names;
    assert.equal(names.length, 12, `${culture} ${genre} ${type ?? "any"} ${people} ${seed}`);
    for (const n of names) {
      assert.ok(!/\{holy[}:]/.test(n.shape), `${n.shape}: ${n.text}`);
      assert.ok(!SACRED_WORDS.test(n.text) && !/\bSaint/.test(n.text), `${culture} ${genre}: ${n.text}`);
    }
  }
});
