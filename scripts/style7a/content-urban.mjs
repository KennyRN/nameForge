// Batch 7a-2, group 2 (urban): high fantasy's own shared shapes and whole names for streets and districts, inns, buildings and monuments. Every entry is tagged `high-fantasy`,
// belongs to no culture, and is listed in docs/style-7a.md by sort.mjs. Run: node scripts/style7a/content-urban.mjs. Idempotent. Settlement names offer no fantastic world
// (no fantasy switch, not in the offers probe), so they are marked not offered in lens.json rather than given content.
import { edit } from "./insert.mjs";

const SC = ["high-fantasy"];
const TONES = ["grand", "grim", "light", "strange"];

/** Per module and main kind: three patterns split by "|", then eight whole names, "grand|grand;grim|grim;light|light;strange|strange". */
export const URBAN = {
  streets: {
    streets: ["The {hfAdj} Way|{hfMark} Street|{hfOwner:poss} Row", "Kingsway of the Dawn Crown|Street of Silver Banners;Gallows Wyrm Lane|The Street of Bone Lamps;Giggling Gnome Row|Wizard's Wobble Lane;The Street That Turns Over|Lane of Borrowed Shadows"],
    squares: ["The {hfAdj} Square|{hfMark} Market|Square of the {hfFolk}", "Crown Square of the Elder Throne|The Phoenix Plaza;Oathbreakers' Gallows Square|The Square of Hanged Mages;Cheerful Giants' Fair|The Dancing Cobbles;The Square With No Corners|Market of Borrowed Hours"],
    districts: ["The {hfAdj} Quarter|{hfMark} Ward|Quarter of the {hfFolk}", "The Mages' Citadel Quarter|The Dragon-Crown Heights;The Corpse-King's Ward|Barrow Gate Warren;Merry Lantern Quarter|The Gnomes' Pudding Ward;The Quarter That Wanders|The Ward of Second Moons"],
  },
  inns: {
    inn: ["the {hfAdj} Hearth|the {hfOwner:poss} Rest|the {hfMark} Lantern", "the Star-Crowned Hearth|the Phoenix Gate;the Hollow King's Rest|the Last Candle Before the Barrow;the Snoring Giant|the Wizard's Tea-Cosy;the House That Moves Overnight|the Door With Two Sides"],
    tavern: ["the {hfAdj} Tankard|the {hfOwner:poss} Cask|the Tankard of the {hfFolk}", "the Golden Goblet of Kings|the Dragon-Slayer's Flagon;the Hanged Oath|the Bleeding Cask;the Tipsy Troll|the Merry Mage's Mug;the Bottomless Tankard|the Cup That Remembers"],
    eating: ["the {hfAdj} Ladle|the {hfOwner:poss} Kitchen|the Table of the {hfFolk}", "the Banquet Hall of the Sun King|the Elder Feast;the Wyrm's Last Supper|the Bone-Broth Cauldron;the Dumpling Wizard|the Dancing Spoon;the Table Set for Tomorrow|the Soup of Forgotten Names"],
  },
  buildings: {
    defence: ["The {hfAdj} Tower|{hfMark} Keep|{hfOwner:poss} Bastion", "The Dawn Citadel of the Elder Kings|The Phoenix Battlements;The Hollow King's Barbican|Wyrm-Scarred Gatehouse;The Grumbling Giants' Gate|The Wizard's Wobbly Turret;The Tower That Leans Away|The Gate That Opens Inward Twice"],
    residence: ["The {hfAdj} House|{hfOwner:poss} Estate|The {hfMark} Hall", "The Palace of Nine Thrones|The Sun King's Summer Hall;The Hall of Hanging Oaths|The Barrow-Lord's Estate;The Gnome Cottage of Many Chimneys|The Giggling Gatehouse Lodge;The House With Seven Midnights|The Mansion That Sleeps in Winter"],
    civic: ["The {hfAdj} Council Hall|{hfOwner:poss} Court|The {hfMark} Assembly", "The High Council of Mages|The Throne Hall of Stars;The Court of Black Verdicts|The Gallows Assize;The Court of Small Complaints|The Wand-Wrights' Guildhall;The Hall of Unwritten Laws|The Court That Sits Backward"],
  },
  monuments: {
    statue: ["The {hfAdj} Statue|Statue of the {hfOwner}|{hfOwner:poss} Colossus", "The Colossus of the Sun King|The Phoenix Queen in Silver;The Weeping Statue of the Hollow King|The Chained Giant;The Statue That Winks|The Grumbling Troll in Bronze;The Statue That Moves at Night|The Faceless Queen"],
    stone: ["The {hfAdj} Stone|{hfMark} Stone|Stone of the {hfFolk}", "The Coronation Stone of Elf-Kings|The Starfall Obelisk;The Oathbreaker's Stone|The Weeping Gravestone;The Wishing Stone of Frogs|The Dancing Stones of Gnomes;The Stone That Hums Backward|The Stone That Is Always Warm"],
    tomb: ["The {hfAdj} Tomb|{hfOwner:poss} Barrow|Tomb of the {hfFolk}", "The Mausoleum of the Dragon Kings|The Tomb of the Last High Mage;The Barrow of the Corpse-King|The Unquiet Crypt;The Old Giant's Napping Mound|The Merry Sleeper's Tomb;The Tomb Found Open Each Dawn|The Barrow With No Door"],
  },
};

const fixed = (spec) => spec.split(";").flatMap((part, i) => part.split("|").map((p) => ({ p, t: [TONES[i]] })));
/** The three patterns (shapes) and eight whole names (words) of one kind; `extra` goes on every entry. */
export const entries = ([patterns, names], extra = {}) => [
  ...patterns.split("|").map((p) => ({ p, w: 6, f: "myth", ...extra, sty: SC })),
  ...fixed(names).map((e) => ({ p: e.p, w: 1, f: "fixed", t: e.t, ...extra, sty: SC })),
];

if (process.argv[1]?.endsWith("content-urban.mjs")) {
  edit("street-names.json", (j) => {
    const s = URBAN.streets;
    j.append("streets", entries(s.streets));
    j.append("squares", entries(s.squares));
    j.append("fantasyDistricts", entries(s.districts));
  });
  edit("inn-names.json", (j) => j.append("fantastic", Object.entries(URBAN.inns).flatMap(([kind, spec]) => entries(spec, { kinds: [kind], house: false }))));
  edit("building-names.json", (j) => Object.entries(URBAN.buildings).forEach(([kind, spec]) => j.append(`kindShapes/${kind}`, entries(spec))));
  edit("monument-names.json", (j) => Object.entries(URBAN.monuments).forEach(([kind, spec]) => j.append(`kindShapes/${kind}`, entries(spec))));
}
