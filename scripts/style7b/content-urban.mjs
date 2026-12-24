// Batch 7b, group 2 (urban): space opera's and science fiction's own shared shapes and whole names for streets and districts, inns and bars, buildings and monuments. The words are
// pools.mjs's. Run: node scripts/style7b/content-urban.mjs, then npm run tables. Idempotent.
import { edit } from "../style7a/insert.mjs";
import { frames, STYLE, whole } from "./pools.mjs";

/** Per module and kind: for each style, patterns split by "|", then eight whole names, "grand|grand;grim|grim;light|light;strange|strange". */
export const URBAN = {
  streets: {
    streets: {
      so: ["The {soAdj} Way|{soMark} Street|{soOwner:poss} Row|Avenue of the {soFolk}", "The Avenue of Captured Banners|Star Emperor's Mall;Deserters' Gangway|The Street of Dead Pilots;Lost Luggage Lane|The Moving Pavement That Doesn't;The Street of Borrowed Gravity|Hologram Row"],
      sf: ["{sfMark} Street|{sfOwner:poss} Walk|Corridor {sfCode}|The {sfAdj} Walkway", "Founders' Concourse|Charter Avenue;Decompression Alley|Shutdown Street;Hot Noodle Corridor|Tea Trolley Lane;The Upside-Down Street|The Street Below the Tanks"],
    },
    squares: {
      so: ["The {soAdj} Plaza|{soMark} Square|{soOwner:poss} Square|Plaza of the {soFolk}", "The Plaza of a Hundred Worlds|Fleet Triumph Square;The Square of the Executed Duke|Surrender Plaza;The Bazaar of Slightly Used Ships|The Space Cooks' Cook-Off;The Square of Silent Holograms|The Plaza Where Gravity Changes"],
      sf: ["{sfMark} Plaza|{sfOwner:poss} Square|Atrium {sfCode}|The {sfAdj} Atrium", "Charter Day Plaza|The Glass Roof Square;Ration Queue Square|Muster Point Square;Dodgeball Atrium|Swap Meet Plaza;The Rotating Plaza|The Square Outside the Clock"],
    },
    districts: {
      so: ["The {soAdj} Quarter|{soMark} District|Quarter of the {soFolk}|{soOwner:poss} Ward", "The Embassy Rings|The Star Throne Heights;The Undocked Quarter|The Exile Decks;The Pirates' Retirement Village|The Good Noodle Quarter;The Quarter of Unborn Minds|The District Behind the Sky"],
      sf: ["The {sfMark} District|Block {sfCode}|{sfOwner:poss} Quarter|The {sfAdj} Sector", "The Original Domes|Charter Heights;The Condemned Ring|The Unheated Levels;The Laundry Levels|The Never-Finished Quarter;The Half-Gravity District|The Quarter With No Windows"],
    },
  },
  inns: {
    inn: {
      so: ["the {soAdj} Berth|the {soOwner:poss} Rest|the {soMark} Lodge|the Lodge of the {soFolk}", "the Star Empress's Guesthouse|the Grand Hyperspace Hotel;the Fugitive's Bunk|the Last Bed Before the Void;the Pilot's Pillow|the Snoring Automaton;the Inn Between Two Jumps|the Room With Nine Moons"],
      sf: ["the {sfMark} Lodge|the {sfOwner:poss} Bunk|the {sfAdj} Hostel|Capsules {sfCode}", "the Founders' Hotel|the Panorama Dome Hotel;the Stranded Passenger|the Curfew Hostel;the Lumpy Bunk|the Warm Socks;the Gravity Optional|the Eight-Hour Night"],
    },
    tavern: {
      so: ["the {soAdj} Tankard|the {soOwner:poss} Flask|the {soMark} Tavern|the Tavern of the {soFolk}", "the Toast of Admirals|the Crown and Comet;the Hanged Mutineer|the Exile's Last Glass;the Tipsy Automaton|the Smuggler's Alibi;the Glass That Refills Itself|the Tavern on No Chart"],
      sf: ["the {sfMark} Arms|the {sfOwner:poss} Pint|the {sfAdj} Taproom", "the Charter Arms|the First Barrel;the Cracked Visor|the Missing Shift;the Hydroponic Hop|the Leaky Valve;the Floating Pint|the Slow Clock"],
    },
    eating: {
      so: ["the {soAdj} Galley|the {soOwner:poss} Table|the {soMark} Kitchen|the Table of the {soFolk}", "the Banquet of a Hundred Worlds|the Golden Galley;the Condemned Man's Diner|the Siege Kitchen;the Five-Tentacled Chef|the Bottomless Noodle Bowl;the Soup That Looks Back|the Table Outside Time"],
      sf: ["the {sfMark} Canteen|the {sfOwner:poss} Kitchen|the {sfAdj} Diner|Canteen {sfCode}", "the Harvest Dome Restaurant|the Founders' Table;the Ration Counter|the Reheated;the Real Egg|the Second Helping;the Printed Lunch|the Midnight Breakfast"],
    },
    bar: {
      so: ["the {soAdj} Lounge|the {soOwner:poss} Bar|the {soMark} Bar|the Bar of the {soFolk}", "the Star Court Lounge|the Admiral's Hour;the Bounty Board|the Traitor's Toast;the Wobbly Hyperdrive|the Lucky Asteroid;the Bar Outside the Hour|the Glass Nebula"],
      sf: ["the {sfMark} Bar|the {sfOwner:poss} Bar|the {sfAdj} Lounge|Bar {sfCode}", "the Observation Lounge|the Docking Clamp;the Low Oxygen|the Redundancy;the Spare Fuse|the Clocking-Off;the Dark Side Lounge|the Signal Delay"],
    },
  },
  buildings: {
    defence: {
      so: ["The {soAdj} Citadel|{soMark} Bastion|{soOwner:poss} Fortress|Bastion of the {soFolk}", "The Citadel of a Thousand Guns|The Star Throne's Shield;The Fort of the Last Garrison|The Betrayers' Keep;The Fortress With the Broken Doorbell|Fort Probably Fine;The Bastion Grown From Crystal|The Fortress That Orbits Itself"],
      sf: ["{sfMark} Barracks|Battery {sfCode}|{sfOwner:poss} Post|The {sfAdj} Bunker", "The Meteor Defence Tower|Perimeter One;The Sealed Bunker|Riot Control Post;The Lost Property Guardhouse|Checkpoint Biscuit;The Silent Radar Post|The Unmanned Battery"],
    },
    residence: {
      so: ["The {soAdj} Palace|{soMark} House|{soOwner:poss} Palace|House of the {soFolk}", "The Palace of Nine Moons|The Summer Citadel of the Sun Dukes;The House of the Vanished Heirs|The Usurper's Gilded Cage;The Pirate's Second-Best Villa|The Automaton Butler's House;The Palace Folded in a Box|The House of Living Glass"],
      sf: ["{sfMark} House|Habitat {sfCode}|{sfOwner:poss} Quarters|The {sfAdj} Apartments", "Founders' Terrace|The Skylight Residences;Eviction Tower|The Unheated Flats;Thin Walls House|The Shared Kettle;The Sideways Apartments|Sleep Block Nowhere"],
    },
    civic: {
      so: ["The {soAdj} Senate|{soMark} Hall|{soOwner:poss} Court|Hall of the {soFolk}", "The Senate of the Hundred Suns|The Hall of Star Treaties;The Tribunal of Exile|The Court of the Star-Killers;The Ministry of Lost Spaceships|The Bureau of Alien Small Talk;The Hall Where Minds Vote|The Archive of Unhappened Wars"],
      sf: ["{sfMark} Hall|Office {sfCode}|{sfOwner:poss} Office|The {sfAdj} Assembly", "The Charter Hall|The Colony Assembly;The Rationing Office|The Accident Inquiry Rooms;The Complaints Hatch|The Permit Office, Closed for Lunch;The Automated Courthouse|The Time Zone Office"],
    },
  },
  monuments: {
    statue: {
      so: ["The {soAdj} Statue|{soOwner:poss} Statue|Statue of the {soOwner}|{soMark} Colossus", "The Colossus of the First Emperor|The Star Empress Triumphant;The Toppled Tyrant|The Weeping Admiral;The Statue of the Wrong Hero|The Saluting Automaton;The Statue Seen From Orbit|The Statue That Blinks in Code"],
      sf: ["Statue of the {sfOwner}|{sfOwner:poss} Statue|The {sfAdj} Statue", "The First Footprint in Bronze|The Welder and Child;The Empty Pressure Suit|The Statue of the Unpaid;The Bronze Tea Urn|The Dockers' Dog;The Printed Giant|The Statue With No Plaque"],
    },
    stone: {
      so: ["The {soAdj} Monolith|{soMark} Stone|Stone of the {soFolk}", "The Treaty Stone of the Star Houses|The Obelisk of Conquered Suns;The Stone of the Erased Names|The Casualty Obelisk;The Lucky Meteorite|The Stone Everyone Kisses Before Launch;The Monolith With a Pulse|The Stone in Nine Languages"],
      sf: ["{sfMark} Stone|Marker {sfCode}|Stone of the {sfFolk}|The {sfAdj} Marker", "The Colony Datum Stone|The Hundredth Harvest Stone;The Blast Marker|The Closed Mine Stone;The Stone From Home|Good Dog Stone;The Core Sample|The Stone That Sets Off Detectors"],
    },
    tomb: {
      so: ["The {soAdj} Tomb|{soOwner:poss} Tomb|{soMark} Mausoleum|Tomb of the {soFolk}", "The Star-Mausoleum of the Emperors|The Tomb of the Grand Fleet;The Tomb of the Unforgiven Regent|The Crypt of Frozen Traitors;The Retired Pirate's Marble Rocket|The Tomb With a Gift Shop;The Tomb With Two Occupants, Both Him|The Sarcophagus That Dreams"],
      sf: ["{sfOwner:poss} Grave|{sfMark} Columbarium|Vault {sfCode}|Grave of the {sfFolk}", "The Founders' Vault|The Colony Columbarium;The Unrecovered|The Missing Shift's Cenotaph;Grandad's Rover|The Garden Compost Memorial;The Orbiting Urn|The Cold Sleep Vault"],
    },
  },
};

