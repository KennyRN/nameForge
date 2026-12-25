// Batch 7c, group 2 (urban): steampunk's own shared shapes and whole names for streets and districts, inns, buildings and monuments. The words are pools.mjs's. Run:
// node scripts/style7c/content-urban.mjs, then npm run tables. Idempotent.
import { edit } from "../style7a/insert.mjs";
import { frames, STYLE, whole } from "./pools.mjs";

/** Per module and kind: patterns split by "|", then eight whole names, "grand|grand;grim|grim;light|light;strange|strange". */
export const URBAN = {
  streets: {
    streets: ["The {stAdj} Way|{stMark} Street|{stOwner:poss} Row|Street of the {stFolk}", "The Avenue of the Engine Lords|Airship Parade;Scalded Man's Alley|Coughing Row;Muffin Trolley Lane|Mind-the-Tram Street;The Street of Unwound Clocks|Automatons' Walk"],
    squares: ["The {stAdj} Square|{stMark} Square|{stOwner:poss} Yard|Square of the {stFolk}", "The Square of the Golden Gasometer|Inventors' Triumph Square;The Square of the Riot Act|Pauper's Boiler Yard;Brass Band Square|The Square of Competing Tea-Rooms;The Square Lit From Beneath|The Square With Thirteen Clocks"],
    districts: ["The {stAdj} Quarter|{stMark} Ward|Quarter of the {stFolk}|{stOwner:poss} Ward", "The Upper Aerodrome Heights|The Glass-Roofed Quarter;The Under-Smog|The Clinker Rookeries;The Bicycle-Makers' Quarter|The Toffee Works;The Quarter That Turns by Clockwork|The Ward of Sleepless Lamps"],
  },
  inns: {
    inn: ["the {stAdj} Hotel|the {stOwner:poss} Rest|the {stMark} Hotel|the Lodge of the {stFolk}", "the Grand Aerial Hotel|the Railway Queen's Arms;the Last Train Gone|the Foggy Corpse;the Rattling Bedstead|the Steam-Pressed Pillow;the Automatic Hotel|the Room That Travels"],
    tavern: ["the {stAdj} Tankard|the {stOwner:poss} Arms|the {stMark} Tavern|the Tavern of the {stFolk}", "the Airship and Crown|the Iron Lion;the Hanged Engineer|the Widow's Boiler;the Leaking Barometer|the Goat and Gasket;the Pickled Automaton|the Glass of Green Lightning"],
    eating: ["the {stAdj} Tea-Rooms|the {stOwner:poss} Table|the {stMark} Dining Rooms|the Table of the {stFolk}", "the Crystal Dining Carriage|the Sky Admiral's Table;the Strikers' Soup Kitchen|the Last Chop;the Self-Pouring Teapot|the Pressure-Cooked Pudding;the Clockwork Waiter|the Galvanic Oyster Room"],
  },
  buildings: {
    defence: ["The {stAdj} Fort|{stMark} Battery|{stOwner:poss} Redoubt|Bastion of the {stFolk}", "The Citadel of the Thousand Steam-Guns|The Airship Queen's Bastion;The Fort of the Gassed Garrison|The Rusting Redoubt;Fort Kettle|The Fort That Fires at Teatime;The Walking Fort|The Lightning Battery"],
    residence: ["The {stAdj} Mansion|{stMark} House|{stOwner:poss} Villa|House of the {stFolk}", "The Palace of Ten Thousand Lamps|The Railway Queen's Winter House;The House of the Poisoned Wallpaper|Black Chimney Hall;The House of Automatic Doorbells|Crumpet Villas;The House That Rearranges Itself|The Clockwork Duke's Townhouse"],
    civic: ["The {stAdj} Institute|{stMark} Hall|{stOwner:poss} Institute|Hall of the {stFolk}", "The Hall of Marvellous Engines|The Imperial Patent Office;The Debtors' Steam-Works|The Smog Inquest Court;The Office of Rejected Inventions|The Society for Louder Whistles;The Museum of Things Not Yet Built|The Hall of the Calculating Engine"],
  },
  monuments: {
    statue: ["The {stAdj} Statue|{stOwner:poss} Statue|Statue of the {stOwner}|{stMark} Colossus", "The Colossus of Steam and Industry|The Sky Admiral Triumphant;The Statue of the Weeping Stoker|The Melted Baron;The Inventor With Singed Eyebrows|The Statue in the Bronze Bathtub;The Statue That Tips Its Hat|The Unfinished Automaton"],
    stone: ["The {stAdj} Obelisk|{stMark} Column|Stone of the {stFolk}|{stOwner:poss} Column", "The Column of the First Flight|The Jubilee Obelisk of the Railway Kings;The Pit Disaster Stone|The Stone of the Lost Balloon;The Stone Where the Bicycle Stopped|The Leaning Barometer Column;The Obelisk of Humming Copper|The Stone That Keeps Time"],
    tomb: ["The {stAdj} Tomb|{stOwner:poss} Tomb|{stMark} Mausoleum|Tomb of the {stFolk}", "The Glass Mausoleum of the Lord Inventor|The Iron Pyramid;The Tomb of the Crushed Riveters|The Body-Snatchers' Cage;The Tomb With a Speaking-Tube|The Hot-Water Mausoleum;The Tomb That Is Rewound Yearly|The Vault of the Spare Duke"],
  },
};

const both = (module, kind, [patterns, names], extra = {}) => [
  ...patterns.split("|").map((p) => ({ p, w: 6, f: "myth", ...extra, sty: [STYLE] })),
  ...frames(module, kind).map((e) => ({ ...e, ...(/\{town\}/.test(e.p) ? { self: true } : {}), ...extra, sty: [STYLE] })),
  ...whole(names).map((e) => ({ p: e.p, w: 1, f: "fixed", t: e.t, ...extra, sty: [STYLE] })),
];

if (process.argv[1]?.endsWith("content-urban.mjs")) {
  edit("street-names.json", (j) => {
    j.append("streets", both("streets", "streets", URBAN.streets.streets));
    j.append("squares", both("streets", "squares", URBAN.streets.squares));
    j.append("fantasyDistricts", both("streets", "districts", URBAN.streets.districts));
  });
  edit("inn-names.json", (j) => j.append("fantastic", Object.entries(URBAN.inns).flatMap(([kind, spec]) => both("inns", kind, spec, { kinds: [kind], house: false }))));
  edit("building-names.json", (j) => Object.entries(URBAN.buildings).forEach(([kind, spec]) => j.append(`kindShapes/${kind}`, both("buildings", kind, spec))));
  edit("monument-names.json", (j) => Object.entries(URBAN.monuments).forEach(([kind, spec]) => j.append(`kindShapes/${kind}`, both("monuments", kind, spec))));
}
