// Pattern sweep over every module's default state, every culture it offers, seeds 1-3 (or --seeds), both people links.
//   npx tsx scripts/checks/sweep.ts [--seeds 1-3] [--samples 5]
// Prints a count and samples for each pattern, then fixed names that three or more cultures give at the same seed and module.
// A self-check, not a test: run it before a report and read what it prints. Add a pattern here when a review finds a new fault.
import "../../src/lensRosterSources";
import "../../src/fill/batch";
import "../../src/places/sources";
import { PHRASE_IN_NAME, PLURAL_GIVEN_S, PLURAL_THEN_SINGULAR, STACKED_POSSESSIVES, UNFINISHED_POSSESSIVE } from "../../src/grammarFix";
import { probeOfferedCultures, probeSpecs } from "../../tests/fixtures/lensOffersProbe";

const args = process.argv.slice(2);
const arg = (name: string, fallback: string) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : fallback; };
const range = (text: string) => text.split(",").flatMap((part) => { const [a, b] = part.split("-").map(Number); return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a]; });
const seeds = range(arg("seeds", "1-3"));
const samples = Number(arg("samples", "5"));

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
];
// settlementKit prints markdown (headings, list items, blank lines): only the name patterns apply to it.
const markdownSafe = new Set(["capitalised 'The' mid-name", "empty or spaced"]);
// The Indigenous local cultures with no people tables: their native names stay bracketed by rule (shared tables brief rule 4; fill.json stayBracketedFor), so a bracket is not a fault in theirs.
const staysBracketed = new Set(["arctic", "nw-coast", "na-woodlands", "sahul"]);
const ignoreRunTogether = /^(Mc|Mac|De|Di|Du|La|Le|Van|Von|Fitz|O)[A-Z]/;

const found: Record<string, string[]> = {};
const fixed: Record<string, Set<string>> = {};
for (const spec of probeSpecs()) {
  for (const culture of probeOfferedCultures(spec)) {
    for (const people of ["real", "generated"]) {
      const base: Record<string, unknown> = { ...spec.state(), [spec.culture]: culture };
      const state = "people" in base ? { ...base, people } : base;
      if (!("people" in base) && people === "generated") continue;
      for (const seed of seeds) {
        let names: string[] = [];
        try { names = spec.run(state, seed); } catch (error) { (found["run threw"] ??= []).push(`${spec.key}/${culture}: ${String(error).slice(0, 80)}`); continue; }
        for (const name of names) {
          for (const [label, re] of patterns) {
            const match = name.match(re);
            if (!match) continue;
            if (spec.key === "settlementKit" && markdownSafe.has(label)) continue;
            if (label === "bracket label" && staysBracketed.has(culture)) continue;
            if (label === "words run together" && ignoreRunTogether.test(match[0])) continue;
            (found[label] ??= []).push(`${spec.key}/${culture}/s${seed}: ${name}`);
          }
          if (people === "real") (fixed[`${spec.key}|${seed}|${name}`] ??= new Set()).add(culture);
        }
      }
    }
  }
}
for (const [label] of patterns) {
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
