// Style tables brief, batch 7a-1 Part C: writes the table of every fantastic entry and its style tags (scripts/style7a/tags.json and docs/style-7a.md), and the count of each
// module's high-fantasy shapes, from the tags in packages/core/src/data/. apply-tags.mjs puts the tags there, by the rules of rules.mjs.
import { readFileSync, writeFileSync } from "node:fs";
import { animalEras, ANIMALS, ORDINARY, REAL } from "./retag.mjs";
import { FOLKLORE_5A, FOLKLORE_5B, ORDINARY_ADDED } from "./folklore.mjs";
import { ERAS, textOf } from "./rules.mjs";
import { content72, progress72 } from "./progress.mjs";
import { NEAR_COPIES } from "./content-land.mjs";
import { dataFiles, dataPath } from "../tables/source/index.mjs";

const STYLES = Object.fromEntries(JSON.parse(readFileSync(new URL("../../packages/core/src/data/lens.json", import.meta.url), "utf8")).styles.map((s) => [s.key, s.eras]));

const rows = [];
const walk = (o, file, path) => {
  if (Array.isArray(o)) return o.forEach((v, i) => walk(v, file, [...path, String(i)]));
  if (!o || typeof o !== "object") return;
  if (Array.isArray(o.sty)) rows.push({ file, path, entry: o });
  for (const [k, v] of Object.entries(o)) walk(v, file, [...path, k]);
};
for (const f of dataFiles()) walk(JSON.parse(readFileSync(new URL(`../../${dataPath(f)}`, import.meta.url), "utf8")), f, []);

const moduleOf = ({ file, path, entry }) => {
  if (typeof entry.module === "string") return entry.module;
  const at = path.indexOf("pools");
  if (at >= 0) return `${file.replace(".json", "")}: ${path[at + 1]}`;
  return `${file.replace(".json", "")}: ${path.slice(0, 2).filter((p) => !/^\d+$/.test(p)).join("/") || "entries"}`;
};

const byWord = new Map();
const counts = new Map();
for (const r of rows) {
  const tags = r.entry.sty;
  const module = moduleOf(r);
  for (const t of tags) counts.set(`${module}\t${t}`, (counts.get(`${module}\t${t}`) ?? 0) + 1);
  const key = `${textOf(r.entry)}\t${tags.join(", ")}`;
  const found = byWord.get(key) ?? { text: textOf(r.entry), tags, files: new Set(), n: 0 };
  found.files.add(r.file.replace(".json", ""));
  found.n++;
  byWord.set(key, found);
}
const list = [...byWord.values()].sort((a, b) => a.text.localeCompare(b.text, "en"));
const styles = Object.keys(STYLES).filter((s) => list.some((w) => w.tags.includes(s)));
const modules = [...new Set([...counts.keys()].map((k) => k.split("\t")[0]))].sort();
const total = (s) => rows.filter((r) => r.entry.sty.includes(s)).length;

