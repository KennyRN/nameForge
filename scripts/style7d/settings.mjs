// Batch 7d: what the lens, the group types and the vessels must know about the four styles. Run after install.mjs: node scripts/style7d/settings.mjs, then npm run tables. Idempotent.
import { readFileSync, writeFileSync } from "node:fs";
import { dataPath } from "../tables/source/index.mjs";
const url = (f) => new URL(`../../${dataPath(f)}`, import.meta.url);
const read = (f) => JSON.parse(readFileSync(url(f), "utf8"));
const write = (f, d) => writeFileSync(url(f), `${JSON.stringify(d, null, 1)}\n`);
const w = (s) => s.split("|").map((x) => ({ w: x }));

/** Vessel styles: ship, aircraft, land-vehicle and spacecraft names each draw these. `words` is "adjectives;nouns". */
const base = (settings) => ({ settings, modules: ["ships", "spacecraft"] });
const vessel = (key, label, style, settings, description, tone, name, words, extra) => {
  const [adj, noun] = words.split(";").map(w);
  const [a, n] = [`${key}Adj`, `${key}Noun`];
  return { style, entry: { key, label, ...base(settings), description, tone, name: w(name), pools: { [a]: adj, [n]: noun }, shapes: ["{name}", `{${a}} {${n}}`, `{womanName:poss} {${n}}`, `The {${a}} {beast}`, extra.replaceAll("N", `{${n}}`)] } };
};
const NEW = [
  vessel("cfmoon", "hidden moon", "contemporary-fantasy", ["MF"], "Old powers with a parking permit", "grand", "Queen of the Hidden Moon|The Ninth Ward|Dragon's Dividend|Star Oracle|The Last Archmage|Silver Covenant", "Starlit|Elder|Fateful|Silver-Warded|Moonlit|Thrice-Blessed|Everlit|Warded;Oracle|Archmage|Dragon|Moon|Phoenix|Coven|Spellbook|Sentinel", "N of the Nine Wards"),
  vessel("cfgrave", "night shift", "contemporary-fantasy", ["MF"], "Hearses, revenants and unpaid debts", "grim", "Last Passenger|The Body Was Never Found|Hearse Without a Driver|Paid in Souls|Cold Hands on the Wheel|Midnight Autopsy", "Blood-Marked|Grave-Cold|Unquiet|Bone-White|Forsaken|Soul-Sold|Haunted|Cursed;Hearse|Revenant|Coffin|Vampire|Widow|Gallows|Nightmare|Undertaker", "N of the Restless Dead"),
  vessel("cfhex", "hedge magic", "contemporary-fantasy", ["MF"], "Second-hand broomsticks and familiars", "light", "My Other Ride Is a Broomstick|Hardly a Hex at All|The Cat Is Driving|Cauldron to Go|No Refunds on Curses|Witch Way Now", "Slightly Cursed|Second-Hand|Overbrewed|Wobbling|Hexed|Unlicensed|Purring|Moth-Eaten;Broomstick|Cauldron|Black Cat|Familiar|Toad|Teacup|Hedge Wizard|Pumpkin", "N and N"),
  vessel("cfveil", "behind the veil", "contemporary-fantasy", ["MF"], "Things seen in mirrors and side streets", "strange", "The Street That Was Not There|Seen Twice at Once|The Mirror Passenger|Dreaming in Traffic|Thirteenth Floor|Whose Reflection", "Mirrored|Half-Seen|Dreaming|Whispering|Unmapped|Shadowless|Veiled|Unblinking;Reflection|Doorway|Shadow|Whisper|Sleepwalker|Mirage|Stranger|Apparition", "N Behind the Mirror"),
  vessel("dpvictory", "steel parade", "dieselpunk", ["MF"], "Record-breakers and giants in chrome", "grand", "Steel Eagle|Conqueror of the Air Lanes|The Great Dynamo|Pride of the Combine|Colossus of the Line|Chrome Thunder", "Colossal|Triumphant|Streamlined|Chrome-Plated|Record-Breaking|Steel-Crowned|Armoured|Sky-Scraping;Eagle|Titan|Dynamo|Marshal|Skyscraper|Turbine|Champion|Condor", "N of the Great Dam"),
  vessel("dptrench", "blackout", "dieselpunk", ["MF"], "Total war, rationing and searchlights", "grim", "No Lights After Ten|Nobody's Homecoming|The Last Ration|Barbed-Wire Bride|Telegram for Mother|Smoke Over the Refinery", "Bombed-Out|Blacked-Out|Shell-Scarred|Rationed|Bullet-Riddled|Oil-Stained|Gas-Masked|Burnt-Out;Deserter|Bunker|Siren|Widow|Profiteer|Shrapnel|Sentry|Orphan", "N of the Ninth Division"),
  vessel("dpswing", "gin and swing", "dieselpunk", ["MF"], "Nose art, bathtub gin and dance halls", "light", "Two-Bit Trumpet|Lipstick on the Windscreen|Gin and Gasoline|Too Loud for Church|Lucky Garter|Hot Brass Baby", "Jitterbugging|Backfiring|Wisecracking|Bootleg|Two-Tone|Greased|Fast-Talking|Gin-Soaked;Crooner|Showgirl|Jukebox|Trombone|Bootlegger|Milkshake|Fedora|Barnstormer", "N and N"),
  vessel("dpcipher", "dead air", "dieselpunk", ["MF"], "Number stations and secret rockets", "strange", "The Voice Between Stations|Unlisted Number|Nobody Built This|Signal From Nowhere|The Masked Announcer|Cathode Dream", "Radio-Haunted|Cathode-Lit|Atomic|Sleepless|Coded|Unlisted|Humming|Masked;Cipher|Static|Rocket|Atom|Announcer|Sleepwalker|Transmitter|Double Agent", "N on the Short Wave"),
  vessel("cpchrome", "chrome and neon", "cyberpunk", ["SF", "MF"], "Neon, chrome and cable", "plain", "Hot Wire|Neon Courier|Fast Lane Fixer|Cable Runner|Red Light Relay|Chrome Commuter", "Neon-Lit|Chromed|Networked|Rain-Slicked|Encrypted|Wired|Overclocked|Franchised;Courier|Hacker|Drone|Circuit|Firewall|Fixer|Splicer|Hologram", "N of the Lower Levels"),
  vessel("cpplatinum", "boardroom", "cyberpunk", ["SF", "MF"], "Company fleets with gold trim", "grand", "Record Quarterly Profits|The Golden Share|Skyline Sovereign|Majority Holding|Chairwoman's Choice|Above the Clouds and the Law", "Platinum|Executive|Gold-Tier|Penthouse|Skyline|Billion-Credit|Exclusive|Prime;Shareholder|Boardroom|Skybridge|Chairwoman|Satellite|Dividend|Tycoon|Monolith", "N of the Upper Floors"),
  vessel("cpflatline", "flatline", "cyberpunk", ["SF", "MF"], "Repossessed, burned and wanted", "grim", "Organ Donor|Nothing Left to Repossess|Terms Violated|Acid Rain Sunday|No Next of Kin|Last Known Address", "Blacklisted|Repossessed|Burned-Out|Toxic|Foreclosed|Flatlined|Acid-Washed|Bankrupt;Repo Agent|Clone|Kill Switch|Scalpel|Debtor|Malware|Morgue|Informer", "N of the Drowned Blocks"),
  vessel("cpglitch", "noodle run", "cyberpunk", ["SF", "MF"], "Takeaway, karaoke and pirated parts", "light", "Extra Noodles|Have You Tried Restarting|Free Delivery|Five Stars or Else|Skip This Advert|Low Battery Blues", "Pirated|Knock-Off|Glitchy|Discount|Noodle-Stained|Ad-Supported|Karaoke|Half-Charged;Dumpling|Pixel|Intern|Arcade Champion|Vending Machine|Pop Idol|Robot Dog|Smiley", "N and N"),
  vessel("cpghost", "ghost code", "cyberpunk", ["SF", "MF"], "Rogue programs and borrowed minds", "strange", "I Think I Am Driving|User Not Found|Somebody Else's Memory|Dream of the Deleted|Zero Passengers Detected|The Unsaved", "Ghosted|Simulated|Self-Aware|Dreaming|Recursive|Unindexed|Synthetic|Deleted;Persona|Program|Synapse|Memory|Oracle|Twin|Echo|Algorithm", "N in the Deep Net"),
  vessel("padawn", "first harvest", "post-apocalyptic", ["MF", "SF"], "Those who rebuild", "grand", "First Green Shoot|The Wall Held|Queen of the Great Dam|Bringer of Clean Water|Unfallen|Light the Beacons", "Unfallen|Rebuilt|Sun-Forged|Hard-Held|First-Lit|Salvaged|High-Walled|Fire-Bringing;Beacon|Wall-Builder|Seed-Keeper|Sunrise|Bonfire|Watchtower|Harvest|Road King", "N of the Free Holds"),
  vessel("paglow", "crater glow", "post-apocalyptic", ["MF", "SF"], "Old machines and glowing ground", "strange", "The Hatch Was Open|Still Transmitting|What the Crater Kept|Green Sky at Morning|The Quiet After|It Clicks When Parked", "Glowing|Mutated|Silent|Half-Remembered|Still-Ticking|Unlooted|Masked|Luminous;Crater|Geiger|Mutant|Bunker Child|Hatch|Siren|Sleeper|Dead Channel", "N of the Old World"),
];
const vessels = read("vessels.json");
vessels.styles = [...vessels.styles.filter((s) => !NEW.some((n) => n.entry.key === s.key)), ...NEW.map((n) => n.entry)];
write("vessels.json", vessels);
const air = read("vehicles-air-land.json");
for (const n of NEW) air.styles[n.entry.key] = { aircraft: true, landVehicles: true };
write("vehicles-air-land.json", air);

