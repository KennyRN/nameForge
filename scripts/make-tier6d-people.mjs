// Second-tier tables brief 6c §B1: rewrites the people tables of Indian, Chinese, Japanese and Korean in packages/core/src/data/people.json (ordinary names lead, famous figures flagged and last, no gods), and writes a section of docs/people-tables.md. Content: scripts/tier6c/people-data.mjs. Idempotent.
// (older header follows)
// already there (Egyptian, Ethiopian, Bantu, West African) and updates `resolve`, and writes a section of docs/people-tables.md. Content: scripts/tier6b/people-data.mjs. Idempotent.
import { readFileSync, writeFileSync } from "node:fs";
import { AMERICAN, ANDEAN, AZTEC, MAYA, POLYNESIAN } from "./tier6d/people-data.mjs";
import { serialisePeople } from "./tier6a/peopleJson.mjs";

const FILE = new URL("../packages/core/src/data/people.json", import.meta.url);
const DOC = new URL("../docs/people-tables.md", import.meta.url);
const people = JSON.parse(readFileSync(FILE, "utf8"));
/** The first ten names by weight of each table before this rewrite (taken from commit 54a1050). */
const BEFORE = JSON.parse(readFileSync(new URL("./tier6d/people-before.json", import.meta.url), "utf8"));
const problems = [];

const weight = (i) => (i < 5 ? 10 : i < 10 ? 7 : i < 16 ? 5 : i < 24 ? 3 : 2);
function entries(list, { modern, recent, eras }) {
  return list.split("|").map((raw, i) => {
    const m = raw.match(/^([^^@]+)(?:\^([rs]))?(?:@(.+))?$/);
    if (!m) throw new Error(`bad entry ${raw}`);
    const [, name, flag = "", own] = m;
    let tag = "";
    if (modern) tag = i < 5 ? "ST MO" : recent?.has(name) ? "MO" : "ST";
    else if (eras) tag = eras;
    if (own) tag = own;
    return modern || eras || own ? [name, weight(i), flag, tag] : flag ? [name, weight(i), flag] : [name, weight(i)];
  });
}
/** A list with the recent names it lacks added at its end (a recent name is always in its list). */
const withRecent = (list, recent) => { const have = new Set(list.split("|").map((x) => x.replace(/[\^@].*/, ""))); return [list, ...(recent ?? "").split("|").filter((n) => n && !have.has(n))].join("|"); };
function table(def, period, historicEras) {
  const modern = period === "modern";
  const recentM = new Set((def.recentMale ?? "").split("|"));
  const recentF = new Set((def.recentFemale ?? "").split("|"));
  const t = {
    male: entries(withRecent(def.male, def.recentMale), { modern, recent: recentM, eras: modern ? undefined : historicEras }),
    female: entries(withRecent(def.female, def.recentFemale), { modern, recent: recentF, eras: modern ? undefined : historicEras }),
  };
  if (def.surnames) t.surnames = entries(def.surnames, {});
  t.regnalMale = def.regnalMale ? entries(def.regnalMale, {}) : undefined;
  t.regnalFemale = def.regnalFemale ? entries(def.regnalFemale, {}) : undefined;
  t.holy = def.holy ? entries(def.holy, {}) : undefined;
  if (modern) {
    t.recentMale = def.recentMale.split("|");
    t.recentFemale = def.recentFemale.split("|");
  }
  t.holyForms = def.holyForms;
  t.rulerForms = def.rulerForms;
  return t;
}
function check(culture, period, t) {
  const where = `${culture} ${period}`;
  for (const key of ["male", "female", "surnames", "regnalMale", "regnalFemale", "holy"]) {
    if (!t[key]) continue;
    const names = t[key].map((e) => e[0].toLowerCase());
    if (new Set(names).size !== names.length) problems.push(`${where} ${key}: a name twice`);
  }
  if (t.male.length < 30 || t.female.length < 30) problems.push(`${where}: ${t.male.length} male, ${t.female.length} female`);
  if (t.regnalMale.length < 8 || t.regnalFemale.length < 8) problems.push(`${where}: regnal lists short`);
  if (t.holy && t.holy.length < 12) problems.push(`${where}: ${t.holy.length} holy`);
  for (const key of ["male", "female"]) {
    const flagged = t[key].filter((e) => e[2] === "r");
    if (flagged.length * 5 > t[key].length) problems.push(`${where} ${key}: ${flagged.length} flagged of ${t[key].length}`);
    const w = flagged.reduce((a, e) => a + e[1], 0);
    if (w * 5 > t[key].reduce((a, e) => a + e[1], 0)) problems.push(`${where} ${key}: flagged weight over a fifth`);
  }
  const blocked = new Set(people.blocked.map((b) => b.toLowerCase()));
  for (const e of [...t.male, ...t.female]) if (blocked.has(e[0].toLowerCase())) problems.push(`${where}: ${e[0]} is a blocked full name`);
}

