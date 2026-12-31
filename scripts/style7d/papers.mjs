// Batch 7d, §6.5: newspapers. Every culture had the same sixteen English newspaper words, "Mercury" among them. The English-language cultures keep those; each other culture has its
// own, in English sense; and each written style adds its own titles. A mix (steppe, Greek and Byzantine, Arabic and Persian, Iberian) reads its halves' words. Titles of real papers
// (The Bell, The Spark, Truth, The Pyramids) are left out. Run after install.mjs, then npm run tables. Idempotent.
import { readFileSync, writeFileSync } from "node:fs";
import { edit } from "../style7a/insert.mjs";
import { whole } from "../style7b/pools.mjs";
import { STYLES } from "./install.mjs";

const BRITISH = ["anglo-saxon", "norman-british", "celtic", "welsh", "scottish", "irish", "cornish", "american"];
export const PAPERS = {
  norse: "Raven|Long-Fire|Horn|Lawspeaker|Hearth-News|Tidings|Oar|Rune-Carver|Beacon|Skald",
  roman: "Tablet|Forum|Platform|Tribune|Milestone|Standard-Bearer|Laurel|Orator|Aqueduct|Seven Hills",
  greek: "Agora|Lyre|Owl|Assembly|Free Word|Trireme|Olive Branch|Citizen|Marathon Runner|Torch",
  byzantine: "Double Eagle|Golden Seal|Hippodrome|Edict|Purple Ink|Mosaic|Harbour Chain|Dome|Lamplighter",
  slavic: "Birch-Bark|Alarm Bell|Bee|Rooster|Samovar|Snowdrift|Ploughshare|Troika|Village Bell|Firebird",
  turkic: "Crescent|Caravanserai|Kettledrum|Guiding Star|Horsetail|Falcon|Envoy|Saddlebag|Bridge",
  mongol: "Relay Rider|Blue Sky|White Banner|Steppe Wind|Horse-Head Fiddle|Whistling Arrow|Hitching-Post|Felt Tent|Eagle Hunter",
  arabic: "Minaret|Horizon|Pen|Palm|Caller|Oasis|Astrolabe|Dhow|Coffee-House|Desert Star",
  persian: "Nightingale|Cypress|Rose Garden|Pomegranate|Reed Pen|Storyteller|Garden Breeze|Candle|Peacock Gate|Bazaar",
  indian: "Conch|Banyan|Peacock|Lotus|Monsoon|Lamp|Tamarind|Wheel|Marigold Garland|Drumbeat",
  chinese: "Drum Tower|Plum Blossom|Four Seas|Iron Brush|Red Lantern|Crane|Bamboo Slip|Jade Seal|Bright Day|Common People",
  japanese: "Tile-Print|Folding Fan|Cedar|Paper Crane|Persimmon|Harbour Light|Wave|Ink-Stone|Paper Lantern|Temple Bell",
  korean: "Magpie|Stone Pagoda|Moon Jar|Signal Fire|East Light|Pine|White Cloth|Stone Lantern|Tiger|Rose of Sharon",
  egyptian: "Papyrus|Scribe|Ibis|Obelisk|Felucca|Scarab|Flood-Marker|Sphinx|Reed-Bed|Sun Disc",
  ethiopian: "Proclamation Drum|Lion|Parasol|Coffee Tree|Thirteenth Month|Highlander|Mule Post|Ox Horn|Hand Cross",
  bantu: "Meeting Tree|Cattle Horn|Praise-Singer|Hornbill|Rain-Bird|Elephant Path|Anthill|Thumb Piano|Xylophone|Baobab",
  "west-african": "Talking Drum|Griot|Kola Nut|Talking Tree|Harmattan|Iron Gong|Silk-Cotton Tree|Market Women|Gold Weight|Gourd Harp",
  aztec: "Speaking Scroll|Painted Book|Causeway|Quetzal|Flower Song|Swift Runner|Marigold|Obsidian Mirror|Eagle on the Cactus|Conch Trumpet",
  maya: "Long Count|Ceiba|Stela|Macaw|White Road|Bark Paper|Howler|Ball-Court|Day-Keeper|Jade Bead",
  scandinavian: "Mailboat|Northern Lights|Midnight Sun|Fjord|Ski Track|Ski Runner|Storm Lamp|Lighthouse|Birch|Timber Raft",
  german: "Postrider|Town Talk|Weathercock|Linden|Town Leaf|Public Notice|Printing-Press|Black Eagle|Cuckoo Clock|Town Musician",
  french: "Cockerel|Tricolour|Boulevard|Free-Thinker|Little Republican|Pen-Nib|Iron Lily|Street-Lamp|Gadabout|Barricade",
  dutch: "Tulip|Windmill|Dyke Watch|Trade Sheet|Barge Post|Stork|Herring|Drawbridge|Stroller|Orange Tree",
  italian: "Piazza|Bell Tower|Loggia|Gadfly|Night-Watch|Fountain|Harbour Bell|Carnival Mask|Gondolier|Olive Press",
  spanish: "Weathervane|Plaza|Guitar|Patriot|Balcony|Clock Tower|Orange Grove|Fighting Bull|Liberal|Swallow",
  portuguese: "Caravel|Blue Tile|Cork Oak|Tram|Carnation|Quayside|Compass Rose|Navigator|Seagull|Sardine",
  andean: "Knotted Cord|Condor|Mountain Runner|Terrace|High Plain|Panpipe|Hummingbird|Snow Peak|Llama Train",
  polynesian: "Outrigger|Frigate Bird|Trade Wind|Breadfruit|Reef|Wayfinder|Lagoon|Star Path|Coconut Palm|Shell Trumpet",
};

