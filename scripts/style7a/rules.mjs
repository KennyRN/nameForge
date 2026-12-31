// The rules that sort a fantastic entry into styles (docs/style-7a.md), shared by sort.mjs (the table) and apply-tags.mjs (the data).
import { readFileSync } from "node:fs";

const STYLES = Object.fromEntries(JSON.parse(readFileSync(new URL("../../packages/core/src/data/lens.json", import.meta.url), "utf8")).styles.map((s) => [s.key, s.eras]));
export const ERAS = ["AN", "MD", "EM", "ST", "MO", "NF", "IS"];

const word = (w) => new RegExp(`(?<![\\p{L}])(?:${w})`, "iu");
/** Brass, aether and clockwork. */
const STEAM = word("aether|brass |clockwork|cog\\b|cog alley|gear|airship|gaslight|gasometer|gasworks|orrery|difference engine|engine |piston|pneumatic|smog|boiler yard|steam|steampunk|exhibition|glass exhibition");
/** Hauntings, witchcraft and the occult: at home in a modern city as well as in an epic. */
const URBAN = word("ghost|haunt|phantom|witch|hag\\b|hag's|coven|vampire|werewolf|revenant|wight|curse|crystal ball|pentacle|ley line|black dog|black shuck|banshee|boggart|walking dead|mummy|weeping woman|white lady|hellhound|poltergeist");
/** Creatures, peoples, places and powers that are plainly epic or mythic. */
const EPIC = word("dragon|wyrm|wyvern|griffin|phoenix|unicorn|basilisk|sphinx|simurgh|roc\\b|elf|elves|erlking|fairy|fair folk|fey\\b|faun|satyr|centaur|nymph|nixie|nix's|naiad|neraid|siren|triton|mermaid|merrow|selkie|kelpie|kraken|giant|troll|goblin|gnome|dwarf|kobold|knocker|brownie|hob\\b|hob's|hobman|pisky|piskies|pixie|pooka|leprechaun|sidhe|imp\\b|djinn|marid|afrit|ghoul|peri\\b|peri's|demon|rakshasa|yaksha|apsara|naga|oni\\b|oni's|kylin|nine-tailed|fox spirit|immortal|titan|valkyrie|valhalla|fenrir|grendel|lamia|spirit|enchant|drowned|sunken|lost |hidden|vanishing|floating island|under the hill|otherworld|underworld|serpent|monster|water horse|water bull|will-o|wild hunt|green man|old gods|horned god|goddess|god's|maiden|queen|sleeping|wizard|enchantress|druid|rune|spell|wand\\b|moonsilver|elf-|dwarf-|dragon-|star-iron|orichalc|lyonnesse|ys\\b|isle of|land of the|stone guardian|treasure guardian|trickster|warrior|wolf mother|zar\\b|zar's|obsidian|feather|unicorn hair");

const said = (x) => (typeof x === "string" ? x : x && typeof x === "object" ? [x.w, x.p].find((v) => typeof v === "string") ?? "" : "");
export const textOf = (e) => [e.w, e.p, e.k, e.key].map((x) => (Array.isArray(x) ? x.map(said).filter(Boolean).join(" / ") : x)).find((x) => typeof x === "string" && x !== "") ?? "(unnamed)";
const erasOf = (e) => (Array.isArray(e.e) ? e.e : typeof e.e === "string" && ERAS.includes(e.e) ? [e.e] : undefined);

export function sort(e) {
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