const lens = read("lens.json");
for (const n of NEW) lens.mappings.styles.vessel[n.entry.key] = [{ style: n.style }];
Object.assign(lens.mappings.styles.genreSettings, {
  DP: { eras: ["MO"], style: "dieselpunk" },
  CP: { eras: ["NF"], style: "cyberpunk" },
  PA: { eras: ["MO"], style: "post-apocalyptic" },
});
const reach = (style) => `${style} doesn't reach its eras`;
const courts = (style) => `offered in fantasy worlds only: a court of spirits has no place in ${style}`;
const charts = "no fantasy switch: the module offers no fantastic world";
Object.assign(lens.styleNotOffered, {
  "contemporary-fantasy": { starsSpace: reach("contemporary fantasy"), hyperspaceCharts: reach("contemporary fantasy") },
  dieselpunk: { starsSpace: reach("dieselpunk"), hyperspaceCharts: reach("dieselpunk"), supernaturalCourts: courts("dieselpunk") },
  cyberpunk: {
    lands: "the module has no future eras", seaCharts: "the module has no future eras", hyperspaceCharts: charts, supernaturalCourts: courts("cyberpunk"),
    skyNames: "the city lights hide the stars: cyberpunk keeps no sky lore", starsSpace: "cyberpunk keeps to its cities: its worlds and stars are science fiction's",
  },
  "post-apocalyptic": { hyperspaceCharts: charts, supernaturalCourts: courts("a post-apocalyptic world"), starsSpace: "nobody left on a fallen world is naming new stars" },
});
for (const s of ["contemporary-fantasy", "dieselpunk", "cyberpunk", "post-apocalyptic"]) delete lens.deferred.styleCells[s];
write("lens.json", lens);

