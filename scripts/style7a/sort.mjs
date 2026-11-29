// Style tables brief, batch 7a-1 Part C: sorts every entry tagged `h: true` into the styles of lens.json, by what the entry is. This run writes the table only
// (scripts/style7a/tags.json and docs/style-7a.md); it changes no data. The tags go into src/data/ with the shared style layer, which is what reads them.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { animalEras, ANIMALS, ORDINARY, REAL } from "./retag.mjs";
import { FOLKLORE_5A, FOLKLORE_5B, ORDINARY_ADDED } from "./folklore.mjs";

const DATA = new URL("../../src/data/", import.meta.url);
const STYLES = Object.fromEntries(JSON.parse(readFileSync(new URL("lens.json", DATA), "utf8")).styles.map((s) => [s.key, s.eras]));
const ERAS = ["AN", "MD", "EM", "ST", "MO", "NF", "IS"];

const word = (w) => new RegExp(`(?<![\\p{L}])(?:${w})`, "iu");
/** Brass, aether and clockwork. */
const STEAM = word("aether|brass |clockwork|cog\\b|cog alley|gear|airship|gaslight|gasometer|gasworks|orrery|difference engine|engine |piston|pneumatic|smog|boiler yard|steam|steampunk|exhibition|glass exhibition");
/** Hauntings, witchcraft and the occult: at home in a modern city as well as in an epic. */
const URBAN = word("ghost|haunt|phantom|witch|hag\\b|hag's|coven|vampire|werewolf|revenant|wight|curse|crystal ball|pentacle|ley line|black dog|black shuck|banshee|boggart|walking dead|mummy|weeping woman|white lady|hellhound|poltergeist");
/** Creatures, peoples, places and powers that are plainly epic or mythic. */
const EPIC = word("dragon|wyrm|wyvern|griffin|phoenix|unicorn|basilisk|sphinx|simurgh|roc\\b|elf|elves|erlking|fairy|fair folk|fey\\b|faun|satyr|centaur|nymph|nixie|nix's|naiad|neraid|siren|triton|mermaid|merrow|selkie|kelpie|kraken|giant|troll|goblin|gnome|dwarf|kobold|knocker|brownie|hob\\b|hob's|hobman|pisky|piskies|pixie|pooka|leprechaun|sidhe|imp\\b|djinn|marid|afrit|ghoul|peri\\b|peri's|demon|rakshasa|yaksha|apsara|naga|oni\\b|oni's|kylin|nine-tailed|fox spirit|immortal|titan|valkyrie|valhalla|fenrir|grendel|lamia|spirit|enchant|drowned|sunken|lost |hidden|vanishing|floating island|under the hill|otherworld|underworld|serpent|monster|water horse|water bull|will-o|wild hunt|green man|old gods|horned god|goddess|god's|maiden|queen|sleeping|wizard|enchantress|druid|rune|spell|wand\\b|moonsilver|elf-|dwarf-|dragon-|star-iron|orichalc|lyonnesse|ys\\b|isle of|land of the|stone guardian|treasure guardian|trickster|warrior|wolf mother|zar\\b|zar's|obsidian|feather|unicorn hair");

const rows = [];
const walk = (o, file, path) => {
  if (Array.isArray(o)) return o.forEach((v, i) => walk(v, file, [...path, String(i)]));
  if (!o || typeof o !== "object") return;
  if (o.h === true) rows.push({ file, path, entry: o });
  for (const [k, v] of Object.entries(o)) walk(v, file, [...path, k]);
};
for (const f of readdirSync(DATA).filter((f) => f.endsWith(".json")).sort()) walk(JSON.parse(readFileSync(new URL(f, DATA), "utf8")), f, []);

const said = (x) => (typeof x === "string" ? x : x && typeof x === "object" ? [x.w, x.p].find((v) => typeof v === "string") ?? "" : "");
const textOf = (e) => [e.w, e.p, e.k, e.key].map((x) => (Array.isArray(x) ? x.map(said).filter(Boolean).join(" / ") : x)).find((x) => typeof x === "string" && x !== "") ?? "(unnamed)";
const erasOf = (e) => (Array.isArray(e.e) ? e.e : typeof e.e === "string" && ERAS.includes(e.e) ? [e.e] : undefined);

