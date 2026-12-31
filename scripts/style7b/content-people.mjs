// Batch 7b, group 3 (people): space opera's and science fiction's own shared shapes and whole names for the group modules, epithets, titles, family names and realms. The patterns
// read the lists of pools.mjs, copied into each file. Supernatural courts are offered in no future genre, so they have none. Run: node scripts/style7b/content-people.mjs. Idempotent.
import { readFileSync } from "node:fs";
import { edit } from "../style7a/insert.mjs";
import { poolEntries, STYLE, whole } from "./pools.mjs";

/** By module and type (or kind): for each style, patterns "a|b|c", then names "grand|..;grim|..;light|..;strange|..". */
export const GROUPS = {
  mysticOrders: {
    esoteric: {
      so: ["The {soAdj} Order of {town}|{soMark} Lodge of {town}|{soOwner:poss} Circle of {town}", "The Order of the Thousand Suns|The Lodge of the Star Throne;The Brotherhood of the Dead Star|The Lodge of the Broken Oath-Ring;The Fellowship of the Second Moon Picnic|The Slightly Psychic Society;The Order of the Ninefold Song|The Circle of Unbodied Minds"],
      sf: ["The {sfAdj} Lodge of {town}|{sfMark} Lodge of {town}|{sfOwner:poss} Circle of {town}", "The Lodge of the First Light|The Founders' Lodge;The Lodge of the Missing Shift|The Last Candle Circle;The Secret Tea Society|The Order of the Working Kettle;The Lodge of the Radio Hush|The Circle Outside the Airlock"],
    },
    arcane: {
      so: ["The {soAdj} Conclave of {town}|{soMark} Adepts of {town}|{soOwner:poss} Adepts of {town}", "The High Conclave of Star-Readers|The Mind-Singers of the Throne-World;The Severed Conclave|The Adepts of the Black Sun;The Spoon-Benders' Union|The Guild of Accidental Telepaths;The Conclave of One Mind|The Listeners at the Gate"],
      sf: ["The {sfAdj} Institute of {town}|{sfMark} Institute of {town}|{sfOwner:poss} Seminar of {town}", "The Institute of Deep Theory|The Long Equation;The Discredited Institute|The Unfunded Seminar;The Society for Improbable Results|The Whiteboard Club;The Institute of Unrepeatable Results|The Double-Blind Circle"],
    },
    holy: {
      so: ["The {soAdj} Order of {town}|{soMark} Chapter of {town}|Brotherhood of the {soFolk}", "The Order of the Living Star|The Chapter of the Radiant Gate;The Penitents of the Burned World|The Order of the Last Sunset;The Brothers of the Blessed Landing|The Order of Hospitable Automatons;The Order That Prays in Hyperspace|The Chapter of the Silent Signal"],
      sf: ["The {sfAdj} Mission of {town}|{sfMark} Mission of {town}|Chaplains of the {sfFolk}", "The Mission of the First Dome|The Order of the Long Crossing;The Chaplains of the Condemned Ring|The Mission of Empty Berths;The Order of Hot Soup|The Sunday Airlock Choir;The Order of the Unanswered Call|The Contemplatives of the Far Side"],
    },
  },
  martialOrders: {
    unit: {
      so: ["The {soAdj} Legion of {town}|{soOwner:poss} Guard of {town}|{soMark} Marines of {town}", "The Star Throne Guard|The Ten Thousand Suns Regiment;The Decimated Third Legion|The Orphans of the Fleet;The Mess Hall Marauders|The Fighting Galley Cooks;The Regiment of One Man, Copied|The Ghost Fleet Marines"],
      sf: ["{sfMark} Platoon of {town}|{sfOwner:poss} Platoon of {town}|The {sfAdj} Regiment of {town}", "The First Colonial Rifles|The Orbital Guards;The Thinned Ranks|The Breach Platoon;The Muddy Boots Brigade|The Late for Breakfast Platoon;The Remote Regiment|The Zero-G Fusiliers"],
    },
    chivalric: {
      so: ["The {soAdj} Knights of {town}|Knights of the {soMark} of {town}|{soOwner:poss} Paladins of {town}", "The Knights of the Star Crown|The Paladins of the Thousand Worlds;The Knights of the Fallen House|The Order of the Black Lance;The Knights of the Rented Starfighter|The Order of the Gallant Navigator;The Knights Who Duel by Thought|The Order of the Empty Armour"],
      sf: ["The {sfAdj} Order of {town}|Order of the {sfMark} of {town}|{sfOwner:poss} Order of {town}", "The Order of the First Lander|The Order of the Golden Tether;The Order of the Broken Seal|The Order of Lost Crews;The Order of the Spanner|The Honourable Order of Overtime;The Order of the Dark Dish|The Order of the Turning Ring"],
    },
    mercenary: {
      so: ["The {soAdj} Company of {town}|{soOwner:poss} Raiders of {town}|{soMark} Lances of {town}", "The Golden Comet Company|The Free Admirals;The Burned Contract Company|The Widowmakers of the Rim;The Mostly Reliable Company|The Discount Dreadnoughts;The Company Paid in Memories|The Lances of No World"],
      sf: ["{sfMark} Contractors of {town}|{sfOwner:poss} Company of {town}|The {sfAdj} Security of {town}", "The Long Haul Rangers|Keystone Protective;The Unpaid Invoice Company|The Coldcore Contractors;The Nine-to-Five Guns|Guns and Sandwiches;The Remote Contractors|The Company With No Address"],
    },
  },
  underworldGroups: {
    assassins: {
      so: ["The {soAdj} Blades of {town}|{soOwner:poss} Silence of {town}|{soMark} Knives of {town}", "The Regicides of the Star Court|The Velvet Void;The Red Airlock|The Order of the Last Breath of Air;The Courteous Killers' Club|The Assassins With Excellent Reviews;The Hand Behind the Hologram|The Blades of Yesterday's Clone"],
      sf: ["The {sfAdj} Fixers of {town}|{sfMark} Fixers of {town}|{sfOwner:poss} Silence of {town}", "The Boardroom Knives|The Platinum Contract;The Loose Tether|The Closed Airlock;The Accident Department|The Retirement Planners;The Unlogged Visitors|The Static on the Line"],
    },
    gang: {
      so: ["The {soAdj} Gang of {town}|{soOwner:poss} Crew of {town}|{soMark} Runners of {town}", "The Dukes of the Lower Decks|The Crownless Kings;The Void-Scar Mob|The Coffin Berth Boys;The Hover-Hooligans|The Noodle Bar Mob;The Gang With One Face|The Echo-Gate Boys"],
      sf: ["The {sfAdj} Gang of {town}|{sfMark} Boys of {town}|{sfOwner:poss} Mob of {town}", "The Top Deck Mob|The Founders' Grandsons;The Coolant Gang|The Oxygen Thieves;The Laundry Level Lot|The Spanner Boys;The Dead Channel Crew|The Night-Side Mob"],
    },
    syndicate: {
      so: ["The {soAdj} Syndicate of {town}|{soMark} Cartel of {town}|{soOwner:poss} Syndicate of {town}", "The Syndicate of the Nine Moons|The Sun Dukes' Private Business;The Slave-Gate Cartel|The Black Nebula Syndicate;The Counterfeit Antiques Syndicate|The Cartel of Fake Moon-Rocks;The Syndicate of Borrowed Bodies|The Cartel That Trades in Futures, Literally"],
      sf: ["The {sfAdj} Syndicate of {town}|{sfMark} Syndicate of {town}|{sfOwner:poss} Racket of {town}", "The Harbour Board|The Platinum Tether;The Water Racket|The Bad Air Syndicate;The Black Market Cheese Ring|The Spare Parts Syndicate;The Syndicate in the Signal|The Phantom Payroll"],
    },
  },
  tradeGuilds: {
    craft: {
      so: ["The {soAdj} Guild of {town}|{soMark} Wrights of {town}|Guild of the {soFolk}", "The Star-Crown Jewellers|The Guild of Dreadnought-Wrights;The Guild of Coffin-Ship Builders|The Scrappers of Fallen Fleets;The Guild of Automaton Tailors|The Hyperdrive Tinkers;The Guild of Dream-Engine Makers|The Weavers of Solid Light"],
      sf: ["{sfMark} Fabricators of {town}|{sfOwner:poss} Workshop of {town}|The {sfAdj} Works of {town}", "The Master Welders|The Dome Glaziers' Guild;The Asbestos Strippers|The Hull Breach Repairers;The Kettle Descalers' Guild|The Society of Practical Plumbers;The Zero-G Glassblowers|The Guild of Unmanned Hands"],
    },
    merchant: {
      so: ["The {soAdj} Traders of {town}|{soMark} Trading House of {town}|{soOwner:poss} Trading Company of {town}", "The Merchant Princes of the Core|The Hundred Worlds Trading House;The Salvagers of Dead Worlds|The Blackstar Traders;The Honest Used Starship Company|The Two-for-One Traders;The Dealers in Bottled Starlight|The Merchants of Untranslatable Goods"],
      sf: ["{sfMark} Traders of {town}|{sfOwner:poss} Supply of {town}|The {sfAdj} Trading Company of {town}", "Landfall General Trading|The Keystone Exchange;The Rationed Goods Company|Repossession Traders;Tea, Tape and Toothpaste|The Everything But Cheese Company;The Automatic Merchant|The Slow Freight Company"],
    },
    chartered: {
      so: ["The {soAdj} Charter Company of {town}|{soMark} Chartered Company of {town}|{soOwner:poss} Charter of {town}", "The Honourable Star Throne Company|The Imperial Gate Company;The Company of the Conquered Rim|The Voided Charter;The Royal Company of Moon Cheese|The Chartered Holiday Fleet;The Company of the Far Side of Time|The Charter Nobody Can Translate"],
      sf: ["{sfMark} Development Company of {town}|The {sfAdj} Colony Company of {town}|{sfOwner:poss} Charter of {town}", "The First Settlement Company|The Hundred-Year Lease Company;The Lapsed Charter Company|The Indenture Company;The Overdue Colony Company|The Colony Company, Under New Management;The Company That Owns the Weather|The Chartered Silence"],
    },
  },
  adventureCompanies: {
    company: {
      so: ["The {soAdj} Company of {town}|{soOwner:poss} Crew of {town}|{soMark} Crew of {town}", "The Heroes of the Thousand Worlds|The Star Throne's Champions;The Condemned Crew|The Last of the Fleet;The Wrong Ship Crew|The Heroes for Hire Purchase;The Crew From Next Week|The Company of Borrowed Faces"],
      sf: ["{sfMark} Crew of {town}|{sfOwner:poss} Crew of {town}|The {sfAdj} Crew of {town}", "The First Down Crew|The Deep Field Team;The Write-Offs|The No-Insurance Crew;The Odd Socks Crew|The Weekend Astronauts;The Long Sleep Crew|The Crew Not on the Manifest"],
    },
    expedition: {
      so: ["The {soAdj} Expedition from {town}|{soOwner:poss} Expedition to {town}|{soMark} Voyage from {town}", "The Grand Voyage Beyond the Rim|The Emperor's Star Survey;The Expedition to the Silent Worlds|The Voyage of No Survivors;The Expedition to the Edge and Back by Tea|The Navigators' Wrong Turn;The Expedition That Met Itself|The Voyage Through the Ninefold Gate"],
      sf: ["{sfMark} Survey of {town}|{sfOwner:poss} Expedition to {town}|The {sfAdj} Expedition to {town}", "The First Deep Survey|The Hundred-Year Expedition;The Relief Expedition|The Expedition of Record Losses;The Field Trip|The Expedition That Forgot the Tent Pegs;The One-Way Survey|The Unmanned Expedition"],
    },
    hunters: {
      so: ["The {soAdj} Hunters of {town}|{soOwner:poss} Hunters of {town}|{soMark} Trackers of {town}", "The Emperor's Bounty-Takers|The Star-Leviathan Hunters;The Hunters of Runaway Princes|The Warrant-Bearers of the Rim;The Bounty Bunglers|The Space Slug Catchers;The Hunters of the Unseen Fleet|The Trackers of Echoes in the Void"],
      sf: ["{sfMark} Trackers of {town}|{sfOwner:poss} Trackers of {town}|The {sfAdj} Recovery Team of {town}", "The Licensed Pursuit|The Long Range Recovery Team;The Repossession Crew|The Fugitive Desk;The Lost Drone Finders|The Rat Catchers of Deck Nine;The Signal Hunters|The Trackers of Dead Satellites"],
    },
  },
  powerFactions: {
    council: {
      so: ["The {soAdj} Council of {town}|{soOwner:poss} Senate of {town}|Council of the {soFolk}", "The Council of the Hundred Suns|The Star Senate;The War Council of the Ruined Worlds|The Council of Hostages;The Council of Long Lunches|The Committee for Alien Etiquette;The Council That Sits in Dreams|The Senate of Unborn Voices"],
      sf: ["{sfMark} Council of {town}|{sfOwner:poss} Committee of {town}|The {sfAdj} Council of {town}", "The Charter Council|The Assembly of Domes;The Emergency Committee|The Rationing Board;The Committee for the Biscuit Budget|The Subcommittee on Kettles;The Council in Four Time Zones|The Automated Council"],
    },
    faction: {
      so: ["The {soAdj} Faction of {town}|{soMark} Loyalists of {town}|Partisans of the {soFolk}", "The Restorers of the Star Throne|The Party of the Risen Sun-Fleet;The Faction of the Burned Flag|The Avengers of the Lost World;The Free Snacks Faction|The Party for Shorter Speeches;The Faction of the Second Self|The Voices of the Vanished"],
      sf: ["{sfMark} Party of {town}|The {sfAdj} Bloc of {town}|Friends of the {sfFolk}", "The Charter Party|The Free Orbit Movement;The Last Straw Movement|The Evictees' League;The Longer Weekend Party|The Better Coffee Bloc;The Party of the Long Signal|The Abstainers"],
    },
    secret: {
      so: ["The {soAdj} Cabal of {town}|{soOwner:poss} Whisper in {town}|Cabal of the {soMark} of {town}", "The Hidden Hand of the Star Court|The Secret Heirs;The Cabal of Dead Emperors|The Black Orbit;The Cabal of the Shared Umbrella|The Secret Society of Bad Pilots;The Cabal Beyond the Last Gate|The Ones Who Remember the Builders"],
      sf: ["{sfMark} Cell of {town}|The {sfAdj} Network of {town}|{sfOwner:poss} Contacts in {town}", "The Founders' Heirs|The Silent Majority Shareholders;The Black Budget|The Redacted;The After-Hours Committee|The Suggestion Box;The Dead Channel|The People Behind the Update"],
    },
  },
};

