// Batch 7a-2, group 4: high fantasy's own shared shapes and whole names for events, money, calendars, sky lore, arms, treasures, books and deities. Per main kind: three patterns
// and eight whole names (two per tone). Patterns read the four shared pools (hfAdj, hfOwner, hfFolk, hfMark). Run: node scripts/style7a/content-rest.mjs. Idempotent.
import { edit } from "./insert.mjs";

const SC = ["high-fantasy"];
const TONES = ["grand", "grim", "light", "strange"];
const names = (spec) => spec.split(";").flatMap((part, i) => part.split("|").map((p) => ({ p, t: [TONES[i]] })));

/** [patterns, names] by module and kind. */
export const REST = {
  eventNames: {
    war: ["The War of the {hfAdj} {beast}|The {hfFolk} War|War of the {hfMark}", "The War of the Dawn Throne|The Dragon-Crown War;The War of Hollow Kings|The Ashen Siege Years;The War of the Lost Teapot|The Biscuit War;The War That Was Never Declared|The War of Sleeping Banners"],
    battle: ["The Battle of the {hfAdj} Ford|Battle of {hfOwner:poss} Hill|The Fall of the {hfMark} Gate", "The Battle of the Silver Plain|The Siege of Starfall Keep;The Slaughter at Wyrm's Barrow|The Battle of Broken Oaths;The Battle of the Burnt Pies|The Skirmish of the Tipsy Giants;The Battle No One Remembers|The Battle at the Edge of Morning"],
    era: ["The Age of the {beast} of the {hfFolk}|The {hfAdj} Age|Age of {hfMark}", "The Age of Dragons|The Golden Age of Mages;The Age of Ashes|The Long Night of Kings;The Age of Good Soup|The Merry Century;The Age Between Ages|The Backward Years"],
  },
  moneyNames: {
    coin: ["{hfAdj} Coin of {town}|{hfMark} Mark of {town}|{hfOwner:poss} Penny of {town}", "Dragon Sovereign|Starfire Crown;Hollow Penny|Wyrm Tithe;Merry Farthing|Teapot Groat;Mirror Mark|Echo Penny"],
    paper: ["{hfAdj} Note of {town}|{hfMark} Bond of {town}|{town} Note of the {hfFolk}", "Star-Throne Note|Crown Bill of the Dawn;Ashen Debt Note|Hollow Bond;Teapot Promise|Merry IOU;Note of Unwritten Value|The Mirror Bond"],
    currency: ["The {hfAdj} Standard of {town}|{town} Coinage of the {hfFolk}|The {hfMark} Mint of {town}", "The Dragon Standard|The Starlit Mint;The Hollow Tithe|The Black Treasury;The Cheerful Mint|The Teapot Standard;The Coin of Tomorrow's Weight|The Unweighed Standard"],
  },
  deityNames: {
    deity: ["the {hfAdj} One of the {sacredLand}|Lord of the {hfMark} {sacredLand}|the {animal}-Crowned", "the Starfather|the Dawn-Crowned Queen;the Hollow Lord|the Lady of Last Breaths;the Laughing Hearth-Mother|the Jolly Lantern;the Unnamed Hour|the God Who Walks Backward"],
    pantheon: ["the {hfAdj} Court of {sacredLand}|the {animal} Host|the Seven of {sacredLand}", "the Court of Stars|the Elder Pantheon;the Hollow Host|the Gods of Ash;the Merry Powers|the Hearth Council;the Gods Between|the Unwritten Choir"],
  },
  calendarNames: {
    month: ["The {hfAdj} {crop} Moon|{tree}-Moon of the {hfFolk}|{hfMark}-tide of {god}", "Crownmoon|Starfall;Ashmonth|Hollow Moon;Teatime|Merrymoon;Mirrormonth|Backward Moon"],
    day: ["{god:poss} Day|{tree}-day|The {hfAdj} Day of {god}", "Dragonday|Crownsday;Ashday|Gibbet Day;Feastday|Biscuit Day;Mirrorday|Echo Day"],
    festival: ["Feast of {god}|The {hfAdj} {crop} Festival|{hfMark} Night of {town}", "Starcrown Feast|Dawnfire Festival;Night of Hollow Kings|Ashfall Vigil;Teapot Fair|The Merry Hat Parade;The Night That Repeats|Festival of Walking Mirrors"],
  },
  skyNames: {
    constellation: ["the {hfAdj} Crown|the {god:poss} {beast}|the {hfFolk}", "the Dragon-Crown|the Star Throne;the Hollow King|the Barrow Lamp;the Tipsy Griffin|the Dancing Teapot;the Clock That Dreams|the Mirror Queen"],
    light: ["the {hfAdj} {colour} Star|the {god:poss} {colour} Comet|the {hfFolk}'s {colour} Lantern", "the Dawn Beacon|the Crown Star;the Wyrm's Eye|the Ashen Comet;the Merry Lantern|the Giggling Comet;the Star That Winks Back|the Moon That Walks"],
  },
  armsNames: {
    sword: ["{hfAdj} Edge of {town}|{hero:poss} {hfMark}-Bane|Blade of the {folk}", "Sunfall Edge|The Crown-Cleaver;Wyrm-Biter|The Last Oath;Old Poky|The Cheerful Edge;The Blade That Hums|Edge of Yesterday"],
    axe: ["{hfAdj} Axe of {town}|{hero:poss} {hfMark}-Cleaver|Axe of the {folk}", "Starfall Axe|Giant-Splitter;Barrow-Cleaver|The Headsman's Last;Wood-Chopper Supreme|Jolly Hewer;The Axe That Remembers|Hewer of Echoes"],
    bow: ["{hfAdj} Bow of {town}|{hero:poss} {hfMark}-String|Bow of the {folk}", "Starshot|Sunfire Bow;Wyrm-Feather Bow|The Silent String;Tipsy Archer's Bow|Lucky Twang;The Bow That Never Misses Twice|String of Moonlight"],
  },
  treasureNames: {
    crown: ["Crown of the {folk}|The {hfAdj} Crown of {town}|{ruler:poss} {hfMark}-Circlet", "Crown of the Star Throne|The Dawn Circlet;The Hollow King's Crown|Circlet of Ashes;The Jolly Hat of Kings|The Crown of Cheese;The Crown No One Wears|Circlet of Unmade Kings"],
    ring: ["Ring of the {folk}|The {hfAdj} Ring of {town}|{hero:poss} {hfMark} Band", "Ring of Dawn Fire|The Star Band;The Ring of Broken Oaths|Hollow Band;The Lucky Ring of Wishes|Ring of Cheerful Fortunes;The Ring That Is Always Cold|Band of Second Fingers"],
    jewel: ["{hfAdj} Gem of {town}|{ruler:poss} {hfMark} Stone|Jewel of the {folk}", "The Dragon-Heart Gem|Star of the Elder Throne;The Wyrm's Blood Ruby|Tear of the Hollow King;The Giggling Opal|Lucky Pebble of Kings;The Gem That Dreams|The Stone of Second Sight"],
  },
  bookNames: {
    chronicle: ["The {hfAdj} Chronicle of {town}|Annals of the {folk}|{ruler:poss} {hfMark} Annals", "Annals of the Dawn Throne|The Starlit Chronicle;The Chronicle of Hollow Crowns|Annals of Ash;The Merry Chronicle of Dumplings|Annals of the Lucky Teapot;The Book of Days Not Yet Lived|Annals of Tomorrow"],
    lore: ["The {hfAdj} Lore of {town}|Lore of the {folk}|{hero:poss} {hfMark}-Lore", "The High Lore of Mages|Star-Lore;The Lore of the Barrow-Kings|Grave-Lore;The Lore of Good Soup|Merry Lore;The Lore That Rewrites Itself|Lore of Backward Things"],
    grimoire: ["The {hfAdj} Grimoire of {town}|Grimoire of the {folk}|{hero:poss} {hfMark} Codex", "The Star-Spell Grimoire|Codex of the Elder Flame;The Black Grimoire of Bones|Codex of Hollow Names;The Grimoire of Wobbly Wands|Codex of Cheerful Hexes;The Grimoire That Reads You|Codex of the Unwritten Spell"],
  },
};

