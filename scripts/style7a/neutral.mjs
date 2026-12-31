// Batch 7a-2, the owner's correction: the shared style lists are culture-neutral. English folklore beings and English land words belong to the British cultures' own fantastic
// lists. Each row is [British entry, neutral shared entry]: the first is kept, restricted to the British cultures; the second, with the same kind and tone, takes its shared place.
// Run after content-land.mjs: node scripts/style7a/neutral.mjs. Idempotent.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dataFiles, dataPath } from "../tables/source/index.mjs";

export const MOVED = [
  ["{mythBeast} Shire", "{mythBeast} County"],
  ["{mythBeast} Manor", "{mythBeast} Village"],
  ["the Wishing Well of the Pixies", "the Wishing Well of the Laughing Maidens"],
  ["Merry Pixies", "Merry Revellers"],
  ["Pixie", "Moonmilk"],
  ["The {hfAdj} Shires", "The {hfAdj} Counties"],
  ["{hfMark} Hundred", "{hfMark} County"],
  ["The Wardenry of the High Mages", "The Domain of the High Mages"],
  ["The Hollow Hundred", "The Hollow County"],
  ["The Gibbet Wyrm Riding", "The Gibbet Wyrm District"],
  ["The Pixies' Riding", "The Giggling Giants' District"],
  ["The Dumpling Wizard's Hundred", "The Dumpling Wizard's County"],
  ["The Hundred of Odd Doors", "The County of Odd Doors"],
  ["The Riding That Moves at Midsummer", "The District That Moves at Midsummer"],
  ["The Parish of the {hfFolk}", "The Township of the {hfFolk}"],
  ["{hfMark} Parish", "{hfMark} Township"],
  ["{hfOwner:poss} Parish", "{hfOwner:poss} Village"],
  ["Saintless Parish of the Star Spire", "The Township of the Star Spire"],
  ["The Parish of the Dragon Bell", "The Village of the Dragon Bell"],
  ["Graveghast Parish", "Graveghast Village"],
  ["The Parish of Empty Cradles", "The Village of Empty Cradles"],
  ["Brownie-under-Thatch", "Snoring-under-Thatch"],
  ["Little Spellbinding-in-the-Wold", "Little Spellbinding"],
  ["The Parish with Two Midnights", "The Village with Two Midnights"],
  ["{hfMark} Beck", "{hfMark} Stream"],
  ["{hfOwner:poss} Burn", "{hfOwner:poss} Water"],
  ["Wyrmblood Beck", "Wyrmblood Stream"],
  ["The Weeping Oath Burn", "The Weeping Oath River"],
  ["The {hfAdj} Mere", "The {hfAdj} Lake"],
  ["Drowned King's Mere", "Drowned King's Lake"],
  ["The Kraken Tarn", "The Kraken's Pool"],
  ["The Jolly Kelpie Mere", "The Jolly Frog King's Lake"],
  ["The Mere with No Bottom", "The Lake with No Bottom"],
  ["{hfMark} Force", "{hfMark} Cascade"],
  ["The Hanged Giant's Force", "The Hanged Giant's Cascade"],
  ["The Rainbow Pixie Force", "The Rainbow Sprite Cascade"],
  ["{hfOwner:poss} Tor", "{hfOwner:poss} Crest"],
  ["The Throne Tor of the Elf Kings", "The Throne Hill of the Elf Kings"],
  ["Lich Tor", "Lich Hill"],
  ["The Pixies' Humpback", "The Giggling Giant's Humpback"],
  ["{hfMark} Dale", "{hfMark} Valley"],
  ["Sunfire Dale", "Sunfire Valley"],
  ["The Dale of Dry Bones", "The Valley of Dry Bones"],
  ["Honeyspell Dale", "Honeyspell Vale"],
  ["The Dale Where Yesterday Lingers", "The Hollow Where Yesterday Lingers"],
  ["{hfOwner:poss} Furlong", "{hfOwner:poss} Plot"],
  ["Pixie Turnip Piece", "Imp's Turnip Patch"],
  ["The Hobgoblin's Pinfold", "The Grumbling Ogre's Pen"],
  ["The {hfAdj} Grange", "The {hfAdj} Farmstead"],
  ["{hfOwner:poss} Steading", "{hfOwner:poss} Homestead"],
  ["Star-Orchard Grange", "Star-Orchard Farm"],
  ["The Golden Hen Manor Farm", "The Golden Hen Farm"],
  ["Blackrune Steading", "Blackrune Homestead"],
  ["Nightharvest Grange", "Nightharvest Farmstead"],
  ["The Pixie Pedlars' Run", "The Gnome Pedlars' Run"],
  ["The {hfAdj} Firth", "The {hfAdj} Gulf"],
  ["{hfOwner:poss} Ness", "{hfOwner:poss} Point"],
  ["Pirate Pixie Cove", "Pirate Sprite Cove"],
  ["Honeymead Holm", "Honeymead Island"],
  ["Selkie's Cradle", "Sea Maiden's Cradle"],
  ["Merrow Frolic Bay", "Dolphin Frolic Bay"],
  ["Merry Merrow Gut", "Merry Mermaid Passage"],
  ["The Napping Selkie Strand", "The Napping Seal Strand"],
  ["The Dancing Pixie Edge", "The Dancing Sprite Edge"],
  ["The Wyrm-Blighted Weald", "The Wyrm-Blighted Woods"],
  ["The Pixies' Tangle", "The Sprites' Tangle"],
  ["The Brownie's Back Garden", "The House Spirit's Back Garden"],
  ["The Pixie-Led Heath", "The Heath of Wrong Turnings"],
  ["The Pixie Pudding Hill", "The Plum Pudding Hill"],
  ["{hfOwner:poss} Howe", "{hfOwner:poss} Mound"],
  ["Dragonwatch Howe", "Dragonwatch Mound"],
  ["Doom Wyrm Howe", "Doom Wyrm Mound"],
  ["The Weeping Wyrm Moss", "The Weeping Wyrm Moorland"],
  ["{hfMark} Fen", "{hfMark} Swamp"],
  ["The Fen of the Sunken Crown", "The Marsh of the Sunken Crown"],
  ["The Moon Queen's Mere-Lands", "The Moon Queen's Marshlands"],
  ["The Frog Prince's Fen", "The Frog Prince's Marsh"],
  ["The Will-o'-Wisp Dancing Ground", "The Marsh-Light Dancing Ground"],
  ["The Fen of Upturned Stars", "The Marsh of Upturned Stars"],
  ["The {hfAdj} Eyot", "The {hfAdj} Islet"],
  ["{hfOwner:poss} Holm", "{hfOwner:poss} Islet"],
  ["The Starlit Sanctuary Holm", "The Starlit Sanctuary Islet"],
  ["The Hag Queen's Eyot", "The Hag Queen's Islet"],
  ["The Heron Wizard's Holm", "The Heron Wizard's Islet"],
  ["The Eyot That Drifts Upstream", "The Islet That Drifts Upstream"],
  ["The {hfAdj} Downs", "The {hfAdj} Uplands"],
  ["{hfMark} Down", "{hfMark} Rise"],
  ["{hfOwner:poss} Down", "{hfOwner:poss} Upland"],
  ["The Downs of the Chalk Dragon", "The Uplands of the Chalk Dragon"],
  ["The Sunfire Wolds", "The Sunfire Uplands"],
  ["The Gallows Wyrm Downs", "The Gallows Wyrm Heights"],
  ["The Grave-Wraith Wolds", "The Grave-Wraith Uplands"],
  ["The Giant's Picnic Downs", "The Giant's Picnic Uplands"],
  ["The Skipping Pixie Wolds", "The Skipping Sprite Uplands"],
  ["The Downs That Turn Over", "The Uplands That Turn Over"],
  ["{hfMark} Lea", "{hfMark} Pasture"],
  ["The Phoenix Lea", "The Phoenix Pasture"],
  ["The Bone Blossom Lea", "The Bone Blossom Pasture"],
  ["The Lea of Talking Flowers", "The Pasture of Talking Flowers"],
];