/** Epithets (by kind), titles, family names and realms (by character). */
export const BYNAMES = {
  epithets: {
    character: {
      so: ["the {soAdj}|of the {soFolk}|{soMark}-Hearted", "the Star-Willed|the Unconquered Sun;the Oath-Shattered|the Void-Hearted;the Occasionally Heroic|the Good in a Dogfight;the Many-Bodied|the Never-Sleeping"],
      sf: ["the {sfAdj}|of the {sfFolk}|{sfMark}-Minded", "the Unflappable|the Steady-Handed;the Burnt-Out|the Hard to Rescue;the Always Late|the Tea-Powered;the Offline|the Half-Listening"],
    },
    deeds: {
      so: ["the {soMark}-Breaker|Bane of the {soFolk}|the {soAdj} Voyager", "the Fleet-Breaker|the Liberator of Nine Moons;the World-Burner|the Kinslayer of the Star Court;the Three-Times-Crashed|the Winner of the Sandwich War;the Twice-Buried in Space|the Gate-Walker"],
      sf: ["the {sfMark}-Fixer|Saviour of the {sfFolk}|the {sfAdj} Walker", "the First Down|the Dome-Raiser;the Sole Survivor|the Strike-Breaker;the Fixer of Kettles|the Loser of Spanners;the Long Sleeper|the Walker Outside"],
    },
    mystic: {
      so: ["the {soAdj} Seer|{soMark}-Touched|Voice of the {soFolk}", "the Star-Speaker|the Oracle of a Thousand Worlds;the Mind-Burned|the Prophet of the Last Sun;the Mildly Telepathic|the Horoscope Admiral;the Dreamer in the Drive|the Ninefold"],
      sf: ["the {sfAdj} Listener|{sfMark}-Struck|Prophet of the {sfFolk}", "the Star-Counter|the Reader of Skies;the Doom-Modeller|the Fever-Dreamer;the Lucky Guesser|the Weather-Knee;the Signal-Hearer|the Dreamer in Cold Sleep"],
    },
  },
  titles: {
    rank: {
      so: ["Star-Marshal of the {soFolk}|{soAdj} Admiral|Lord of the {soMark} Gate", "Emperor of the Thousand Suns|Grand Admiral of the Endless Fleet;Lord of the Dead Worlds|Regent of Ashes and Orbit;Captain of the Emperor's Spare Ship|Vice-Admiral of Snacks;Voice of the Ninefold Choir|First Among the Clones"],
      sf: ["{sfMark} Commander|Marshal of the {sfFolk}|Controller, {sfCode}", "Governor of the First Colony|Commodore of the Outer Stations;Acting Commander, Sole Survivor|Warden of the Condemned Ring;Captain of the Tea Trolley|Deputy Assistant Astronaut;Commander in Cold Sleep|Officer of the Lost Watch"],
    },
    office: {
      so: ["Keeper of the {soMark} Seal|Navigator to the {soFolk}|Chancellor of the {soAdj} Court", "Keeper of the Star Throne|Herald of the Hundred Worlds;Executioner to the Sun Dukes|Keeper of the Exiles' Roll;Keeper of the Imperial Slippers|Steward of the Royal Noodles;Translator to the Silent|Keeper of the Unopened Gate"],
      sf: ["{sfMark} Officer|Steward of the {sfFolk}|Superintendent, {sfCode}", "Director of the First Dome|Keeper of the Colony Charter;Casualty Officer|Keeper of the Ration Book;Officer for Lost Socks|Head of Biscuits;Keeper of the Colony Clock|Liaison to the Machines"],
    },
    style: {
      so: ["the {soAdj} Majesty|Heir to the {soMark} Throne|Protector of the {soFolk}", "Light of Ten Thousand Worlds|Beloved of the Stars;Scourge of Rebel Moons|Last of a Burned House;Undefeated at Cards in Nine Systems|Patron of Slow Ships;Dreamed by the Gate|One in All Bodies"],
      sf: ["Friend of the {sfFolk}|Holder of the {sfMark} Medal|Trustee of the {sfFolk}", "First Citizen of the New World|Signatory of the Charter;Bearer of the Colony's Debts|Last Out of the Dome;Holder of the Good Parking Space|Three Times Employee of the Month;Resident of No Fixed Orbit|Citizen by Algorithm"],
    },
  },
  family: {
    patronymic: {
      so: ["{soMark}son|{soMark}-Born|Child of the {soFolk}", "Sunborn|Throneson;Voidheir|Exileson;Pilotson|Luckystar;Clonesdaughter|Ninefoldson"],
      sf: ["{sfMark}son|Child of the {sfFolk}|{sfMark}-Born", "Founderson|Domeborn;Shipwreckson|Debtborn;Kettleson|Dockson;Vatborn|Sleeperson"],
    },
    occupational: {
      so: ["{soMark}wright|{soMark}-Keeper|{soMark}pilot", "Starwright|Crownpilot;Reaverman|Wreckbreaker;Hoverwright|Galleycook;Gatesinger|Mindwright"],
      sf: ["{sfMark}man|{sfMark}wright|{sfMark}-Hand", "Domewright|Keystoner;Salvager|Coldhand;Kettlehand|Boltman;Signalman|Vatkeeper"],
    },
    place: {
      so: ["{soMark}haven|{soMark}hold|{soMark}fall", "Starhaven|Sunthrone;Wreckfall|Blackmoon;Moonmellow|Tailwind;Farsignal|Echovoid"],
      sf: ["{sfMark}field|{sfMark}ton|{sfMark}side", "Landfield|Firstdome;Slagheap|Coldside;Tankton|Greenlock;Farside|Underdome"],
    },
  },
};

