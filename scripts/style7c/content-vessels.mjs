// Batch 7c (style tables brief §3): the vessels' steampunk style had one tone, grand, and one shape that aircraft and land vehicles could draw. Three more styles, in the form of the
// others, for its grim, light and strange tones. Idempotent.
import { readFileSync, writeFileSync } from "node:fs";
const read = (f) => JSON.parse(readFileSync(f, "utf8"));
const write = (f, d) => writeFileSync(f, `${JSON.stringify(d, null, 1)}\n`);
const w = (s) => s.split("|").map((x) => ({ w: x }));

const base = { settings: ["MF", "FH"], modules: ["ships", "spacecraft"] };
const STYLES = [
  {
    key: "stsmog", label: "smog and iron", ...base, description: "Coal smoke, bad boilers and hard masters", tone: "grim",
    name: w("Widow of the Works|No Coal for the Poor|The Last Shift|Ashes and Interest|The Stoker's Curse|Paid in Smoke"),
    pools: { smAdj: w("Scalded|Rusted|Condemned|Soot-Black|Fog-Drowned|Smoke-Choked|Iron-Ribbed|Bankrupt"), smNoun: w("Baron|Stoker|Furnace|Chimney|Undertaker|Boiler|Widow|Foreman") },
    shapes: ["{name}", "{smAdj} {smNoun}", "{smNoun} of the Lost Miners", "The {smAdj} {beast}", "{womanName:poss} {smNoun}"],
  },
  {
    key: "stcontraption", label: "contraption", ...base, description: "Tea, tinkering and machines that nearly work", tone: "light",
    name: w("Mostly Bolted On|Mind Your Moustache|The Professor's Second Attempt|Kettle's On|Patent Pending|Wind Before Use"),
    pools: { coAdj: w("Rattling|Whistling|Puffing|Overwound|Wobbling|Tea-Stained|Well-Oiled|Goggled"), coNoun: w("Kettle|Teapot|Bicycle|Contraption|Bowler Hat|Crumpet|Whistle|Tinkerer") },
    shapes: ["{name}", "{coAdj} {coNoun}", "{womanName:poss} {coNoun}", "The {coAdj} {beast}", "The {coNoun} and {coNoun}"],
  },
  {
    key: "stgalvanic", label: "galvanic", ...base, description: "Lightning in jars, thinking machines, the far aether", tone: "strange",
    name: w("The Thinking Engine|Ghost in the Mainspring|Lightning in a Jar|Dream of the Automaton|The Unheard Frequency|Second Heart"),
    pools: { gaAdj: w("Galvanic|Aetheric|Magnetic|Phosphorescent|Self-Winding|Humming|Electric|Unwound"), gaNoun: w("Oracle|Orrery|Mainspring|Medium|Filament|Automaton|Pendulum|Phantasm") },
    shapes: ["{name}", "{gaAdj} {gaNoun}", "{gaNoun} of the Upper Air", "The {gaAdj} {beast}", "{womanName:poss} {gaNoun}"],
  },
];
const vessels = read("packages/core/src/data/vessels.json");
vessels.styles = [...vessels.styles.filter((s) => !STYLES.some((n) => n.key === s.key)), ...STYLES];
write("packages/core/src/data/vessels.json", vessels);
const air = read("packages/core/src/data/vehicles-air-land.json");
for (const s of STYLES) air.styles[s.key] = { aircraft: true, landVehicles: true };
write("packages/core/src/data/vehicles-air-land.json", air);
const lens = read("packages/core/src/data/lens.json");
for (const s of STYLES) lens.mappings.styles.vessel[s.key] = [{ style: "steampunk" }];
write("packages/core/src/data/lens.json", lens);