const plain = (kind, [patterns, whole], key, base = {}) => [
  ...patterns.split("|").map((p) => ({ [key]: kind, p, w: 6, f: "myth", ...base, sty: SC })),
  ...names(whole).map((e) => ({ [key]: kind, p: e.p, w: 1, f: "fixed", t: e.t, ...base, sty: SC })),
];
/** Named-things shapes carry the module, a family, a list of patterns and a list of kinds. */
const thing = (m, kind, [patterns, whole]) => [
  ...patterns.split("|").map((p) => ({ m, fam: "plain", w: 6, p: [p], k: [kind], e: "all", f: "myth", sty: SC })),
  ...names(whole).map((e) => ({ m, fam: "plain", w: 1, p: [e.p], k: [kind], e: "all", f: "fixed", t: e.t, sty: SC })),
];

if (process.argv[1]?.endsWith("content-rest.mjs")) {
  edit("event-names.json", (j) => Object.entries(REST.eventNames).forEach(([kind, spec]) => j.append("shapes", plain(kind, spec, "kind"))));
  edit("money-names.json", (j) => Object.entries(REST.moneyNames).forEach(([kind, spec]) => j.append("shapes", plain(kind, spec, "kind"))));
  edit("deity-names.json", (j) => Object.entries(REST.deityNames).forEach(([kind, spec]) => j.append("shapes", plain(kind, spec, "kind", { form: "era" }))));
  edit("time-sky.json", (j) => {
    for (const m of ["calendarNames", "skyNames"]) Object.entries(REST[m]).forEach(([kind, spec]) => j.append("shapes", plain(kind, spec, "k")));
  });
  edit("named-things.json", (j) => {
    for (const [m, module] of [["armsNames", "arms"], ["treasureNames", "treasure"], ["bookNames", "book"]]) Object.entries(REST[m]).forEach(([kind, spec]) => j.append("shapes", thing(module, kind, spec)));
  });
}