/** Titles too late for an early modern paper. */
const LATER = new Set(["Tram", "Tricolour", "Little Republican", "Liberal"]);

/** The styles' own titles: one noun for a paper of that world, and whole names "grand;grim;light;strange". */
const OWN = {
  "high-fantasy": ["hf", "Crier", "the Dragon Throne Gazette|the Elven Moon Courier;the Doom Bell|the Plague-Crow Broadsheet;the Tipsy Goblin|the Wizard's Hat;the Page That Writes Itself|the Oracle's Yesterday"],
  "space-opera": ["so", "Star-Courier", "the Galactic Throne Gazette|the Thousand Suns Herald;the Exile's Bulletin|the Void War Dispatch;the Smuggler's Tip-Sheet|the Zero-Gravity Gossip;the News From the Far Side of Time|the Psychic Extra"],
  steampunk: ["st", "Aerial Telegraph", "the Imperial Airship Gazette|the Great Engine Intelligencer;the Pit Disaster Extra|the Smog Doctor's Sheet;the Crumpet and Piston|the Balloonist's Tattler;the Clockwork Correspondent|the Aether Transcript"],
};
for (const s of STYLES) OWN[s.style] = [s.prefix, { cf: "Night Edition", dp: "Loudspeaker", cp: "Feed", pa: "Notice-Board" }[s.prefix], s.rest.bookNames.paper];

edit("named-things.json", (j) => {
  for (const [style, [prefix, noun, names]] of Object.entries(OWN)) {
    const P = (w) => `{${prefix}${w}}`;
    const patterns = [["plain", 6, `the ${P("Adj")} {object}`], ["plain", 6, `the ${P("Mark")} {object}`], ["place", 8, `the {town} ${P("Mark")} {object}`], ["place", 8, `the {town} ${noun}`], ["plain", 6, `the {${prefix}Owner:poss} {object}`]];
    j.append("shapes", [
      ...patterns.map(([fam, w, p]) => ({ m: "book", fam, w, f: "myth", p: [p], k: ["paper"], e: "all", sty: [style] })),
      ...whole(names).map((e) => ({ m: "book", fam: "plain", w: 1, f: "fixed", t: e.t, p: [e.p], k: ["paper"], e: "all", sty: [style] })),
    ]);
  }
});

const FILE = new URL("../../scripts/tables/source/settlement-vocab.json", import.meta.url);
let text = readFileSync(FILE, "utf8");
const SHARED = "Gazette|Courier|Herald|Chronicle|Post|Echo|Clarion|Sentinel|Observer|Advertiser|Intelligencer|Argus|Messenger|Register|Bulletin|Mercury".split("|");
const line = (e) => JSON.stringify(e).replace(/":/g, '": ').replace(/,"/g, ', "');
for (const e of JSON.parse(text).pools.thingObject.entries) {
  if (e.k?.[0] !== "paper" || !SHARED.includes(e.w) || e.c) continue;
  // "Mercury" is an ordinary newspaper word in Britain and America, and Rome's own god.
  const c = e.w === "Mercury" ? [...BRITISH, "roman"] : ["general", ...BRITISH];
  const find = new RegExp(`\\{\\s*"w":\\s*"${e.w}",\\s*"k":\\s*\\[\\s*"paper"\\s*\\][^{}]*\\}`);
  if (!find.test(text)) throw new Error(e.w);
  text = text.replace(find, line({ ...e, c }));
}
JSON.parse(text);
writeFileSync(FILE, text);
edit("settlement-vocab.json", (j) => {
  const have = new Set(j.read("pools/thingObject/entries").filter((e) => e.k?.[0] === "paper").map((e) => `${e.w}|${e.c}`));
  const fresh = Object.entries(PAPERS).flatMap(([c, words]) => words.split("|").map((w) => ({ w, k: ["paper"], c: [c], ...(LATER.has(w) ? { e: ["ST", "MO", "NF", "IS"] } : {}) }))).filter((e) => !have.has(`${e.w}|${e.c}`));
  j.push("pools/thingObject/entries", fresh);
});