const line = (e) => JSON.stringify(e).replace(/":/g, '": ').replace(/,"/g, ', "');
if (process.argv[1]?.endsWith("neutral.mjs")) {
  const seen = new Set();
  for (const f of dataFiles()) {
    let text = readFileSync(new URL(`../../${dataPath(f)}`, import.meta.url), "utf8");
    let moved = 0;
    for (const [british, neutral] of MOVED) {
      for (const name of [british, neutral]) {
        let from = 0;
        for (;;) {
          const at = text.slice(from).search(new RegExp(`"[pw]": ?${JSON.stringify(name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[,}]`));
          if (at < 0) break;
          const key = from + at;
          const start = text.lastIndexOf("{", key);
          const sty = text.indexOf('"sty"', key);
          const end = text.indexOf("}", text.indexOf("]", sty)) + 1;
          const block = text.slice(start, end);
          from = key + 4;
          if (sty < 0) continue;
          let entry;
          try { entry = JSON.parse(block); } catch { continue; }
          if (!entry.sty?.includes("high-fantasy") || entry.c) continue;
          const field = "p" in entry ? "p" : "w";
          // The British entry still shared (or, from a fresh build, only its neutral one is there).
          const has = (n) => text.includes(`"${field}": ${JSON.stringify(n)}`);
          const { sty: tags, ...rest } = entry;
          const own = { ...rest, [field]: british, c: ["british"], sty: tags };
          let next;
          if (name === british) next = [...(has(neutral) ? [] : [{ ...entry, [field]: neutral }]), own];
          else if (!has(british)) next = [entry, own];
          else continue;
          const out = next.map(line).join(",\n  ");
          text = text.slice(0, start) + out + text.slice(end);
          from = start + out.length;
          moved++;
          seen.add(british);
        }
      }
    }
    if (moved) { JSON.parse(text); writeFileSync(new URL(`../../${dataPath(f)}`, import.meta.url), text); console.log(f, moved); }
  }
  console.log(seen.size, "of", MOVED.length, "moved this run");
}