// The recount: each module's high-fantasy shapes of the style's own (shared by every culture), and the fantastic shapes a culture has of its own (the 5c frames not counted).
const read = (f) => JSON.parse(readFileSync(new URL(`../../${dataPath(f)}`, import.meta.url), "utf8"));
const high = (list) => (list ?? []).filter((s) => s.sty?.includes("high-fantasy"));
const shapeCounts = new Map();
const shared = (module, list) => shapeCounts.set(module, { own: (shapeCounts.get(module)?.own ?? 0) + high(list).length });
for (const f of ["wilds.json", "waters.json", "places.json"]) for (const [module, kinds] of Object.entries(read(f).shapes)) if (Object.values(kinds).every(Array.isArray)) shared(module, Object.values(kinds).flat());
shared("routeNames", Object.values(read("route-names.json").shapes).flat());
shared("innNames", [...read("inn-names.json").fantastic, ...read("inn-names.json").eraShapes]);
shared("monumentNames", [...read("monument-names.json").eraShapes, ...Object.values(read("monument-names.json").kindShapes).flat()]);
shared("buildingNames", [...read("building-names.json").eraShapes, ...Object.values(read("building-names.json").kindShapes).flat()]);
for (const f of read("group-names.json").families) shared(f.section, f.types.flatMap((t) => t.shapes));
shared("moneyNames", read("money-names.json").shapes);
shared("deityNames", read("deity-names.json").shapes);
shared("eventNames", read("event-names.json").steampunk);
shared("streetNames", [...read("street-names.json").steampunkDistricts, ...read("street-names.json").fantasyDistricts, ...read("street-names.json").streets, ...read("street-names.json").squares]);
shared("arms, treasures and books (together)", read("named-things.json").shapes);
shared("calendars and sky (together)", read("time-sky.json").shapes);
const north = read("north5a.json");
const cultureBased = (module) => {
  const per = new Map();
  for (const s of [...north.wilds.cultureShapes, ...north.waters.cultureShapes, ...north.routes.cultureShapes.map((s) => ({ ...s, module: "routeNames" }))]) {
    if (s.module === module && s.sty?.includes("high-fantasy")) per.set(s.culture, (per.get(s.culture) ?? 0) + 1);
  }
  const n = [...per.values()].sort((a, b) => a - b);
  return n.length === 0 ? "0" : n[0] === n[n.length - 1] ? String(n[0]) : `${n[0]} to ${n[n.length - 1]}`;
};
const recount = [...shapeCounts].sort((a, b) => b[1].own - a[1].own || a[0].localeCompare(b[0], "en")).map(([m, c]) => `| ${m} | ${c.own} | ${cultureBased(m)} |`);
const cell = (t) => t.replace(/\|/g, "/");
const line = (w) => `| ${cell(w.text)} | ${w.tags.join(", ")} | ${w.n} | ${[...w.files].join(", ")} |`;
// The owner's decisions: every entry the first sorting was unsure of, in one of three groups.
const FIRST_UNSURE = JSON.parse(readFileSync(new URL("./unsure.json", import.meta.url), "utf8"));
const eraText = (eras) => (eras.length === ERAS.length ? "all eras" : eras.length === 1 ? eras[0] : `${eras[0]}-${eras[eras.length - 1]}`);
const folklore = FIRST_UNSURE.filter((w) => !NEAR_COPIES.some(([was]) => was === w)).filter((w) => !ORDINARY.has(w) && !REAL.has(w) && !(ANIMALS.has(w) && !list.some((r) => r.text === w)));
const newWords = [FOLKLORE_5A, FOLKLORE_5B].flatMap((t) => Object.entries(t).flatMap(([pool, by]) => Object.entries(by).map(([culture, words]) => `| ${culture} | ${pool} | ${words.map((w) => w.slice(0, -1)).join(", ")} |`))).sort();
const tagsOf = (w) => [...new Set(list.filter((r) => r.text === w).flatMap((r) => r.tags))].join(", ");