function sort(e) {
  const text = textOf(e);
  const eras = erasOf(e);
  const only = (list) => eras && eras.every((x) => list.includes(x));
  if (only(["ST"]) || STEAM.test(text)) return { tags: ["steampunk"] };
  if (only(["NF", "IS"])) return { tags: ["space-opera"] };
  const urban = URBAN.test(text);
  const tags = urban ? ["high-fantasy", "contemporary-fantasy"] : ["high-fantasy"];
  // A style whose eras an entry never reaches can't draw it.
  const fits = tags.filter((s) => !eras || eras.some((x) => STYLES[s].includes(x)));
  return { tags: fits.length > 0 ? fits : ["high-fantasy"], unsure: !urban && !EPIC.test(text) };
}

const moduleOf = ({ file, path, entry }) => {
  if (typeof entry.module === "string") return entry.module;
  const at = path.indexOf("pools");
  if (at >= 0) return `${file.replace(".json", "")}: ${path[at + 1]}`;
  return `${file.replace(".json", "")}: ${path.slice(0, 2).filter((p) => !/^\d+$/.test(p)).join("/") || "entries"}`;
};

const byWord = new Map();
const counts = new Map();
for (const r of rows) {
  const { tags, unsure } = sort(r.entry);
  const module = moduleOf(r);
  for (const t of tags) counts.set(`${module}\t${t}`, (counts.get(`${module}\t${t}`) ?? 0) + 1);
  const key = `${textOf(r.entry)}\t${tags.join(", ")}`;
  const found = byWord.get(key) ?? { text: textOf(r.entry), tags, unsure: !!unsure, files: new Set(), n: 0 };
  found.files.add(r.file.replace(".json", ""));
  found.n++;
  byWord.set(key, found);
}
const list = [...byWord.values()].sort((a, b) => a.text.localeCompare(b.text, "en"));
const styles = Object.keys(STYLES).filter((s) => list.some((w) => w.tags.includes(s)));
const modules = [...new Set([...counts.keys()].map((k) => k.split("\t")[0]))].sort();
const total = (s) => rows.filter((r) => sort(r.entry).tags.includes(s)).length;
const cell = (t) => t.replace(/\|/g, "/");
const line = (w) => `| ${cell(w.text)} | ${w.tags.join(", ")} | ${w.n} | ${[...w.files].join(", ")} |`;
// The owner's decisions: every entry the first sorting was unsure of, in one of three groups.
const FIRST_UNSURE = JSON.parse(readFileSync(new URL("./unsure.json", import.meta.url), "utf8"));
const eraText = (eras) => (eras.length === ERAS.length ? "all eras" : eras.length === 1 ? eras[0] : `${eras[0]}-${eras[eras.length - 1]}`);
const folklore = FIRST_UNSURE.filter((w) => !ORDINARY.has(w) && !REAL.has(w) && !(ANIMALS.has(w) && !list.some((r) => r.text === w)));
const newWords = [FOLKLORE_5A, FOLKLORE_5B].flatMap((t) => Object.entries(t).flatMap(([pool, by]) => Object.entries(by).map(([culture, words]) => `| ${culture} | ${pool} | ${words.map((w) => w.slice(0, -1)).join(", ")} |`))).sort();
const tagsOf = (w) => [...new Set(list.filter((r) => r.text === w).flatMap((r) => r.tags))].join(", ");

writeFileSync(new URL("./tags.json", import.meta.url), `${JSON.stringify(Object.fromEntries(list.map((w) => [w.text, w.tags])), null, 1)}\n`);
writeFileSync(
  new URL("../../docs/style-7a.md", import.meta.url),
  [
    "# Style tables, batch 7a-1: sorting the fantastic words",
    "",
    "Written by `scripts/style7a/sort.mjs`. **The style tags are not in the data yet:** `src/data/` still says `h: true`; they go in with the shared style layer. The retagging below is in the data.",
    "",
    `${rows.length} entries are tagged \`h: true\` (${list.length} rows below, one for each word or pattern with its tags). An entry may count for more than one style. How they were sorted, first rule that fits:`,
    "",
    "1. Entries for the steam age only, and brass, aether and clockwork words: steampunk.",
    "2. Entries for the near future and interstellar eras only: space opera.",
    "3. Hauntings, witchcraft and the occult: high fantasy and contemporary fantasy.",
    "4. Everything else: high fantasy.",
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
