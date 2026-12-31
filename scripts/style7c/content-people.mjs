// Batch 7c, group 3 (people): steampunk's own shared shapes and whole names for the group modules, epithets, titles, family names and realms. The patterns read the lists of
// pools.mjs, copied into each file. Supernatural courts are offered in fantasy worlds only, so they have none. Run: node scripts/style7c/content-people.mjs. Idempotent.
import { readFileSync } from "node:fs";
import { edit } from "../style7a/insert.mjs";
import { BYNAME_POOLS, POOLS, poolEntries, STYLE, whole } from "./pools.mjs";

/** By module and type (or kind): patterns "a|b|c", then names "grand|..;grim|..;light|..;strange|..". */
export const GROUPS = {
  mysticOrders: {
    esoteric: ["The {stAdj} Lodge of {town}|{stMark} Lodge of {town}|{stOwner:poss} Circle of {town}", "The Grand Lodge of the Perpetual Engine|The Order of the Golden Mainspring;The Lodge of the Cold Furnace|The Brotherhood of the Black Valve;The Society of the Warm Teapot|The Order of the Mislaid Spectacles;The Order of the Second Clock-Face|The Circle That Meets in the Wires"],
    arcane: ["The {stAdj} College of {town}|{stMark} Adepts of {town}|{stOwner:poss} Laboratory of {town}", "The Imperial College of Aether|The Academy of Tamed Lightning;The Expelled Galvanists|The Laboratory of Stopped Hearts;The Society for Harmless Explosions|The College of Singed Moustaches;The Seminar of Speaking Machines|The Adepts of the Inner Dynamo"],
    holy: ["The {stAdj} Order of {town}|{stMark} Chapter of {town}|Brotherhood of the {stFolk}", "The Order of the Great Engineer|The Chapter of the Radiant Boiler;The Penitents of the Pit|The Sisters of the Smog Ward;The Order of Free Soup and Hymns|The Brothers of the Blessed Oil-Can;The Clockwork Friars|The Chapter of the Unlit Lamp"],
  },
  martialOrders: {
    unit: ["The {stAdj} Regiment of {town}|{stOwner:poss} Fusiliers of {town}|{stMark} Guards of {town}", "The Imperial Airship Marines|The Brass Lancers;The Scalded Hundred|The Gas-Mask Grenadiers;The Velocipede Hussars|The Tea-Urn Brigade;The Wind-Up Infantry|The Regiment of Spare Parts"],
    chivalric: ["The {stAdj} Knights of {town}|Knights of the {stMark} of {town}|{stOwner:poss} Order of {town}", "The Knights of the Iron Horse|The Order of the Golden Propeller;The Knights of the Broken Piston|The Order of the Mourning Whistle;The Order of the Polished Goggles|The Knights of the Penny-Farthing;The Knights Who Never Unscrew Their Helms|The Order of the Living Armour"],
    mercenary: ["The {stAdj} Company of {town}|{stOwner:poss} Irregulars of {town}|{stMark} Rifles of {town}", "The Sky Freebooters|The Ten-Guinea Dragoons;The Strike-Breakers' Company|The Vitriol Boys;The Moderately Accurate Rifles|The Cash-on-Delivery Grenadiers;The Automaton Free Company|The Company With One Shared Heart"],
  },
  underworldGroups: {
    thieves: ["The {stAdj} Thieves of {town}|{stOwner:poss} Light-Fingers of {town}|{stMark} Cracksmen of {town}", "The Crown Jewel Balloonists|The Gentlemen of the Night Express;The Coffin-Lid Cracksmen|The Pickpockets of the Fever Ward;The Umbrella-Stand Burglars|The Clumsy Cracksmen;The Magnetic Fingers|The Thieves Inside the Clock"],
    assassins: ["The {stAdj} Blades of {town}|{stOwner:poss} Silence of {town}|{stMark} Poisoners of {town}", "The Velvet Regicides|The Opera-Box Marksmen;The Gas-Tap Killers|The Order of the Last Whistle;The Exploding Cigar Club|The Assassins by Appointment;The Clockwork Spiders|The Smiling Automatons"],
    gang: ["The {stAdj} Gang of {town}|{stOwner:poss} Boys of {town}|{stMark} Mob of {town}", "The Kings of the Coal Wharf|The Silver Cane Swells;The Vitriol-Alley Mob|The Brass Knuckle Orphans;The Bowler-Hat Rowdies|The Toffee-Hammer Boys;The Goggle-Eyed Gang|The Lamp-Snuffers"],
  },
  tradeGuilds: {
    craft: ["The {stAdj} Guild of {town}|{stMark} Wrights of {town}|Guild of the {stFolk}", "The Worshipful Dynamo-Wrights|The Guild of Airship Builders;The Coffin-Boiler Makers|The Guild of False Limbs;The Guild of Whistle Tuners|The Goggle-Polishers' Guild;The Makers of Glass Eyes and Glass Hearts|The Guild of Artificial Songbirds"],
    merchant: ["The {stAdj} Traders of {town}|{stMark} Trading House of {town}|{stOwner:poss} Emporium of {town}", "The Aerial Merchant Princes|The Universal Emporium;The Bankrupt Stock Company|The Dealers in Dead Men's Boots;The Patent Moustache-Wax Company|Crumpet and Cog;The Dealers in Bottled Weather|The Emporium of Second-Hand Memories"],
    chartered: ["The {stAdj} Chartered Company of {town}|{stMark} Charter Company of {town}|{stOwner:poss} Charter of {town}", "The Honourable Airship Company|The Imperial Aether Company;The Company of the Broken Treaty|The Indentured Labour Company;The Royal Marmalade Company|The Chartered Balloon Excursions;The Company Chartered to Mine the Moon|The Hollow Earth Company"],
  },
  adventureCompanies: {
    company: ["The {stAdj} Company of {town}|{stOwner:poss} Adventurers of {town}|{stMark} Company of {town}", "The Society of Gallant Aeronauts|The Extraordinary Voyagers;The Company of the Crashed Balloon|The Uninsured;The Explorers' Tea Club|The Wrong-Map Adventurers;The Company From the Hollow Earth|The Travellers in the Iron Mole"],
    expedition: ["The {stAdj} Expedition from {town}|{stOwner:poss} Expedition to {town}|{stMark} Voyage from {town}", "The Imperial Subterranean Expedition|The Grand Polar Airship Voyage;The Expedition of Frozen Boilers|The Search for the Lost Search Party;The Expedition With Nine Hampers|The Round-the-World Bicycle Wager;The Expedition to the Inside of the Storm|The Voyage by Cannon to the Moon"],
    hunters: ["The {stAdj} Hunters of {town}|{stOwner:poss} Hunters of {town}|{stMark} Trackers of {town}", "The Royal Leviathan Hunt|The Sky-Serpent Harpooners;The Runaway Convict Hunters|The Body-Snatcher Catchers;The Butterfly Net Irregulars|The Escaped Parrot Patrol;The Hunters of Feral Machines|The Ghost-Lamp Trackers"],
  },
  powerFactions: {
    council: ["The {stAdj} Council of {town}|{stOwner:poss} Committee of {town}|Council of the {stFolk}", "The Concert of Engine Lords|The High Board of Progress;The Smog Committee|The Council of Mill Owners;The Committee on Hat Sizes|The Council of Conflicting Timetables;The Council of Calculating Engines|The Board That Meets in a Balloon"],
    faction: ["The {stAdj} League of {town}|{stMark} Party of {town}|Friends of the {stFolk}", "The Party of Perpetual Progress|The Crown and Engine League;The Machine-Breakers' League|The Party of the Ten-Hour Day;The Shorter Sermons Party|The League for Better Biscuits;The Automaton Franchise League|The Party of Yesterday's Tomorrow"],
    secret: ["The {stAdj} Cabal of {town}|{stOwner:poss} Whisper in {town}|Cabal of the {stMark} of {town}", "The Hidden Shareholders of the World|The Velvet Governor;The Black Ledger|The Bomb-Makers' Reading Circle;The Cabal of the Shared Moustache|The Conspiracy of Tea-Ladies;The Hand on the Mainspring|The Voices in the Pneumatic Tube"],
  },
};