writeFileSync(new URL("./tags.json", import.meta.url), `${JSON.stringify(Object.fromEntries(list.map((w) => [w.text, w.tags])), null, 1)}\n`);
writeFileSync(
  new URL("../../docs/style-7a.md", import.meta.url),
  [
    "# Style tables, batch 7a-1: sorting the fantastic words",
    "",
    "Written by `scripts/style7a/sort.mjs`. The style tags are in the data: each fantastic entry of `packages/core/src/data/` names its styles in `sty` (put there by `scripts/style7a/apply-tags.mjs`), and only those styles draw it.",
    "",
    `${rows.length} entries carry style tags (${list.length} rows below, one for each word or pattern with its tags). An entry may count for more than one style. How they were sorted, first rule that fits:`,
    "",
    "1. Entries for the steam age only, and brass, aether and clockwork words: steampunk.",
    "2. Entries for the near future and interstellar eras only: space opera.",
    "3. Hauntings, witchcraft and the occult: high fantasy and contemporary fantasy.",
    "4. Everything else: high fantasy.",
    "",
    "One exception, the owner's decision: stars and space has only future eras, so its five fantastic shapes are tagged space opera. All five fill from `{mythBeast}`, whose words are high fantasy's, so none can be drawn until space opera has words for them.",
    "",
    "## Counts by style",
    "",
    "| Style | Entries |",
    "|---|---|",
    ...styles.map((s) => `| ${s} | ${total(s)} |`),
    "",
    "## Counts by module",
    "",
    `| Module or list | ${styles.join(" | ")} |`,
    `|---|${styles.map(() => "---|").join("")}`,
    ...modules.map((m) => `| ${m} | ${styles.map((s) => counts.get(`${m}\t${s}`) ?? 0).join(" | ")} |`),
    "",
    "## High fantasy's own shapes, recounted after Part C",
    "",
    "Target 4. **Style shapes** are high fantasy's own, shared by every culture: they carry the style route. A kind with fewer than four takes that fraction of the share (`lens.json` → `styleLayer.fullAt`), and the culture's patterns fill the rest. **Culture-based** shapes are a culture's own fantastic patterns, drawn on the culture route (the 5c frames are not counted). Modules not listed are not recounted here: see the 7a-2 progress section below and docs/coverage.md for what each module has now.",
    "",
    "| Module | Style shapes | Culture-based shapes (a culture) |",
    "|---|---|---|",
    ...recount,
    "",
    ...progress72(),
    ...content72(),
    "## The retagging (the owner's decisions)",
    "",
    `The first sorting was unsure of ${FIRST_UNSURE.length} rows. Each is in one of three groups. Ordinary words and real names are set in \`scripts/style7a/retag.mjs\`. Words tagged by mistake came mostly from one rule, in the 5a noun lists and the 5b lists of streets, inns, buildings and monuments: the ninth word of a list was made fantastic by its place. In the 5b lists a word is now fantastic only with its own mark (\`Elf Walk!\`).`,
    "",
    `### Ordinary kinds of thing, now realistic (${ORDINARY.size}), with their eras`,
    "",
    "| Word | Eras |",
    "|---|---|",
    ...[...ORDINARY].sort((a, b) => a[0].localeCompare(b[0], "en")).map(([w, eras]) => `| ${cell(w)} | ${eraText(eras)} |`),
    "",
    `### Real famous names, removed and added to the real-names list (${REAL.size})`,
    "",
    ...[...REAL].map((w) => `- ${w}`),
    "",
    `### Folklore, myth and invention, still fantastic (${folklore.length})`,
    "",
    "| Word or pattern | Tags |",
    "|---|---|",
    ...folklore.map((w) => `| ${cell(w)} | ${tagsOf(w)} |`),
    "",
    `### Real animals, now ordinary in streets, inns, buildings and monuments (${ANIMALS.size}), with their eras`,
    "",
    "Only mythic beings and animals named as spirits or gods stay fantastic (Blue Wolf, Fox Spirit, Lightning Bird, Wind Horse, Great Serpent).",
    "",
    "| Word | Eras |",
    "|---|---|",
    ...[...ANIMALS].sort((a, b) => a[0].localeCompare(b[0], "en")).map(([w, eras]) => `| ${cell(w)} | ${eraText(eras)} |`),
    "",
    "### Real animals, now ordinary in the landscape, sea, route and sacred-place lists",
    "",
    "A plain animal, alone or with a landscape word, and the real warrior orders. A name that makes the animal a spirit, ruler, parent or mythic being stays fantastic. All take every era, but the warrior orders' names, which take the ancient to early modern eras.",
    "",
    FIRST_UNSURE.concat(["Raven's Road"]).filter((w, i, all) => animalEras(w) && !ANIMALS.has(w) && all.indexOf(w) === i).sort().join(", ") + ".",
    "",
    "### New folklore words, for review",
    "",
    "Added where the retagging left a culture with fewer than three fantastic words in a module it had three or more in. All are plain English or words the tables already use: no loanword was added, so none was looked up.",
    "",
    "| Culture | List | New words |",
    "|---|---|---|",
    ...newWords,
    "",
    `**Italian lands:** ${ORDINARY_ADDED.nLandsShire.italian.map((e) => e.w).join(", ")} (ordinary, medieval to the steam age) takes the place of the removed Etruscan League. It is an English word, so no look-up was needed.`,
    "",
    "## Every row",
    "",
    "| Word or pattern | Tags | Entries | Files |",
    "|---|---|---|---|",
    ...list.map(line),
    "",
  ].join("\n"),
);
console.log(rows.length, "entries,", list.length, "rows,", ORDINARY.size, "ordinary", REAL.size, "real", folklore.length, "folklore", styles.map((s) => `${s} ${total(s)}`).join(", "));
