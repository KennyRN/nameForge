// Brief 6d fixes §3: the grammar sweep over every module the lens knows (`probeSpecs`, 45 modules: it had skipped the sacred places, the settlement kit, the peoples and tongues
// and the eight group families, among others) and every culture each offers, in every era the module reads, at seeds 1 to 3, with the people link on placeholders and on real.
// Every culture must be clean (the user approved re-recording the older cultures' baselines for it).
import { test } from "node:test";
import assert from "node:assert/strict";
import { sweepEveryModule } from "./helpers/everyModule";
import { generateSettlementNames } from "../src/settlement/names";
import { WORLD_CULTURES } from "../src/world/engine";
import { foreignGod } from "../src/sixD";
import { isBritish } from "../src/styleFaults";
import { STACKED_POSSESSIVES } from "../src/grammarFix";

const SPACE_MODULES = new Set(["starsSpace", "hyperspaceCharts", "spacecraft"]);
const BATCH = new Set(["aztec", "maya", "andean", "polynesian", "american"]);
const PATTERNS: Record<string, RegExp> = {
  // The lower-case rule of 6d A3, in every module: no capital "Beside" (the relation word is "near").
  beside: /\bBeside\b/,
  // A plural noun with an apostrophe and an s ("Peccaries's"); a surname such as Davies takes 's.
  pluralPossessive: /\b(?!(?:Davies|Alves|Goncalves|Menzies|Vries|Reeves|Graves|Eaves|Hodges|Ives)\b)[A-Z][a-z]*(?:ies|ves)'s\b/,
  // A deity title owning a place ("Sacred Stone of They Who Walk Beneath").
  titleOwner: /\b(?:of|at|from|to) (?:They Who|Those Who|He Who|She Who|the (?:Five|Seven|Nine|Three|Twelve|Many) Who|the [A-Z][a-z]+ Who)\b/,
  // A settlement name that is a phrase, inside another name ("Stela of On the Lake Cross", "Colony of Crossing to Yaxun").
  phraseInside: /\b(?:of|from|to) (?:Crossing to|Where |Place of |On the |In the |At the |Among |Beyond |Within |Mouth of )|\b(?:On|In|At) the [A-Z][a-z]+'s /,
  // A stray hyphen ("Frontier-League").
  hyphen: /\b(?:Frontier|Plains|Forest|Highland|Island|River|Coast|Lake|Hanse|Steadings|Marches|Mountain|Valley|Border|Free|Great|Old|New|Coastal|Northern|Southern|Eastern|Western)-(?:League|Alliance|Confederacy|Union|Realm|Republic|Kingdom|Territory|Domain|Province|Colony|Commonwealth|Domains|Realms)\b/,
  // Two possessives in one phrase, anywhere in the name ("Thomas's Crossing's Fur Stone", "Leo's Water Nymph's Vale"). A single plural possessive ("Fallen Soldiers' Stone") is right.
  doublePossessive: STACKED_POSSESSIVES,
  // A word said twice ("Saint Saint Basil Well", "the the Sacred Lake's City Watch", "the Valley Valley-Men"); some real names do say a word twice.
  doubledWord: /(?<![\p{L}\p{N}'’-])(?!(?:Bora|Pago|Wagga|Walla|Chan|Chitty|Bang|Baden)\b)(\p{L}+) \1(?![\p{L}\p{N}'’])/iu,
  // A common noun that ends a name after "of" without "the" ("Square of Moon", "The Gang of Market"); "Year of Frost" and "Year of Flood" are seasons, and stand.
  missingArticle: /\bof (?:Lake|Sky|Coast|Forest|Mountain|Sea|River|Hearth|Market|Moon|Sun)$/,
  // Leading, trailing or doubled spaces, or nothing at all ("Tavern of Quichicuauhtli "). The settlement kit prints markdown, with its own blank and indented lines.
  spaces: /^\s|\s$|\s{2,}|^$/,
};

