// Pattern sweep over every module's default state, every culture it offers, seeds 1-3 (or --seeds), both people links.
//   npx tsx scripts/checks/sweep.ts [--seeds 1-3] [--samples 5] [--part 1/4] [--worlds steampunk[,dieselpunk]]
// Prints a count and samples for each pattern, then fixed names that three or more cultures give at the same seed and module.
// A self-check, not a test: run it before a report and read what it prints. Add a pattern here when a review finds a new fault.
import "../../packages/core/src/lensRosterSources";
import "../../packages/core/src/fill/batch";
import "../../packages/core/src/places/sources";
import { PHRASE_IN_NAME, PLURAL_GIVEN_S, pluralApostrophes, PLURAL_THEN_SINGULAR, STACKED_POSSESSIVES, UNFINISHED_POSSESSIVE } from "../../packages/core/src/grammarFix";
import { MODULES as TAGGED } from "../tables/tagging/evokers.mjs";
import { offeredExtras } from "../../packages/core/src/tableData";
import { ENGLISH_LAND, NOT_BRITISH_ANIMALS, PHRASE_AFTER_PREPOSITION, UNFINISHED_FILL, isBritish } from "../../packages/core/src/styleFaults";
import { probeOfferedCultures, probeSpecs } from "../../packages/core/tests/fixtures/lensOffersProbe";
import { STYLE_WORLDS, worldState } from "../../packages/core/tests/helpers/probeStates";
import lens from "../../packages/core/src/data/lens.json";

const args = process.argv.slice(2);
const arg = (name: string, fallback: string) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : fallback; };
const range = (text: string) => text.split(",").flatMap((part) => { const [a, b] = part.split("-").map(Number); return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a]; });
const seeds = range(arg("seeds", "1-3"));
const samples = Number(arg("samples", "5"));
// --worlds steampunk runs one variant alone (its label), for work on that world.
const worlds = arg("worlds", "");
// --part 2/4 runs every fourth module from the second, so that four runs at once share the work.
const [part, parts] = arg("part", "1/1").split("/").map(Number);