/** Epithets, titles and family names (by kind), and realms (by character). */
export const BYNAMES = {
  epithets: {
    character: ["the {stAdj}|of the {stFolk}|{stWord}-Hearted", "the Unsinkable|the Steam-Willed;the Boiler-Burned|the Cold Furnace;the Forever Late for Trains|the Tea-Steadied;the Twice-Wound|the Ticking"],
    deeds: ["the {stWord}-Breaker|Bane of the {stFolk}|the {stAdj} Traveller", "the Conqueror of the Upper Air|the Tunneller of Nine Mountains;the Mill-Burner|the Wrecker of the Night Express;the Winner of the Balloon Wager|the Exploder of Kettles;the Walker Beneath the Earth|the Builder of Her Own Heart"],
    mystic: ["the {stAdj} Seer|{stWord}-Touched|Voice of the {stFolk}", "the Lightning-Tamer|the Oracle of the Great Engine;the Fever-Lamp Prophet|the Listener to Dead Wires;the Table-Rapper|the Reader of Tea-Leaves and Timetables;the Aether-Drunk|the Hearer of Clocks"],
  },
  titles: {
    rank: ["Marshal of the {stFolk}|{stAdj} Admiral|Captain of the {stMark} Guard", "Grand Admiral of the Upper Air|Field Marshal of the Land-Ironclads;Colonel of the Scalded Hundred|Commandant of the Prison Boilers;Commodore of Pleasure Balloons|Brigadier of Bicycles;Captain by Punched Card|General of the Wound-Down Host"],
    office: ["Keeper of the {stMark} Seal|Engineer to the {stFolk}|Inspector of {stAdj} Works", "Lord High Engineer|Governor of the Aerial Dominions;Coroner of Boiler Deaths|Receiver of Bankrupt Mills;Comptroller of Crumpets|Inspector of Whistles;Winder of the Great Clock|Interpreter to the Automatons"],
    style: ["the {stAdj} Excellency|Heir to the {stMark} Fortune|Patron of the {stFolk}", "Light of the Gaslit Empire|Holder of a Thousand Patents;Last Shareholder of a Ruined House|Terror of the Workhouse;Champion of the Three-Legged Velocipede Race|Undefeated at Whist Aloft;Born by Clockwork|Twice Buried, Once Rewound"],
  },
  family: {
    patronymic: ["{stWord}son|{stWord}-Born|Child of the {stFolk}", "Engineborn|Brasson;Sootson|Orphanson;Kettleson|Whistleson;Clocksdaughter|Sparkborn"],
    occupational: ["{stWord}wright|{stWord}man|{stWord}smith", "Enginewright|Goldvalve;Slagman|Vitriolman;Crumpetman|Bellowsmith;Sparkwright|Orreryman"],
    place: ["{stWord}ton|{stWord}field|{stWord}side", "Highfunnel|Crownworks;Cinderheap|Blackflue;Kettleby|Whistlestop;Lampmere|Clockhollow"],
  },
};

