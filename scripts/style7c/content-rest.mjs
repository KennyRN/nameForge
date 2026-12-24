// Batch 7c, group 4: steampunk's own shared shapes and whole names for events, money, deities, calendars, sky lore, arms, treasures and books. The words are pools.mjs's. Run:
// node scripts/style7c/content-rest.mjs, then npm run tables. Idempotent.
import { edit } from "../style7a/insert.mjs";
import { frames, STYLE, whole } from "./pools.mjs";

/** By module and kind: patterns split by "|", then eight whole names, "grand|grand;grim|grim;light|light;strange|strange". */
export const REST = {
  eventNames: {
    war: ["The War of the {stFolk}|The {stMark} War|{stOwner:poss} War|The {stAdj} War", "The War of the Seven Airships|The War for the Upper Air;The War of Poison Smoke|The Coal Famine War;The War of the Borrowed Umbrella|The Marmalade Tariff War;The War the Machines Refused|The War of the Two Tuesdays"],
    battle: ["The Battle of the {stMark} Works|The {stAdj} Stand|{stOwner:poss} Charge|The Fall of the {stFolk}", "The Triumph of the Sky Ironclads|The Battle Above the Clouds;The Massacre at the Mill Gates|The Night of Burst Boilers;The Battle of the Bicycle Charge|The Tea-Tent Skirmish;The Battle of the Walking Forts|The Battle Won by Clockwork"],
    era: ["The Age of the {stFolk}|The {stAdj} Age|The {stMark} Age|{stOwner:poss} Peace", "The Golden Age of Airships|The Age of Marvellous Engines;The Black Lung Years|The Age of Child Labour;The Years of Enormous Hats|The Bicycle Craze;The Age When Statues Walked|The Years of Borrowed Sunlight"],
  },
  moneyNames: {
    coin: ["{stAdj} Crown|{stMark} Penny|{stOwner:poss} Penny|{stMark} Sovereign", "Railway Queen's Crown|Jubilee Engine Sovereign;Pit-Widow's Penny|Workhouse Farthing;Tram Token|Muffin Penny;Self-Counting Coin|Penny With a Pulse"],
    paper: ["{stAdj} Bond|{stMark} Bill|Bond of the {stFolk}|{stOwner:poss} Note", "Imperial Airship Bond|Grand Railway Share;Bankrupt Mill Bond|Pawnshop Ticket;Balloon Lottery Ticket|Tea Company Coupon;Punched-Card Note|Bond Redeemable on the Moon"],
    currency: ["The {stAdj} Standard|The {stMark} Pound|Coinage of the {stFolk}|The {stMark} Standard", "The Brass Standard|The Imperial Engine Pound;The Truck-Shop Shilling|The Coal Ration;The Crumpet Standard|The Bent Farthing;The Aether Standard|The Hour as Coin"],
  },
  deityNames: {
    deity: ["the {stAdj} One|Lord of the {stFolk}|the {stMark}-Crowned|the {stAdj} Mother", "the Great Engineer|the Lady of the Upper Air;the Stoker of the Last Furnace|the Mother of Smog;the Patron of Dropped Spanners|the Saver of Missed Trains;the One Who Winds the Stars|the Ghost in the Mainspring"],
    pantheon: ["the {stAdj} Pantheon|the Powers of the {stFolk}|the {stMark} Court|the {stAdj} Host", "the Board of Heavenly Engineers|the Twelve Golden Governors;the Gods Below the Boiler-Room|the Rusted Powers;the Gods of Punctual Trains|the Tea-Table Powers;the Choir of Moving Statues|the Gods Drawn in Blueprint"],
  },
  calendarNames: {
    month: ["The {stAdj} Month|Month of the {stMark}|Moon of the {stFolk}|{stOwner:poss} Month", "Exhibition Month|The Month of First Flights;The Month of Yellow Fogs|Layoff Month;Bicycle Month|The Month of Seaside Excursions;The Month the Clock Skips|The Moon of Ghost-Lamps"],
    day: ["The {stAdj} Day|{stMark} Day|Day of the {stFolk}|{stOwner:poss} Day", "First Steam Day|Inventors' Day;Pit Bell Day|Soot Friday;Works Outing Day|Pancake Engine Day;Rewinding Day|The Day of Two Noons"],
    festival: ["Feast of the {stFolk}|The {stMark} Festival|The {stAdj} Jubilee|{stOwner:poss} Fair", "The Parade of the Thousand Balloons|The Universal Exhibition of Marvels;The Vigil of the Pit Lamps|The Burning of the Bad Machines;The Great Kettle Race|The Brass Band Battle;The Automatons' Ball|The Night of Captive Lightning"],
  },
  skyNames: {
    constellation: ["the {stAdj} Crown|the {stOwner}|the {stFolk}|the {stMark} Throne", "the Great Airship|the Golden Flywheel;the Hanged Stoker|the Broken Bridge;the Bicycle|the Bowler Hat;the Winding Key|the Unfinished Machine"],
    light: ["the {stAdj} Star|{stOwner:poss} Lantern|the {stMark} Light|the Lamp of the {stFolk}", "the Lamp of the Engine Lords|the Airship Queen's Star;the Smothered Star|the Red Signal;the Lamplighter's Last Lamp|the Wandering Tram;the Star That Ticks|the Aether Glow"],
  },
  armsNames: {
    sword: ["{hero:poss} {stAdj} Blade|{hero:poss} {stMark} Sabre|Sabre of the {stFolk}|The {stMark} Sabre", "The Railway Queen's Sword of State|Imperial Thunder;The Strike-Breaker's Sabre|Widow of the Works;The Umbrella Sword|Letter-Opener of the Admiralty;The Sword That Hums at Midnight|The Wind-Up Rapier"],
    axe: ["{hero:poss} {stAdj} Axe|{hero:poss} {stMark} Axe|Axe of the {stFolk}|The {stMark} Cleaver", "The Golden Boarding Axe|The Hundred-Horsepower Axe;The Machine-Breaker|Boiler-Splitter;The Stuck Drawer Persuader|The Pantry Hatchet;The Axe That Chops by Clockwork|The Lightning-Shod Axe"],
    bow: ["{hero:poss} {stAdj} Bow|{hero:poss} {stMark} Crossbow|Bow of the {stFolk}|The {stMark} Bow", "The Sky-Huntress's Bow|The Pneumatic Bow of Kings;The Silent Alternative to Pistols|The Balloon-Piercer;The Suction-Cup Crossbow|The Overcomplicated Bow;The Galvanic Crossbow|The Bow Strung With Telegraph Wire"],
    gun: ["{hero:poss} {stMark} {object}|{hero:poss} Patent {object}|{object} of the {stFolk}|{hero:poss} {stAdj} {object}", "The Emperor's Steam-Rifle|The Governor's Gilt Repeater;The Mill-Riot Musket|Six Regrets;The Pistol That Also Makes Tea|The Parlour Popgun;The Lightning Pistol|The Aether Rifle"],
    cannon: ["The {stMark} {object}|{hero:poss} {stMark} {object}|{hero:poss} Great {object}|{hero:poss} {stAdj} {object}", "The Voice of Empire|The Grand Steam Howitzer;The Street-Clearer|The Orphan-Maker;The Pudding Mortar|Great-Aunt Boom;The Gun Aimed at the Moon|The Thunder Bottler"],
    knife: ["{hero:poss} {stMark} Knife|The {stAdj} Dagger|{hero:poss} {stAdj} Dagger|{hero:poss} {stMark} Dirk", "The Aeronauts' Dress Dagger|The Gold-Handled Rigging Knife;The Fog-Alley Razor|The Surgeon's Third Knife;The Nineteen-Bladed Penknife|The Cheese Knife of Destiny;The Spring-Loaded Whisper|The Magnetic Stiletto"],
    armour: ["{hero:poss} {stMark} Helm|The {stAdj} Armour|Armour of the {stFolk}|{hero:poss} {stAdj} Plate", "The Imperial Steam Armour|The Brass Cuirass of the Sky Guard;The Riveted Shroud|The Scalding Suit;The Tea-Warming Breastplate|The Helmet With Windscreen Wipers;The Armour That Remembers Marching|The Diving Suit of the Deep Court"],
  },
  treasureNames: {
    crown: ["Crown of the {stFolk}|The {stAdj} Crown of {town}|{ruler:poss} {stMark} Crown|The {stMark} Coronet", "The Crown of the Railway Kings|The Electric Diadem;The Pawned Crown|The Coronet of the Pit Baron;The Crown With a Built-In Clock|The Folding Travel Crown;The Crown That Whispers in Code|The Aether-Glass Diadem"],
    ring: ["Ring of the {stFolk}|The {stAdj} Ring of {town}|{ruler:poss} {stMark} Ring|The {stMark} Signet", "The Signet of the Lord Inventor|The Grand Engineer's Iron Ring;The Poison-Chamber Ring|The Widow's Coal Ring;The Ring That Is Really a Nut|The Whistling Ring;The Ring of Captive Lightning|The Geared Ring"],
    jewel: ["{stAdj} Jewel of {town}|{ruler:poss} {stMark} Gem|Jewel of the {stFolk}|The {stMark} Diamond", "The Star of the Exhibition|The Heart of the Great Engine;The Mourning Jet of the Mill Queen|The Bloodstained Garnet;The Paste Diamond of the Music Hall|The Marmalade Amber;The Jewel That Runs a City|The Galvanic Opal"],
  },
  bookNames: {
    chronicle: ["Annals of the {stFolk}|The {stAdj} Chronicle of {town}|{ruler:poss} {stMark} Chronicle|The {stMark} Annals", "The Annals of the Upper Air|A History of Progress in Forty Volumes;The Report on the Boiler Deaths|The Diary of the Last Stoker;My Life in Ballooning, and Why I Stopped|The Chronicle of a Cycling Vicar;The History Typed by Nobody|The Automaton's Memoirs"],
    lore: ["Lore of the {stFolk}|The {stAdj} Manual of {town}|{hero:poss} {stMark} Notebooks|The {stMark} Handbook", "Principles of Aerial Navigation|The Engineer's Complete Companion;On the Diseases of the Mills|A Treatise on Explosions;One Hundred Uses for Steam at Home|The Tea-Lady's Guide to Machines;The Atlas of the Hollow Earth|On the Dreams of Engines"],
    grimoire: ["Codex of the {stFolk}|The {stAdj} Grimoire of {town}|{hero:poss} {stMark} Codex|The {stMark} Grimoire", "The Blueprint of Creation|The Great Book of Aether;The Resurrectionist's Notes|The Blueprints Nobody May Build;Table-Rapping for Beginners|Spells for Stubborn Boilers;The Punched Cards of Prophecy|The Book That Prints Itself"],
  },
};

