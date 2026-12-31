// Batch 7d (style tables brief §5.4): famous names of urban fantasy, dieselpunk, cyberpunk and post-apocalyptic fiction, added to the fiction section of packages/core/src/data/real-places.json, which
// no fixed name or fill may be. Generic genre words (cyberspace, megacity, bunker) are not on it. Idempotent: node scripts/style7d/fiction.mjs
import { readFileSync, writeFileSync } from "node:fs";

const NAMES = [
  "Sunnydale|Hellmouth|Neverwhere|London Below|American Gods|Rivers of London|Ministry of Magic|Knockturn Alley|Shadowhunters|Camp Half-Blood|Bon Temps|Volturi|Camarilla|World of Darkness|Unseelie Accords|Twilight Zone",
  "BioShock|Iron Sky|Sky Captain|Crimson Skies|Metropolis Maria|Wolfenstein|Dark City Strangers|Gotham|Gotham City|Arkham|Iron Harvest|Scythe Rusviet",
  "Neuromancer|Chiba City Blues|Tessier-Ashpool|Wintermute|Freeside|Snow Crash|Metaverse|Black Sun Club|Blade Runner|Voight-Kampff|Off-World Colonies|Ghost in the Shell|Section 9|Neo-Tokyo|Shadowrun|Renraku|Saeder-Krupp|Deus Ex|Majestic 12|Sarif Industries|Pacifica Combat Zone|Netwatch|Johnny Mnemonic|Lo Tek|Altered Carbon|Bay City Protectorate|Mega-City One|Judge Dredd|Omni Consumer Products|Mainframe Matrix|Snowpiercer|Ready Player One|Oasis Gunters",
  "Mad Max|Thunderdome|Bartertown|Gas Town|Bullet Farm|Immortan Joe|War Boys|Fury Road|Megaton|Diamond City|New Vegas|Caesar's Legion|Bottle Caps|Vault Dweller|Vault 101|Waterworld|Dryland|Riddley Walker|A Canticle for Leibowitz|Station Eleven|Traveling Symphony|Panem|Hunger Games|Metro 2033|Wool Silo|Cordyceps|Zone Alienation|Horizon Zero Dawn|Oseram|Nora Brave|The Postman|Captain Trips|The Saviors|Alexandria Safe Zone",
].join("|").split("|");
const FILE = new URL("../../packages/core/src/data/real-places.json", import.meta.url);
const text = readFileSync(FILE, "utf8");
const have = new Set(JSON.parse(text).fiction.map((n) => n.toLowerCase()));
const fresh = NAMES.filter((n) => !have.has(n.toLowerCase()));
const next = fresh.length ? text.replace(/( "fiction": \[[\s\S]*?)\n \]/, (_m, list) => `${list},\n${fresh.map((n) => `  ${JSON.stringify(n)}`).join(",\n")}\n ]`) : text;
JSON.parse(next);
writeFileSync(FILE, next);
console.log(fresh.length, "fiction names added");