/** Dieselpunk and post-apocalyptic groups come from types that serve the modern world, cyberpunk's from those that serve a modern or future one. Company names of the present day are left to cyberpunk. */
const groups = read("group-names.json");
const ORDER = ["FL", "FH", "SP", "MR", "MF", "DP", "PA", "SF", "CP"]; // GROUP_SETTINGS
const inOrder = (list) => ORDER.filter((s) => list.includes(s));
const present = (t) => t.settings?.some((s) => s === "MR" || s === "MF");
for (const f of groups.families) {
  if (f.section === "supernaturalCourts") continue;
  for (const t of f.types) {
    if (!t.settings) continue;
    const add = [...(present(t) && t.key !== "corp" ? ["DP", "PA"] : []), ...(present(t) || t.settings.includes("SF") ? ["CP"] : [])];
    t.settings = inOrder([...t.settings, ...add]);
  }
}
for (const c of groups.commodities) if (c.settings) c.settings = inOrder([...c.settings, ...(present(c) ? ["DP", "CP", "PA"] : c.settings.includes("SF") ? ["CP"] : [])]);
writeFileSync(url("group-names.json"), readFileSync(url("group-names.json"), "utf8").replace(/"settings": ?\[[^\]]*\]/g, (() => {
  // The file's own layout is kept: only the settings lists change, in the order they stand.
  const lists = [];
  const walk = (o) => { if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) { if (k === "settings" && Array.isArray(v)) lists.push(v); else walk(v); } };
  walk(groups);
  return () => `"settings": ${JSON.stringify(lists.shift()).replace(/,/g, ", ")}`;
})()));