const both = (module, kind, [patterns, names], make) => [...patterns.split("|").map((p) => make({ p, w: 6, f: "myth" })), ...frames(module, kind).map(make), ...whole(names).map((e) => make({ p: e.p, w: 1, f: "fixed", t: e.t }))];
const sty = [STYLE];
const plain = (module, kind, spec, key, base = {}) => both(module, kind, spec, (e) => ({ [key]: kind, ...e, ...base, sty }));
/** Named-things shapes carry the module, a family, a list of patterns and a list of kinds. */
const thing = (m, kind, spec) => both(m, kind, spec, ({ p, ...e }) => ({ m, fam: "plain", ...e, p: [p], k: [kind], e: "all", sty }));

if (process.argv[1]?.endsWith("content-rest.mjs")) {
  edit("event-names.json", (j) => Object.entries(REST.eventNames).forEach(([kind, spec]) => j.append("shapes", plain("events", kind, spec, "kind"))));
  edit("money-names.json", (j) => Object.entries(REST.moneyNames).forEach(([kind, spec]) => j.append("shapes", plain("money", kind, spec, "kind"))));
  edit("deity-names.json", (j) => Object.entries(REST.deityNames).forEach(([kind, spec]) => j.append("shapes", plain("deities", kind, spec, "kind", { form: "era" }))));
  edit("time-sky.json", (j) => {
    for (const [m, own] of [["calendarNames", "calendar"], ["skyNames", "sky"]]) Object.entries(REST[m]).forEach(([kind, spec]) => j.append("shapes", plain(own, kind, spec, "k")));
  });
  edit("named-things.json", (j) => {
    for (const [m, module] of [["armsNames", "arms"], ["treasureNames", "treasure"], ["bookNames", "book"]]) Object.entries(REST[m]).forEach(([kind, spec]) => j.append("shapes", thing(module, kind, spec)));
  });
}
