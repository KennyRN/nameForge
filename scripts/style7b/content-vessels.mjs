// Batch 7b (style tables brief §3 and §5.2): the vessels' space opera styles had no grim and no light tone, and too few shapes for aircraft and land vehicles. Two more styles, in the
// form of the others. Idempotent.
import { readFileSync, writeFileSync } from "node:fs";
const read = (f) => JSON.parse(readFileSync(f, "utf8"));
const write = (f, d) => writeFileSync(f, `${JSON.stringify(d, null, 1)}\n`);
const w = (s) => s.split("|").map((x) => ({ w: x }));

const STYLES = [
  {
    key: "sffeud", label: "star feud", settings: ["SF"], modules: ["ships", "spacecraft"], description: "Fallen houses, exiles, old grudges between the stars", tone: "grim",
    name: w("Widow of the Fleet|Last of Her House|No Quarter Given|The Usurper's Regret|Ashes of the Throne|Oath Unpaid"),
    pools: { feAdj: w("Exiled|Forsworn|Sundered|Betrayed|Void-Black|Unforgiven|Widowed|Starless"), feNoun: w("Regent|Duchess|Heir|Throne|Oath|Banner|Legion|Crown") },
    shapes: ["{name}", "{feAdj} {feNoun}", "{feNoun} of the Lost Legions", "Vengeance of House {surname}", "The {feNoun} of {star}"],
  },
  {
    key: "sfjolly", label: "star rogue", settings: ["SF"], modules: ["ships", "spacecraft"], description: "Smugglers, bad luck and good noodles", tone: "light",
    name: w("Mostly Paid For|Aunt Zelda's Getaway|Shiny Side Up|Who Packed the Fuel|Late for Everything|The Dizzy Pilot"),
    pools: { joAdj: w("Dizzy|Bargain|Spacesick|Swashbuckling|Zigzag|Moonhopping|Overconfident|Lucky"), joNoun: w("Noodle|Smuggler|Comet|Automaton|Dumpling|Space Goat|Stowaway|Teacup") },
    shapes: ["{name}", "{joAdj} {joNoun}", "{womanName:poss} {joNoun}", "{joNoun} of {star}", "The {joAdj} {beast}"],
  },
];
const vessels = read("packages/core/src/data/vessels.json");
vessels.styles = [...vessels.styles.filter((s) => !STYLES.some((n) => n.key === s.key)), ...STYLES];
write("packages/core/src/data/vessels.json", vessels);
const air = read("packages/core/src/data/vehicles-air-land.json");
for (const s of STYLES) air.styles[s.key] = { aircraft: true, landVehicles: true };
write("packages/core/src/data/vehicles-air-land.json", air);
const lens = read("packages/core/src/data/lens.json");
for (const s of STYLES) lens.mappings.styles.vessel[s.key] = [{ style: "space-opera" }];
write("packages/core/src/data/lens.json", lens);
