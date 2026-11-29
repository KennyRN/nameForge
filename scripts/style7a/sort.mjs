// Style tables brief, batch 7a-1 Part C: sorts every entry tagged `h: true` into the styles of lens.json, by what the entry is. This run writes the table only
// (scripts/style7a/tags.json and docs/style-7a.md); it changes no data. The tags go into src/data/ with the shared style layer, which is what reads them.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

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
const unsure = list.filter((w) => w.unsure);

writeFileSync(new URL("./tags.json", import.meta.url), `${JSON.stringify(Object.fromEntries(list.map((w) => [w.text, w.tags])), null, 1)}\n`);
writeFileSync(
  new URL("../../docs/style-7a.md", import.meta.url),
  [
    "# Style tables, batch 7a-1: sorting the fantastic words",
    "",
    "**A draft for review.** Written by `scripts/style7a/sort.mjs`. **No data has changed yet:** `src/data/` still says `h: true`, and every style draws what it drew before. The tags go in with the shared style layer.",
    "",
    `${rows.length} entries are tagged \`h: true\` (${list.length} rows below, one for each word or pattern with its tags). An entry may count for more than one style. How they were sorted, first rule that fits:`,
    "",
    "1. Entries for the steam age only, and brass, aether and clockwork words: steampunk.",
    "2. Entries for the near future and interstellar eras only: space opera.",
    "3. Hauntings, witchcraft and the occult: high fantasy and contemporary fantasy.",
    "4. Everything else: high fantasy. Where the word is not plainly epic or mythic, it is also listed under **Unsure**.",
    "",
    "The rules match words, so a row can be wrong either way: a plain word that happens to match is not listed as unsure.",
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
    `## Unsure (${unsure.length}), tagged high fantasy`,
    "",
    "| Word or pattern | Tags | Entries | Files |",
    "|---|---|---|---|",
    ...unsure.map(line),
    "",
    "## Every row",
    "",
    "| Word or pattern | Tags | Entries | Files |",
    "|---|---|---|---|",
    ...list.map(line),
    "",
  ].join("\n"),
);
console.log(rows.length, "entries,", list.length, "rows,", unsure.length, "unsure", styles.map((s) => `${s} ${total(s)}`).join(", "));