export const REALMS = {
  territorial: {
    so: ["The {soAdj} {form} of {place}|{form} of the {soFolk}|The {soMark} {form} of {place}", "The Empire of Ten Thousand Suns|The Star Throne Dominion;The Dominion of Dead Worlds|The Exile Principality;The Duchy of Comfortable Moons|The Kingdom of Noodles and Starlight;The Realm Inside the Gate|The Dominion of Borrowed Time"],
    sf: ["The {sfAdj} {form} of {place}|{form} of the {sfFolk}|The {sfMark} {form} of {place}", "The Union of First Settlements|The Commonwealth of Domes;The Bankrupt Territories|The Evacuated Union;The Commonwealth of Slightly Late Shuttles|The Free State of Good Coffee;The Distributed Republic|The Territory With No Surface"],
  },
  religious: {
    so: ["The {soAdj} Theocracy of {place}|The {soMark} See of {place}|Holy {form} of the {soFolk}", "The Theocracy of the Living Star|The Radiant Star-See;The Penitent Worlds|The See of the Dead Sun;The Holy Realm of Safe Landings|The Theocracy of Friendly Saints;The See of the Ninefold Song|The Church of the Silent Gate"],
    sf: ["The {sfAdj} Communion of {place}|The {sfMark} Mission-State of {place}|Covenant of the {sfFolk}", "The Covenant of the First Landing|The Mission Territories;The Closed Communion|The Colony of Penitents;The Parish Beyond the Moon|The Communion of Warm Soup;The Church of the Long Signal|The Hermit Stations"],
  },
  military: {
    so: ["The {soAdj} Marches of {place}|{soOwner:poss} Admiralty of {place}|The {soMark} Protectorate of {place}", "The Star-Marshal's Dominion|The Fleet Protectorate of the Core;The Iron Orbit|The Marches of the Lost Legions;The Admiralty of Paper Hats|The Discount Protectorate;The Garrison at the End of Space|The Marches of Sleeping Fleets"],
    sf: ["The {sfAdj} Command of {place}|{sfMark} Military District of {place}|{sfOwner:poss} Command of {place}", "The Orbital Command|The Joint Defence Territories;The Martial Law Zone|The Occupied Stations;The Tea and Rifles Command|The Barely Armed District;The Uncrewed Command|The Dark Side District"],
  },
};

