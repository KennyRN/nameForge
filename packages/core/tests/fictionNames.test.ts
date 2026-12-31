// Style tables brief §5.4 and §7: no fixed name or fill in the data is a famous invented race, place, ship, faction, planet or thing.
// @ts-expect-error: a plain script
import { dataFiles, dataPath } from "../../../scripts/tables/source/index.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FICTION_NAMES } from "../src/realPlaces";

const norm = (s: string): string => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[’]/g, "'").toLowerCase().trim().replace(/^the\s+/, "");
const FICTION = new Set(FICTION_NAMES.map(norm));
const PHRASES = [...FICTION].filter((f) => f.includes(" ")).map((f) => new RegExp(`(?<![a-z])${f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z])`));
/** Notes, and the lists of what no name may be. */
const NOT_NAMES = new Set(["$comment", "_about", "about", "note", "comment", "guide", "description", "desc", "safeguards", "sources", "block", "blocked", "banned", "flag"]);

test("§5.4: the fiction list holds at least 150 names, once each", () => {
  assert.ok(FICTION.size >= 150, `${FICTION.size}`);
  assert.equal(FICTION.size, FICTION_NAMES.length);
});

test("§5.4: no fixed name or fill, as a whole entry or as a phrase inside one, is on the fiction list", () => {
  const bad = new Set<string>();
  let seen = 0;
  const walk = (value: unknown, where: string): void => {
    if (typeof value === "string") {
      // A word list may be written "a|b", and an entry may carry its plural after "~".
      for (const part of value.split("|")) {
        const name = norm(part.split("~")[0]);
        seen++;
        if (FICTION.has(name) || (part.length < 120 && PHRASES.some((re) => re.test(name)))) bad.add(`${where}: ${part}`);
      }
    } else if (Array.isArray(value)) value.forEach((v) => walk(v, where));
    else if (value && typeof value === "object") for (const [key, v] of Object.entries(value)) if (!NOT_NAMES.has(key)) walk(v, `${where}/${key}`);
  };
  for (const file of dataFiles().filter((f) => f.endsWith(".json") && f !== "real-places.json")) walk(JSON.parse(readFileSync(dataPath(file), "utf8")), file);
  assert.ok(seen > 100000, `${seen} strings`);
  assert.deepEqual([...bad].slice(0, 20), [], `${bad.size} names from fiction`);
});