export const REALMS = {
  territorial: ["The {stAdj} {form} of {place}|{form} of the {stFolk}|The {stMark} {form} of {place}", "The Empire of the Upper Air|The Concert of the Seven Crowns;The Bankrupt Principality|The Dominion of Smoke;The Grand Duchy of Marmalade|The Republic of Reasonable Hats;The Clockwork Kingdom|The Empire Under the Earth"],
  religious: ["The {stAdj} See of {place}|The {stMark} Theocracy of {place}|Holy {form} of the {stFolk}", "The Holy See of the Great Engine|The Theocracy of the First Spark;The Penitential Collieries|The Diocese of Ash;The Parish-Republic of Hot Soup|The See of the Blessed Kettle;The Realm of the Praying Machines|The Theocracy of the Stopped Clock"],
  military: ["The {stAdj} Protectorate of {place}|{stOwner:poss} Admiralty of {place}|The {stMark} Marches of {place}", "The Sky-Ironclad Protectorate|The Airship Admiralty;The Garrison of the Gassed Valleys|The Occupied Coalfields;The Protectorate of Fancy Uniforms|The Bicycle Marches;The Wound-Up Garrison State|The Marches of the Walking Forts"],
  merchant: ["The {stAdj} Trading Republic of {place}|{stOwner:poss} Free Port of {place}|The {stMark} League of {place}", "The Merchant Republic of the Air Lanes|The Golden Freight League;The Mortgaged Republic|The Smugglers' Concessions;The Free Port of Toffee and Tin|The Bargain Boiler Republic;The League of Vanishing Warehouses|The Republic That Trades in Hours"],
  colonial: ["The {stAdj} Colony of {place}|{stOwner:poss} Settlement of {place}|The {stMark} Territory of {place}", "The Crown Colony of the Upper Air|The Imperial Undersea Dominions;The Convict Balloon Colony|The Abandoned Concession;The Colony of Homesick Gardeners|The Territory of Too Many Governors;The Colony Inside the Volcano|The First Lunar Dominion"],
  corporate: ["The {stAdj} Company Lands of {place}|{stOwner:poss} Chartered Territory of {place}|The {stMark} Company of {place}", "The Honourable Aether Company Dominions|The Railway Kings' Concession;The Chain-Gang Concession|The Company of the Starving Coast;The Jam Company Domains|The Patent Medicine Republic;The Company That Owns the Night|The Lease of the Hollow Earth"],
};