const patterns: [string, RegExp][] = [
  ["bracket label", /\[[a-z]+\]/],
  ["capitalised Beside", / Beside /],
  // Two possessives in one phrase, anywhere in the name ("Leo's Water Nymph's Vale"); "Pilgrims' Road to Saint Chad's Well" is two phrases.
  ["double possessive", STACKED_POSSESSIVES],
  ["plural noun given 's", PLURAL_GIVEN_S],
  ["unfinished possessive", UNFINISHED_POSSESSIVE],
  ["phrase name inside a name", PHRASE_IN_NAME],
  ["plural possessive before a singular one", PLURAL_THEN_SINGULAR],
  ["plural possessive (check by eye: surnames such as Davies's are right)", /ies's\b/],
  ["deity title owning a place", /\bof (They|He|She) Who\b/],
  ["words run together", /\b[A-Z][a-z]+[A-Z][a-z]+\b/],
  ["doubled word", /\b(\w+) \1\b/i],
  ["missing article after 'of' (check by eye: Year of Frost is right)", /\bof (Lake|Sky|Coast|Forest|Flood|Mountain|Sea|River|Hearth|Frost|Market|Moon|Sun)$/],
  ["capitalised 'The' mid-name", /. The /],
  ["empty or spaced", /^\s|\s$|\s{2,}|^$/],
  // Batch 7a-2: faults of the shared style layer. The last three apply by culture (below), and every pattern also runs on high fantasy.
  ["phrase name after a preposition", PHRASE_AFTER_PREPOSITION],
  ["name ending on an unfinished fill (of the Long)", UNFINISHED_FILL],
];
/** Faults that depend on the culture: English land words outside Britain, and other lands' animals inside it. Reported only for the high-fantasy pass, where the layer owns the fix. */
const byCulture: [string, (culture: string, name: string) => boolean][] = [
  ["English land word outside Britain and the Norse lands (high fantasy; check by eye)", (c, n) => !isBritish(c) && !["norse", "scandinavian"].includes(c) && ENGLISH_LAND.test(n)],
  ["English folklore being outside Britain and the Norse lands (high fantasy)", (c, n) => !isBritish(c) && !["norse", "scandinavian"].includes(c) && /\b(?:Pixi?e[sd]?|Brownie|Boggart|Hobgoblin|Kelpie|Selkie|Merrow)s?\b/.test(n)],
  ["other lands' animals in a British culture (high fantasy)", (c, n) => isBritish(c) && NOT_BRITISH_ANIMALS.test(n) && /Elephant|Zebra|Saiga|Antelope|Gazelle|Buffalo/.test(n)],
];
const variants: { label: string; extra: Record<string, unknown>; future?: boolean; world?: keyof typeof STYLE_WORLDS }[] = [
  { label: "", extra: {} },
  { label: " (high fantasy)", extra: { era: "MD", fantastic: true } },
  // §30.2: the tagged modules with their first two offered extras chosen (the dialect words of the evoking pools belong to the British group and the Norse lands only).
  { label: " (with extras)", extra: {} },
  // Batch 7b: the future's two worlds, in every module that has them.
  { label: " (space opera)", extra: { era: "IS", fantastic: true }, future: true },
  { label: " (science fiction)", extra: { era: "IS", fantastic: false }, future: true },
  // Batch 7c: steampunk, in every module that has it.
  { label: " (steampunk)", extra: {}, future: true, world: "steampunk" },
  // Batch 7d: the present day's and the near future's.
  ...(["contemporary-fantasy", "dieselpunk", "cyberpunk", "post-apocalyptic"] as const).map((world) => ({ label: ` (${world})`, extra: {}, future: true, world })),
];
// settlementKit prints markdown (headings, list items, blank lines): only the name patterns apply to it.
const markdownSafe = new Set(["capitalised 'The' mid-name", "empty or spaced"]);
// The Indigenous local cultures with no people tables: their native names stay bracketed by rule (shared tables brief rule 4; fill.json stayBracketedFor), so a bracket is not a fault in theirs.
const staysBracketed = new Set(["arctic", "nw-coast", "na-woodlands", "sahul"]);
const ignoreRunTogether = /^(Mc|Mac|De|Di|Du|La|Le|Van|Von|Fitz|O)[A-Z]/;

const ENGLISH_LAND_G = new RegExp(ENGLISH_LAND.source, "g");
const defaultLand: Record<string, Set<string>> = {};
const found: Record<string, string[]> = {};
/** A module's state in a future world: family B reads its genre, and realms names its eras in full. */
const futureOf = (key: string, base: object, extra: Record<string, unknown>): Record<string, unknown> => ({ ...extra, ...(key === "realms" ? { era: "interstellar" } : {}), ...("genre" in base ? { genre: "scifi" } : {}) });
/** The modules a world does not have; a court of spirits is not offered in the future either. */
const notOffered = (variant: { world?: string }, module: string): boolean =>
  variant.world ? module in ((lens.styleNotOffered as Record<string, Record<string, string>>)[variant.world] ?? {}) || (SHIPS.has(module) && variant.world !== "steampunk") : module === "supernaturalCourts";
/** The vessels choose their style in their own sentence, so their names are the same in every world: the passes above have them. */
const SHIPS = new Set(["ships", "aircraft", "landVehicles", "spacecraft"]);
const fixed: Record<string, Set<string>> = {};
for (const spec of probeSpecs().filter((_s, i) => i % parts === part - 1)) {
  for (const culture of probeOfferedCultures(spec)) {
    for (const people of ["real", "generated"]) {
      for (const variant of variants) {
      if (worlds && !worlds.split(",").some((w) => variant.label === ` (${w})`)) continue;
      const withExtras = variant.label === " (with extras)";
      if (withExtras && !(spec.key in TAGGED)) continue;
      const base: Record<string, unknown> = { ...spec.state(), [spec.culture]: culture, ...(variant.world ? worldState(spec.key, spec.state(), STYLE_WORLDS[variant.world]) : variant.future ? futureOf(spec.key, spec.state(), variant.extra) : variant.label && spec.family !== "B" && spec.key !== "realms" ? variant.extra : {}), ...(withExtras ? { extras: offeredExtras(spec.key).slice(0, 2) } : {}) };
      const state = "people" in base ? { ...base, people } : base;
      if (!("people" in base) && people === "generated") continue;
      if (variant.future && notOffered(variant, spec.key)) continue;
      if (variant.label && !variant.future && (spec.family === "B" || spec.key === "realms")) continue;
      for (const seed of seeds) {
        let names: string[] = [];
        try { names = spec.run(state, seed); } catch (error) { (found["run threw"] ??= []).push(`${spec.key}/${culture}: ${String(error).slice(0, 80)}`); continue; }
        for (const name of names) {
          if (!variant.label) { const w = name.match(ENGLISH_LAND_G); if (w) for (const x of w) (defaultLand[`${spec.key}|${culture}`] ??= new Set()).add(x); }
          // A word counts as a leak only if the culture's names at defaults do not already use it. General is the English default, and Parish and Shire are lands' own kinds.
          if (withExtras) { if (byCulture[0][1](culture, name) && culture !== "general" && (name.match(ENGLISH_LAND_G) ?? []).some((x) => !defaultLand[`${spec.key}|${culture}`]?.has(x) && !(spec.key === "lands" && /^(Parish|Shire)$/.test(x)))) (found["English land word outside Britain and the Norse lands (with extras)"] ??= []).push(`${spec.key}/${culture}/s${seed}: ${name}`); continue; }
          if (variant.label && !variant.future) for (const [label, test] of byCulture) if (test(culture, name)) (found[label] ??= []).push(`${spec.key}/${culture}/s${seed}: ${name}`);
          for (const [label, re] of patterns) {
            const match = name.match(re);
            if (!match) continue;
            if (label === "plural noun given 's" && pluralApostrophes(name) === name) continue; // a surname spelt like one
            if (spec.key === "settlementKit" && markdownSafe.has(label)) continue;
            if (label === "bracket label" && staysBracketed.has(culture)) continue;
            if (label === "words run together" && ignoreRunTogether.test(match[0])) continue;
            (found[`${label}${variant.label}`] ??= []).push(`${spec.key}/${culture}/s${seed}: ${name}`);
          }
          if (people === "real" && !variant.label) (fixed[`${spec.key}|${seed}|${name}`] ??= new Set()).add(culture);
        }
      }
      }
    }
  }
}
for (const label of [...patterns.map(([l]) => l), ...[" (high fantasy)", " (space opera)", " (science fiction)", " (steampunk)", " (contemporary-fantasy)", " (dieselpunk)", " (cyberpunk)", " (post-apocalyptic)"].flatMap((v) => patterns.map(([l]) => `${l}${v}`)), ...byCulture.map(([l]) => l), "English land word outside Britain and the Norse lands (with extras)"]) {
  const list = [...new Set(found[label] ?? [])];
  console.log(`${label}: ${list.length}`);
  for (const line of list.slice(0, samples)) console.log(`  ${line}`);
}
if (found["run threw"]) console.log(`run threw: ${found["run threw"].length}\n  ${found["run threw"].slice(0, samples).join("\n  ")}`);
const shared = Object.entries(fixed).filter(([, set]) => set.size >= 3 && !set.has("general"));
console.log(`names given by 3+ cultures at the same module and seed: ${shared.length}`);
const byModule: Record<string, number> = {};
for (const [key] of shared) byModule[key.split("|")[0]] = (byModule[key.split("|")[0]] ?? 0) + 1;
console.log("  by module:", JSON.stringify(byModule));
for (const [key, set] of shared.slice(0, samples)) console.log(`  ${key.split("|")[2]} (${key.split("|")[0]}): ${[...set].join(", ")}`);
