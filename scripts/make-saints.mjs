// Second-tier tables brief §16: writes the saint lists (scripts/saints/data.mjs) into packages/core/src/data/people.json under `saints`, takes away the old "holy" tables of the
// four cultures whose saint list replaces them, and writes the lists into docs/people-tables.md. Idempotent.
import { readFileSync, writeFileSync } from "node:fs";
import { CLAIMS, COLONIAL_BASE, COLONIAL_REGIONAL, COLONIAL_UNIVERSAL, LISTS, MIXES, UNIVERSAL } from "./saints/data.mjs";
import { BYZANTINE_ANCIENT, CHECKS } from "./saints/sources.mjs";
import { serialisePeople } from "./tier6a/peopleJson.mjs";

const FILE = new URL("../packages/core/src/data/people.json", import.meta.url);
const DOC = new URL("../docs/people-tables.md", import.meta.url);
const people = JSON.parse(readFileSync(FILE, "utf8"));
/** The saint list is the one source for these: no "holy" table of their own. */
const REPLACED = ["egyptian", "aztec", "maya", "andean"];
for (const c of REPLACED) for (const table of Object.values(people.cultures[c])) { delete table.holy; delete table.saintOnly; }
/** Saints (and one Marian title's bearer) named in the "holy" tables of cultures that name no saints: never drawn from those tables. */
const NOT_THEIRS = {
  roman: ["Peter", "Paul", "Sebastian", "Lawrence", "Clement", "Cyprian", "Ambrose", "Jerome", "Benedict", "Gregory", "Cecilia", "Agnes"],
  byzantine: ["Nicholas", "Basil", "Gregory", "Athanasius", "Demetrius", "George", "Spyridon", "Helena", "Catherine", "Barbara", "Photini", "Chrysostom", "Nektarios", "Porphyrios", "Paisios", "Silouan"],
  bantu: ["Charles Lwanga", "Kizito", "Joseph Mukasa", "Matthias Mulumba", "Noe Mawaggali", "Anatoli Kiriggwajjo", "Andrew Kaggwa"],
  polynesian: ["Damien", "Marianne"],
  american: ["Elizabeth Seton", "Katharine Drexel", "Frances Cabrini", "John Neumann"],
};

people.saints = {
  _about: "Brief §16: one list of real saints for each culture that names saints, written by scripts/make-saints.mjs (content: scripts/saints/data.mjs). A row is [name, weight, first era, '?' when not confirmed]. Which eras a culture names saints in is lens.json saintEras. Drafts.",
  universal: UNIVERSAL,
  colonialUniversal: COLONIAL_UNIVERSAL,
  claims: CLAIMS,
  mixes: MIXES,
  lists: LISTS,
  colonialBase: COLONIAL_BASE,
  colonialRegional: COLONIAL_REGIONAL,
  notOtherCultures: [...new Set(Object.values(NOT_THEIRS).flat())],
  sources: [...CHECKS, ...BYZANTINE_ANCIENT.map(([name, source]) => [name, "AN", "cult before about 500", source])],
};
writeFileSync(FILE, serialisePeople(people));

const ERAS = ["AN", "MD", "EM", "ST", "MO"];
const lines = ["## Saint lists (brief §16): drafts", "", "Every list below is a draft. A name is followed by the first era in which a place could be named for the saint (beatification or an established local cult). **U** marks a universal saint (together at most half of the culture's saint weight); **C** marks a universal saint the culture claims as its own, counted as local; **flagged** names are not confirmed, are never drawn and do not count towards twenty.", ""];
const label = (culture, row, colonial) => {
  const uni = (colonial ? COLONIAL_UNIVERSAL : UNIVERSAL).includes(row[0]);
  const claimed = !colonial && (CLAIMS[culture] ?? []).includes(row[0]);
  const marks = [claimed ? "C" : uni ? "U" : "", row[3] ? "flagged" : ""].filter(Boolean).join(", ");
  return `${row[0]} ${row[2]}${marks ? ` (${marks})` : ""}`;
};
const section = (culture, rows, colonial = false) => {
  const counted = ERAS.map((e) => [e, rows.filter((r) => !r[3] && ERAS.indexOf(r[2]) <= ERAS.indexOf(e)).length]).filter(([, n]) => n > 0);
  lines.push(`### ${culture}`, "", `Counted names by era: ${counted.map(([e, n]) => `${e} ${n}`).join(", ")}.`, "", rows.map((r) => label(culture, r, colonial)).join("; ") + ".", "");
};
for (const [culture, rows] of Object.entries(LISTS)) section(culture, rows);
lines.push("### New Spain and Peru: the shared base", "", COLONIAL_BASE.map((r) => label("base", r, true)).join("; ") + ".", "");
for (const [culture, rows] of Object.entries(COLONIAL_REGIONAL)) {
  section(`${culture} (the base and these)`, [...COLONIAL_BASE, ...rows], true);
}
lines.push("### Checks", "", "Looked up by the saint's name only.", "");
for (const [name, era, what, source] of CHECKS) lines.push(`- ${name} (${era}): ${what}. ${source}`);
lines.push("", `Ancient Byzantine saints, early cult checked one by one: ${BYZANTINE_ANCIENT.map(([n, s]) => `${n} (${s})`).join("; ")}.`, "", "Not looked up: names whose era tag is far from a boundary and which are well attested.", "");

const MARK = "<!-- saints:start -->";
const END = "<!-- saints:end -->";
let doc = readFileSync(DOC, "utf8");
const block = `${MARK}\n${lines.join("\n")}\n${END}`;
doc = doc.includes(MARK) ? doc.slice(0, doc.indexOf(MARK)) + block + doc.slice(doc.indexOf(END) + END.length) : `${doc.trimEnd()}\n\n${block}\n`;
writeFileSync(DOC, doc);
console.log("saints written");