const S = ["SP"];
const sty = [STYLE];
const group = ([patterns, names]) => [
  ...patterns.split("|").map((p) => ({ p, f: "B", w: 6, s: S, ...(/\{town[}:]/.test(p) ? { self: false } : {}), sty })),
  ...whole(names).map((e) => ({ p: e.p, f: "B", w: 1, t: e.t, s: S, sty })),
];
/** An epithet or title shape: `kind`, a join for epithets. */
const shape = (kind, [patterns, names], join) => {
  const joined = (p) => (join ? { join: /^the /.test(p) ? "the" : "bare" } : {});
  return [
    ...patterns.split("|").map((p) => ({ kind, p, ...joined(p), w: 6, f: "myth", s: S, sty })),
    ...whole(names).map((e) => ({ kind, p: e.p, ...joined(e.p), w: 1, f: "fixed", t: e.t, s: S, sty })),
  ];
};
const form = ([patterns, names]) => [
  ...patterns.split("|").map((p) => ({ p, l: "both", w: 6, f: "myth", s: S, sty })),
  ...whole(names).map((e) => ({ p: e.p, l: "both", w: 1, f: "fixed", t: e.t, s: S, sty })),
];
const realm = ([patterns, names]) => [
  ...patterns.split("|").map((p) => ({ p, w: 6, short: "same", ...(p.includes("{form}") ? {} : { g: "admin" }), f: "myth", sty })),
  ...whole(names).map((e) => ({ p: e.p, w: 1, short: "same", g: "admin", t: e.t, f: "fixed", sty })),
];

if (process.argv[1]?.endsWith("content-people.mjs")) {
  const lists = Object.entries(poolEntries());
  const data = JSON.parse(readFileSync(new URL("../../packages/core/src/data/group-names.json", import.meta.url), "utf8"));
  edit("group-names.json", (j) => {
    for (const [name, entries] of lists) j.list(name, entries);
    for (const [module, types] of Object.entries(GROUPS)) {
      const f = data.families.findIndex((x) => x.section === module);
      for (const [type, spec] of Object.entries(types)) j.append(`families/${f}/types/${data.families[f].types.findIndex((t) => t.key === type)}/shapes`, group(spec));
    }
  });
  edit("bynames.json", (j) => {
    for (const [name, entries] of Object.entries(poolEntries({ ...POOLS, ...BYNAME_POOLS }))) j.list(name, entries);
    for (const [kind, spec] of Object.entries(BYNAMES.epithets)) j.append("epithets/shapes", shape(kind, spec, true));
    for (const [kind, spec] of Object.entries(BYNAMES.titles)) j.append("titles/shapes", shape(kind, spec, false));
    for (const [kind, spec] of Object.entries(BYNAMES.family)) j.append(`family/styleForms/${kind}`, form(spec));
  });
  edit("realms.json", (j) => {
    for (const [name, entries] of lists) j.list(name, entries);
    for (const [character, spec] of Object.entries(REALMS)) {
      j.array("styleShapes", character);
      j.append(`styleShapes/${character}`, realm(spec));
    }
  });
}
