// Brief 8 §49: present-day words (motorways, airports, solar farms, package holidays) belong to the modern era and later, never to the steam age or before.
// @ts-expect-error: a plain script
import { dataPath } from "../../../scripts/tables/source/index.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { isPresentDay } from "../../../scripts/tables/presentDay.mjs";

const read = (file: string) => JSON.parse(readFileSync(dataPath(`${file}.json`), "utf8"));
const EARLIER = ["AN", "MD", "EM", "ST"];
const isEarlier = (eras: string[] | undefined) => (eras ?? []).some((e) => EARLIER.includes(e));

test("the rule knows a present-day word from one the steam age had", () => {
  for (const w of ["Solar Plain", "Container Terminal", "Radio Hill", "Motorway", "Ski Bay", "Airport Shrine", "Heritage Combe", "Highway Valley"]) assert.ok(isPresentDay(w), w);
  for (const w of ["Railway Valley", "Telegraph Hill", "Tourist Falls", "Oil Field", "Highway", "Skippers' Inn", "Yacht Bay", "Pylon", "Hill-Station Road", "Caravan Stop"]) assert.ok(!isPresentDay(w), w);
  assert.ok(isPresentDay("Commune Hill", ["chinese"]) && !isPresentDay("Commune", ["french"]));
  assert.ok(isPresentDay("National Park", ["welsh"]) && !isPresentDay("National Park", ["american"]));
  assert.ok(isPresentDay("Ski Peak", ["norse"]) && !isPresentDay("Ski Glade", ["norse"]));
});

test("no word of the tables is of the present day and of the steam age or before", () => {
  const rows = read("tables/words").words as { forms: { sg?: string }; c?: string[]; e?: string[] }[];
  const wrong = rows.filter((r) => isEarlier(r.e) && isPresentDay(r.forms.sg ?? "", r.c)).map((r) => `${r.forms.sg} (${r.c ?? "any"}: ${r.e})`);
  assert.deepEqual(wrong, []);
});

test("no batch list or settlement pool gives a present-day word an era before the modern one", () => {
  const wrong: string[] = [];
  for (const [file, pools] of [["north5a", read("north5a").vocab.pools], ["north5b", read("north5b").vocab.pools], ["settlement-vocab", read("settlement-vocab").pools]]) {
    for (const [pool, value] of Object.entries<any>(pools)) {
      for (const x of value.entries ?? []) if (isEarlier(x.e) && isPresentDay(x.w, x.c)) wrong.push(`${file} ${pool}: ${x.w} (${x.c ?? "any"}: ${x.e})`);
    }
  }
  assert.deepEqual(wrong, []);
});

test("no settlement era that reaches back before the modern one draws a present-day word", () => {
  const eras = read("lens").mappings.eras.world as Record<string, string[]>;
  const wrong: string[] = [];
  // A rest stop is a stop for rest in any era, and is so in the Mongol relays.
  const plain = new Set(["Rest Stop"]);
  for (const file of ["north5b", "tier6a", "tier6b", "tier6c", "tier6d"]) {
    const s = read(file).settlement;
    const cultures = [...s.cultures.map((c: any) => [c.id, c.lists, c.eras]), ...Object.entries<any>(s.newEras ?? {}).map(([id, list]) => [id, {}, list])];
    for (const [id, shared, list] of cultures) {
      for (const era of list) {
        if (!isEarlier(eras[`${id}:${era.id}`])) continue;
        const lists = { ...shared, ...(era.lists ?? {}) } as Record<string, string[]>;
        for (const [text] of era.templates as [string, number][]) {
          const words = [text, ...[...text.matchAll(/\{(\w+)/g)].flatMap((m) => lists[m[1]] ?? [])];
          for (const w of words) if (isPresentDay(w, [id]) && !plain.has(w)) wrong.push(`${id}:${era.id} ${w}`);
        }
      }
    }
  }
  assert.deepEqual([...new Set(wrong)], []);
});