/** Patterns that do not apply to the settlement kit's markdown lines. */
const NOT_IN_KIT = new Set(["spaces"]);

let result: { modules: string[]; runs: number; inBatch: Map<string, string[]>; outside: Map<string, number> } | undefined;
const sweep = () => {
  if (result) return result;
  const inBatch = new Map<string, string[]>();
  const outside = new Map<string, number>();
  const { modules, runs } = sweepEveryModule([1, 2, 3], (module, culture, text, era) => {
    // Real gods: another culture's god never stands in a culture's names. Vesta, Ceres and Helios are space names in the space modules and the near-future and interstellar eras only.
    // "Mercury" ends a newspaper's name: an ordinary newspaper word for the British cultures and American, and no other culture's paper has it (style tables brief §6.5, batch 7d).
    let checked = text;
    if (SPACE_MODULES.has(module) || ["NF", "IS", "scifi"].includes(era ?? "")) checked = checked.replace(/\b(?:Vesta|Ceres|Helios)\b/g, " ");
    if (module === "bookNames" && (isBritish(culture) || culture === "american")) checked = checked.replace(/\bMercury(?= and Sentinel$|$)/, " ");
    if (foreignGod(checked, culture)) {
      const list = inBatch.get("anotherCulturesGod") ?? [];
      inBatch.set("anotherCulturesGod", list);
      if (list.length < 8) list.push(`${module} ${culture}: ${text}`);
    }
    for (const [key, re] of Object.entries(PATTERNS)) {
      if (!re.test(text) || (module === "settlementKit" && NOT_IN_KIT.has(key))) continue;
      const list = inBatch.get(key) ?? [];
      inBatch.set(key, list);
      if (list.length < 8 && !list.includes(`${module} ${culture}: ${text}`)) list.push(`${module} ${culture}: ${text}`);
    }
  });
  return (result = { modules, runs, inBatch, outside });
};

test("grammar, every module: the sweep reaches every module the lens knows", () => {
  const { modules, runs } = sweep();
  for (const m of ["sacredPlaces", "settlementKit", "peoplesTongues", "mysticOrders", "tradeGuilds", "supernaturalCourts", "armsNames", "bookNames", "starsSpace"]) assert.ok(modules.includes(m), m);
  assert.ok(modules.length >= 45, `${modules.length} modules`);
  assert.ok(runs > 40000, `${runs} runs`);
});

for (const key of [...Object.keys(PATTERNS), "anotherCulturesGod"]) {
  test(`grammar, every module: no ${key} in any culture`, () => {
    assert.deepEqual(sweep().inBatch.get(key) ?? [], []);
  });
}

test("grammar: no calendar day sign in a settlement name of the five cultures, in any era", () => {
  const DAY = /\b(?:Cipactli|Ehecatl|Calli|Cuetzpalin|Coatl|Miquiztli|Mazatl|Tochtli|Atl|Itzcuintli|Itzcuin|Ozomatli|Malinalli|Acatl|Ocelotl|Cuauhtli|Cozcacuauhtli|Ollin|Tecpatl|Quiahuitl|Xochitl|Matlactli|Imix|Akbal|Chikchan|Kimi|Manik|Lamat|Muluk|Chuwen|Kaban|Etznab|Kawak)\b/;
  const bad: string[] = [];
  for (const culture of WORLD_CULTURES.filter((c) => BATCH.has(c.id))) {
    for (const era of culture.eras) for (const size of ["any", "village", "city"] as const) for (let seed = 1; seed <= 4; seed++) {
      for (const n of generateSettlementNames({ setting: "native", culture: culture.id, era: era.id, size, count: 20, seed, people: "invented" } as never).names) if (DAY.test(n.text)) bad.push(`${culture.id} ${era.id}: ${n.text}`);
    }
  }
  assert.deepEqual([...new Set(bad)].slice(0, 10), []);
});