/** Patterns and whole names of one kind for both styles; `extra` goes on every entry. */
const both = (module, kind, spec, extra = {}) => Object.keys(STYLE).flatMap((style) => [
  ...spec[style][0].split("|").map((p) => ({ p, w: 6, f: "myth", ...extra, sty: [STYLE[style]] })),
  ...frames(module, kind, style).map((e) => ({ ...e, ...(/\{town\}/.test(e.p) ? { self: true } : {}), ...extra, sty: [STYLE[style]] })),
  ...whole(spec[style][1]).map((e) => ({ p: e.p, w: 1, f: "fixed", t: e.t, ...extra, sty: [STYLE[style]] })),
]);

if (process.argv[1]?.endsWith("content-urban.mjs")) {
  edit("street-names.json", (j) => {
    j.append("streets", both("streets", "streets", URBAN.streets.streets));
    j.append("squares", both("streets", "squares", URBAN.streets.squares));
    j.append("fantasyDistricts", both("streets", "districts", URBAN.streets.districts));
  });
  edit("inn-names.json", (j) => j.append("fantastic", Object.entries(URBAN.inns).flatMap(([kind, spec]) => both("inns", kind, spec, { kinds: [kind], house: false }))));
  // Space opera's answer to science fiction's landmarks (Hab Module 7): any kind of building, so the kinds the style writes no names for have some.
  edit("building-names.json", (j) => j.append("scifi/shapes", ["the {soAdj} {sciFiLandmark}", "{soMark} {sciFiLandmark}", "{soOwner:poss} {sciFiLandmark}"].map((p) => ({ p, w: 5, sty: [STYLE.so] }))));
  edit("building-names.json", (j) => Object.entries(URBAN.buildings).forEach(([kind, spec]) => j.append(`kindShapes/${kind}`, both("buildings", kind, spec))));
  // Memorials had only a few future names, so one of them (the Wall of Names) came up in every culture.
  edit("monument-names.json", (j) => j.append("scifi/shapes", Object.entries({
    so: ["House {founder} Memorial", "{founder:poss} {soMark} Cenotaph", "the {soAdj} Cenotaph of {town}", "Memorial to the {soFolk}"],
    sf: ["{founder} Memorial Wall", "{town} {sfMark} Memorial", "{founder:poss} Memorial Garden", "Memorial to the {sfFolk}"],
  }).flatMap(([style, list]) => list.map((p) => ({ p, w: /\{(so|sf)Folk\}/.test(p) ? 5 : 16, kinds: ["memorial"], ...(/\{town\}/.test(p) ? { self: true } : {}), sty: [STYLE[style]] })))));
  edit("monument-names.json", (j) => Object.entries(URBAN.monuments).forEach(([kind, spec]) => j.append(`kindShapes/${kind}`, both("monuments", kind, spec))));
}