const both = (spec, make) => Object.keys(STYLE).flatMap((style) => make(spec[style], [STYLE[style]]));
const group = (spec) => both(spec, ([patterns, names], sty) => [
  ...patterns.split("|").map((p) => ({ p, f: "B", w: 6, s: ["SF"], ...(/\{town[}:]/.test(p) ? { self: false } : {}), sty })),
  ...whole(names).map((e) => ({ p: e.p, f: "B", w: 1, t: e.t, s: ["SF"], sty })),
]);
/** An epithet or title shape: `kind`, a join for epithets. */
const shape = (kind, spec, join) => both(spec, ([patterns, names], sty) => {
  const joined = (p) => (join ? { join: /^the /.test(p) ? "the" : "bare" } : {});
  return [
    ...patterns.split("|").map((p) => ({ kind, p, ...joined(p), w: 6, f: "myth", s: ["SF"], sty })),
    ...whole(names).map((e) => ({ kind, p: e.p, ...joined(e.p), w: 1, f: "fixed", t: e.t, s: ["SF"], sty })),
  ];
});
const form = (spec) => both(spec, ([patterns, names], sty) => [
  ...patterns.split("|").map((p) => ({ p, l: "both", w: 6, f: "myth", s: ["SF"], sty })),
  ...whole(names).map((e) => ({ p: e.p, l: "both", w: 1, f: "fixed", t: e.t, s: ["SF"], sty })),
]);
const realm = (spec) => both(spec, ([patterns, names], sty) => [
  ...patterns.split("|").map((p) => ({ p, w: 6, short: "same", ...(p.includes("{form}") ? {} : { g: "admin" }), f: "myth", sty })),
  ...whole(names).map((e) => ({ p: e.p, w: 1, short: "same", g: "admin", t: e.t, f: "fixed", sty })),
]);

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
    for (const [name, entries] of lists) j.list(name, entries);
    for (const [kind, spec] of Object.entries(BYNAMES.epithets)) j.append("epithets/shapes", shape(kind, spec, true));
    for (const [kind, spec] of Object.entries(BYNAMES.titles)) j.append("titles/shapes", shape(kind, spec, false));
    for (const [kind, spec] of Object.entries(BYNAMES.family)) j.append(`family/styleForms/${kind}`, form(spec));
  });
  edit("realms.json", (j) => {
    for (const [name, entries] of lists) j.list(name, entries);
    for (const [character, spec] of Object.entries(REALMS)) j.append(`styleShapes/${character}`, realm(spec));
  });
}
