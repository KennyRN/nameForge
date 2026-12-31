// Batch 7c (style tables brief §5.4): famous names of steampunk and the scientific romances, added to the fiction section of packages/core/src/data/real-places.json, which no fixed name or fill may be.
// Generic genre words (airship, automaton, land ironclad) are not on it. Idempotent: node scripts/style7c/fiction.mjs
import { readFileSync, writeFileSync } from "node:fs";

const NAMES = "New Crobuzon|Bas-Lag|Captain Nemo|Phileas Fogg|Robur the Conqueror|Moreau's Island|Cavorite|Traction Cities|Municipal Darwinism|Parasol Protectorate|Cinder Spires|Clockwork Century|Infernal Devices|League of Extraordinary Gentlemen|Castle Heterodyne|Mechanicsburg|Dunwall|Karnaca|Piltover|Zaun|Laputa|Fallen London|Guns of Icarus|Steam Powered Giraffe|Howl's Moving Castle|Baron Munchausen|Airship Pirates|Steamboy|Clockwork Empire".split("|");
const FILE = new URL("../../packages/core/src/data/real-places.json", import.meta.url);
const text = readFileSync(FILE, "utf8");
const have = new Set(JSON.parse(text).fiction.map((n) => n.toLowerCase()));
const fresh = NAMES.filter((n) => !have.has(n.toLowerCase()));
const next = fresh.length ? text.replace(/( "fiction": \[[\s\S]*?)\n \]/, (_m, list) => `${list},\n${fresh.map((n) => `  ${JSON.stringify(n)}`).join(",\n")}\n ]`) : text;
JSON.parse(next);
writeFileSync(FILE, next);
console.log(fresh.length, "fiction names added");