const NO_HOLY = ["polynesian", "andean"];
const before = {};
const built = {};
for (const [key, def] of Object.entries({ polynesian: POLYNESIAN, aztec: AZTEC, maya: MAYA, andean: ANDEAN, american: AMERICAN })) {
  built[key] = {};
  before[key] = {};
  for (const period of ["historic", "modern"]) {
    const old = people.cultures[key][period];
    before[key][period] = BEFORE[key][period];
    const t = table({ ...def[period] }, period, period === "historic" ? "" : undefined);
    // Kept as they are: the surnames, the forms of address and the ruler forms.
    if (!t.surnames && old.surnames) t.surnames = old.surnames;
    t.regnalMale ??= old.regnalMale;
    t.regnalFemale ??= old.regnalFemale;
    t.holy ??= old.holy;
    if (!t.holy) delete t.holy;
    if (old.saintOnly) t.saintOnly = old.saintOnly;
    t.holyForms = old.holyForms;
    // §17: no holy people in the two sensitive cultures, and no form of address for one.
    if (NO_HOLY.includes(key)) { delete t.holy; t.holyForms = []; }
    // §17: every regnal name is a real ruler's, the surviving older lists included.
    if (NO_HOLY.includes(key)) for (const list of ["regnalMale", "regnalFemale"]) t[list] = t[list].map(([name, w]) => [name, w, "r"]);
    t.rulerForms = old.rulerForms;
    built[key][period] = t;
    check(key, period, t);
  }
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
for (const [key, tables] of Object.entries(built)) for (const period of ["historic", "modern"]) people.cultures[key][period] = tables[period];
writeFileSync(FILE, serialisePeople(people));


const fmt = (e, withEras = false) => `${e[0]} (${e[1]}${withEras && e[3] ? `, ${e[3]}` : ""})${e[2] === "r" ? "ʳ" : e[2] === "s" ? "ˢ" : ""}`;
const lines = ["<!-- tier6d-people:start -->", "", "## Second-tier people tables, batch 6d (brief 6d §B1)", ""];
lines.push("Polynesian, Aztec, Maya, Andean and American, rewritten: ordinary attested names lead each list; rulers, generals and founders are flagged (ʳ) and held last, at a fifth or less; no god's name. Polynesian names keep each language's standard marks (Māori macrons, Hawaiian kahakō and the ʻokina), so the marked form is the one spelling. Spanish given names are written as the existing Spanish tables write them, without accents. The Aztec, Maya and Andean historic lists hold the native names with Spanish baptismal names tagged to the colonial eras (EM, ST). The American table covers the United States and Canada together (French-Canadian and other common Canadian given names and surnames added). **Needs a specialist's review:** the Polynesian lists (five languages), and the Aztec, Maya and Andean historic lists, especially the Nahuatl and Yucatec numeral-and-day-sign forms (the 260-day count, built from attested parts) and the Yucatec and Quechua given names; written from names I could stand behind, with no name invented to fill a gap. Written by `scripts/make-tier6d-people.mjs` from `scripts/tier6d/people-data.mjs`.", "");
for (const [key, label] of [["polynesian", "Polynesian"], ["aztec", "Aztec"], ["maya", "Maya"], ["andean", "Andean"], ["american", "American"]]) {
  lines.push(`### ${label}`, "");
  for (const period of ["historic", "modern"]) {
    const t = built[key][period];
    lines.push(`#### ${period}`, "", `**Before, first ten male:** ${before[key][period].male.join(", ")}`, "", `**After, first ten male:** ${t.male.slice(0, 10).map((e) => `${e[0]}:${e[1]}`).join(", ")}`, "", `**Before, first ten female:** ${before[key][period].female.join(", ")}`, "", `**After, first ten female:** ${t.female.slice(0, 10).map((e) => `${e[0]}:${e[1]}`).join(", ")}`, "");
    lines.push(`**Male given names** (${t.male.length}): ${t.male.map((e) => fmt(e, true)).join(", ")}`, "", `**Female given names** (${t.female.length}): ${t.female.map((e) => fmt(e, true)).join(", ")}`, "");
    lines.push(`**Regnal names, male:** ${t.regnalMale.map((e) => fmt(e)).join(", ")}`, "", `**Regnal names, female:** ${t.regnalFemale.map((e) => fmt(e)).join(", ")}`, "", ...(t.holy ? [`**Holy and wise:** ${t.holy.map((e) => fmt(e)).join(", ")}`, ""] : []));
  }
}
lines.push("<!-- tier6d-people:end -->", "");
let doc = readFileSync(DOC, "utf8");
const END = "<!-- tier6d-people:end -->";
const start = doc.indexOf("<!-- tier6d-people:start -->");
// Only this script's own section is replaced; whatever follows it stays.
const after = start >= 0 && doc.includes(END) ? doc.slice(doc.indexOf(END) + END.length).replace(/^\n+/, "") : "";
doc = (start >= 0 ? doc.slice(0, start) : doc).trimEnd() + "\n\n";
writeFileSync(DOC, doc + lines.join("\n").trimEnd() + "\n" + (after ? "\n" + after : ""));
console.log("wrote people tables for polynesian, aztec, maya, andean, american");
