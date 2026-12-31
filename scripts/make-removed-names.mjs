// Brief §17 item 8: names the owner has taken out of the people and settlement data. "Lalibela" reads as the real rock-hewn church town ("Lalibela's Town"), so no Ethiopian list holds it.
// Idempotent. Run after any script that rewrites these tables, then scripts/make-people-templates.mjs.
import { readFileSync, writeFileSync } from "node:fs";
import { serialisePeople } from "./tier6a/peopleJson.mjs";

const GONE = "Lalibela";
const FILE = new URL("../packages/core/src/data/people.json", import.meta.url);
const people = JSON.parse(readFileSync(FILE, "utf8"));
/** Where a list would fall below its minimum without the name, another takes its place and weight. */
const STAND_IN = { regnalMale: "Amda Seyon", holy: "Libanos" };
for (const table of Object.values(people.cultures.ethiopian)) {
  for (const [key, list] of Object.entries(table)) {
    if (!Array.isArray(list)) continue;
    table[key] = list.flatMap((e) => {
      if (!Array.isArray(e) || e[0] !== GONE) return [e];
      const other = STAND_IN[key];
      return other && !list.some((x) => x[0] === other) ? [[other, ...e.slice(1)]] : [];
    });
  }
}
writeFileSync(FILE, serialisePeople(people));

// The settlement names' kings: the one entry is cut from the text, so the file keeps its layout.
const WORLD = new URL("../scripts/tables/source/world-place-names.json", import.meta.url);
const world = readFileSync(WORLD, "utf8").split("\n").map((line) => (line.includes('"king": ["Dawit"') ? line.replace(new RegExp(`, "${GONE}(?:\\|[^"]*)?"`), "") : line)).join("\n");
writeFileSync(WORLD, world);

const DOC = new URL("../docs/people-tables.md", import.meta.url);
writeFileSync(DOC, readFileSync(DOC, "utf8").replace(new RegExp(`${GONE} \\(\\d+[^)]*\\)[ʳˢ]?, `, "g"), ""));
console.log("removed names written");
