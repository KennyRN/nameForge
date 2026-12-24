// Batch 7b, group 4: space opera's and science fiction's own shared shapes and whole names for events, money, deities, calendars, sky lore, arms, treasures and books. The words are
// pools.mjs's. Run: node scripts/style7b/content-rest.mjs, then npm run tables. Idempotent.
import { edit } from "../style7a/insert.mjs";
import { frames, STYLE, whole } from "./pools.mjs";

/** By module and kind: for each style, patterns split by "|", then eight whole names, "grand|grand;grim|grim;light|light;strange|strange". */
export const REST = {
  eventNames: {
    war: {
      so: ["The War of the {soFolk}|The {soMark} War|{soOwner:poss} War|The {soAdj} War", "The War of the Hundred Suns|The Star Throne Succession;The War of Burned Worlds|The Long Betrayal;The War of the Stolen Yacht|The Great Noodle Embargo;The War That Ended Before It Began|The War of the Two Emperors, Both the Same Man"],
      sf: ["The {sfMark} War|The {sfOwner:poss} Revolt|War of the {sfFolk}|The {sfAdj} War", "The Independence of the Domes|The War for the High Orbits;The Water War|The Siege of the Outer Stations;The Tea Tariff War|The Parking Dispute;The War of Remote Hands|The Forty-Minute Delay War"],
    },
    battle: {
      so: ["The Battle of the {soMark} Gate|The {soAdj} Stand|{soOwner:poss} Charge|The Fall of the {soFolk}", "The Triumph at the Coreward Gate|The Battle of Nine Moons;The Massacre at the Dead Star|The Last Stand of the Third Fleet;The Battle of the Wrong Coordinates|The Skirmish Over Lunch;The Battle Fought Twice|The Duel Inside the Sun"],
      sf: ["The {sfMark} Incident|The Battle of {sfCode}|The {sfOwner:poss} Stand|The {sfAdj} Station Raid", "The Relief of the First Dome|The Battle for the Tether;The Breach at Lock Nine|The Airless Hour;The Snowball Mutiny|The Great Canteen Stand-Off;The Battle Seen Two Hours Late|The Battle of the Drones Alone"],
    },
    era: {
      so: ["The Age of the {soFolk}|The {soAdj} Age|The {soMark} Age|{soOwner:poss} Peace", "The Age of Star Emperors|The Peace of a Thousand Suns;The Dark Between Empires|The Age of Closed Gates;The Age of Cheap Hyperspace|The Merry Regency;The Age Before Time Was Mended|The Ninefold Age"],
      sf: ["The {sfMark} Years|The {sfAdj} Decade|Age of the {sfFolk}|The {sfMark} Era", "The First Hundred Harvests|The Founding Years;The Long Blackout|The Rationing;The Good Coffee Years|The Decade of Bad Haircuts;The Lag Years|The Years Without Signal"],
    },
  },
  moneyNames: {
    coin: {
      so: ["{soAdj} Crown|{soMark} Ducat|{soOwner:poss} Penny|{soMark} Sovereign", "Star Emperor's Ducat|Sun Crown;Blood-Price Penny|Exile's Half-Coin;Smuggler's Wink|Lucky Moon Penny;Memory Coin|Coin of Frozen Light"],
      sf: ["{sfMark} Token|{sfMark} Piece|{sfOwner:poss} Chit|{sfAdj} Dollar", "Founders' Dollar|Charter Gold Piece;Air Token|Debt Chit;Vending Machine Dollar|Laundry Token;Printed Penny|Zero-Cent Piece"],
    },
    paper: {
      so: ["{soAdj} Bond|{soMark} Bill|Bond of the {soFolk}|{soOwner:poss} Note", "Star Throne Bond|Imperial Letter of Credit;Ransom Note of the Rim|Worthless House Bond;Pirate's IOU|Bearer's Best Guess;Bond Payable Yesterday|Hologram Bill"],
      sf: ["{sfMark} Voucher|{sfMark} Bond|Scrip {sfCode}|{sfOwner:poss} Voucher", "Charter Bond|Colony Development Bond;Oxygen Voucher|Void Scrip;Free Hot Drink Voucher|Overtime Slip;Lapsing Note|Self-Shredding Bond"],
    },
    currency: {
      so: ["The {soAdj} Credit|The {soMark} Standard|Coinage of the {soFolk}|The {soMark} Credit", "The Hundred Worlds Standard|The Throne Credit;The Blood Tithe|The Embargoed Credit;The Noodle Standard|The Any-Moon Credit;The Dream Standard|The Coinage of Lost Hours"],
      sf: ["The {sfMark} Credit|The {sfAdj} Dollar|Scrip of the {sfFolk}|The {sfMark} Unit", "The Colony Dollar|The Joint Orbital Currency;The Air Ration|The Company Scrip;The Coffee Standard|The Favour Bank;The Kilowatt Unit|The Expiring Credit"],
    },
  },
  deityNames: {
    deity: {
      so: ["the {soAdj} One|Lord of the {soFolk}|the {soMark}-Crowned|the {soAdj} Star-Mother", "the Mother of Ten Thousand Suns|the Emperor Beyond the Stars;the Eater of Worlds' Last Light|the Lady of Burned Moons;the Patron of Lost Luggage|the Laughing Navigator;the God Asleep in the Gate|the Voice Between Jumps"],
      sf: ["Our Lady of the {sfMark}|the {sfAdj} Father|Keeper of the {sfFolk}|the {sfMark} Giver", "the Father of First Air|Our Lady of the Landing;the Counter of Oxygen|the Mother of the Missing Shift;the Patron of Working Kettles|the Saver of Leftovers;the Listener at the Dish|the One in the Static"],
    },
    pantheon: {
      so: ["the {soAdj} Pantheon|the Gods of the {soFolk}|the {soMark} Court|the {soAdj} Choir", "the Court of Living Suns|the Hundred Star-Kings;the Gods of the Burned World|the Exiled Powers;the Lucky Nine|the Gods of Safe Landings;the Choir Behind the Stars|the Unremembered Builders"],
      sf: ["the {sfAdj} Powers|the Saints of the {sfFolk}|the {sfMark} Family|the Keepers of the {sfFolk}", "the First Landers in Glory|the Household of Domes;the Powers of Empty Air|the Lost Crew;the Canteen Saints|the Small Gods of Maintenance;the Voices in the Relay|the Unnumbered Signals"],
    },
  },
  calendarNames: {
    month: {
      so: ["The {soAdj} Moon|Month of the {soMark}|Moon of the {soFolk}|{soOwner:poss} Moon", "Thronetide|The Month of Victories;The Month of Ashfall Moons|Exiles' Moon;The Month of Shore Leave|Noodlemonth;The Month That Comes Twice|The Ninefold Moon"],
      sf: ["{sfMark} Month|The {sfAdj} Month|{sfOwner:poss} Month|Month of the {sfFolk}", "Landing Month|Charter Month;Short Rations|The Dark Fortnight;Annual Leave|Stocktake;The Leap Month|Month Zero"],
    },
    day: {
      so: ["The {soAdj} Day|{soMark} Day|Day of the {soFolk}|{soOwner:poss} Day", "Fleetday|Star Throne Day;Mutiny Day|Burned Worlds Day;Pirates' Day Off|Noodleday;The Day Between Jumps|Echo-Gate Day"],
      sf: ["{sfMark} Day|{sfOwner:poss} Day|Day of the {sfFolk}|The {sfAdj} Day", "Founders' Day|First Air Day;Silent Shift|Breach Drill Day;Laundry Day|Kettle Day;The Uncounted Day|Clock Correction Day"],
    },
    festival: {
      so: ["Feast of the {soFolk}|The {soMark} Festival|The {soAdj} Jubilee|{soOwner:poss} Feast", "The Star Throne Jubilee|The Parade of the Hundred Fleets;The Vigil for the Burned World|The Night of Dark Ships;The Smugglers' Ball|The Great Hover-Race;The Festival of the Second Self|The Night the Gate Sings"],
      sf: ["{sfMark} Festival|Feast of the {sfFolk}|{sfOwner:poss} Night|The {sfAdj} Fair", "Dome-Raising Day|The Centenary of Landfall;The Vigil of the Missing Shift|Lights-Out Remembrance;Real Cheese Day|The Low-Gravity Games;Midnight Sunrise|The Festival of Late Post"],
    },
  },
  skyNames: {
    constellation: {
      so: ["the {soAdj} Crown|the {soOwner}|the {soFolk}|the {soMark} Throne", "the Star Emperor's Sceptre|the Hundred Banners;the Broken Dreadnought|the Hanged Duke;the Dancing Automaton|the Spilled Noodles;the Eye of the Builders|the Ninefold Knot"],
      sf: ["the {sfOwner}|the {sfMark}|the {sfFolk}|the {sfAdj} Cross", "the Founders' Gate|the Great Dish;the Cracked Helmet|the Empty Berth;the Spanner|the Teapot and Two Mugs;the Question Mark|the Missing Star"],
    },
    light: {
      so: ["the {soAdj} Star|{soOwner:poss} Lantern|the {soMark} Light|the Beacon of the {soFolk}", "the Throne Star|the Emperor's Lamp;the Star That Was Murdered|the Reaver's Eye;the Winking Moon|the Lucky Lantern;the Light From the Closed Gate|the Star That Answers"],
      sf: ["the {sfMark} Light|the {sfAdj} Star|{sfOwner:poss} Lamp|Object {sfCode}", "the Home Lamp|the Shipyard Lights;the Dead Beacon|the Falling Station;the Kettle Lamp|the Late Shuttle;the Blinking Object|the Light Nobody Lit"],
    },
  },
  armsNames: {
    sword: {
      so: ["{hero:poss} {soAdj} Blade|{hero:poss} {soMark} Blade|Sabre of the {soFolk}|The {soMark} Sabre", "Sun Emperor's Justice|The Star-Cleaver;Widow of the Fleet|The Traitor's Edge;The Butter Blade of the Galley|Old Sparky;The Blade of Solid Song|The Sword With No Shadow"],
      sf: ["{sfMark} Blade|{hero:poss} {sfMark} Knife|Cutter {sfCode}|The {sfAdj} Cutter", "The Founders' Sword of Office|The Honour Guard Sabre;The Hull-Splitter|Last Resort;Sandwich Knife|The Letter Opener;The Ceramic Ghost|The Humming Cutter"],
    },
    axe: {
      so: ["{hero:poss} {soAdj} Axe|{hero:poss} {soMark} Axe|Axe of the {soFolk}|The {soMark} Cleaver", "The Dreadnought-Splitter|The Boarding Axe of Kings;The Airlock Widow|Mutiny's End;The Persuader of Doors|Galley Chopper;The Axe That Cuts Light|The Echoing Cleaver"],
      sf: ["{sfMark} Axe|{hero:poss} {sfMark} Axe|Fire Axe {sfCode}|The {sfAdj} Axe", "The Dome-Raiser's Axe|The Presentation Axe;The Breach Axe|Break Glass;The Ice Bucket Axe|Deck Nine Can Opener;The Weightless Axe|The Axe Behind the Panel"],
    },
    bow: {
      so: ["{hero:poss} {soAdj} Bow|{hero:poss} {soMark} Bow|Bow of the {soFolk}|The {soMark} Bow", "The Sun-Stringed Bow|The Star Hunter's Bow;The Void-Archer's Farewell|The Kingslayer's Bow;The Wobbly Plasma Bow|Cupid's Mistake;The Bow Strung With Gravity|The Bow That Shoots Yesterday"],
      sf: ["{sfMark} Bow|{hero:poss} {sfMark} Bow|Line-Thrower {sfCode}|The {sfAdj} Crossbow", "The Colony Games Bow|The Long Tether Bow;The Silent Alternative|The Poacher's Composite;The Plumbing-Pipe Crossbow|The Grapple That Works;The Vacuum Bow|The Recoilless"],
    },
    gun: {
      so: ["{hero:poss} {soMark} {object}|{hero:poss} Own {object}|{object} of the {soFolk}|{hero:poss} {soAdj} {object}", "The Emperor's Own Blaster|The Sun Guard Carbine;The Widowmaker of Moon Six|Reaver's Farewell;The Good Manners Pistol|The Dinner Gong;The Pistol That Fires Echoes|The Gun That Was Never Made"],
      sf: ["{hero:poss} {sfMark} {object}|{object} {sfCode}|{hero:poss} Standard-Issue {object}|{hero:poss} {sfAdj} {object}", "The First Landing Rifle|The Governor's Sidearm;The Mutineer's Rivet Gun|Last Round;The Flare Gun of Bad Decisions|The Staple Gun;The Silent Coil Gun|The Printed Pistol"],
    },
    cannon: {
      so: ["The {soMark} {object}|{hero:poss} {soMark} {object}|{hero:poss} Great {object}|{hero:poss} {soAdj} {object}", "The Throne's Thunder|The Hundred-Sun Battery;The Moon-Breaker|The Gun That Burned a World;Big Auntie|The Overdue Bill;The Gravity Organ|The Cannon Loaded With Night"],
      sf: ["The {sfMark} {object}|{hero:poss} {sfMark} {object}|{hero:poss} Great {object}|{hero:poss} {sfAdj} {object}", "The High Orbit Battery|The Founders' Salute;The Debris Maker|The Siege Railgun;The Potato Launcher|Long Distance Call;The Rail With No Recoil|The Gun Under the Ice"],
    },
    knife: {
      so: ["{hero:poss} {soMark} Knife|The {soAdj} Dagger|{hero:poss} {soAdj} Dagger|{hero:poss} {soMark} Dirk", "The Star Court Dagger|The Prince's Boarding Knife;The Knife in the Regent|The Airless Whisper;The Cheese Knife of Captain Nobody|Little Argument;The Knife That Folds Space|The Glass Dagger"],
      sf: ["{hero:poss} {sfMark} Knife|Utility Knife {sfCode}|{hero:poss} {sfAdj} Knife|{hero:poss} {sfMark} Blade", "The Survey Medal Knife|The Graduation Blade;The Tether-Cutter|The Galley Evidence;The Good Tin Opener|The Lost Multi-Tool;The Knife From the Wreck|The Vacuum-Forged Knife"],
    },
    armour: {
      so: ["{hero:poss} {soMark} Helm|The {soAdj} Armour|Armour of the {soFolk}|{hero:poss} {soAdj} Plate", "The Golden Boarding Plate|The Helm of the Star Throne;The Armour With One Survivor|The Black Visor;The Dented Bucket|The Suit With Pockets;The Armour That Walks Alone|The Mirror Helm"],
      sf: ["{hero:poss} {sfMark} Suit|Pressure Suit {sfCode}|The {sfAdj} Helmet|{hero:poss} {sfAdj} Suit", "The First Footprint Suit|The Commander's White Helmet;The Patched Suit|The Cracked Visor;The Suit That Smells of Soup|Shared Suit Nine;The Empty Suit|The Suit Still Transmitting"],
    },
  },
  treasureNames: {
    crown: {
      so: ["Crown of the {soFolk}|The {soAdj} Crown of {town}|{ruler:poss} {soMark} Crown|The {soMark} Diadem", "The Crown of Ten Thousand Suns|The Diadem of the Star Throne;The Crown of the Burned World|The Usurper's Circlet;The Emperor's Travelling Crown|The Crown That Keeps Falling Off;The Crown That Thinks|The Diadem of Captured Light"],
      sf: ["{sfMark} Crown|The {sfAdj} Crown of {town}|{ruler:poss} {sfMark} Circlet|Crown of the {sfFolk}", "The First Governor's Chain|The Charter Crown;The Crown Sold for Air|The Repossessed Crown;The Carnival Crown of Deck Nine|The Tin Foil Crown;The Printed Crown|The Crown of Meteoric Glass"],
    },
    ring: {
      so: ["Ring of the {soFolk}|The {soAdj} Ring of {town}|{ruler:poss} {soMark} Ring|The {soMark} Signet", "The Signet of the Star Court|The Admiral's Command Ring;The Poisoner's Star-Ruby|The Ring of the Dead Regent;The Smuggler Aunt's Wedding Ring|The Ring That Opens Any Fridge;The Ring Around Nothing|The Ring Heard as Music"],
      sf: ["{sfMark} Ring|{ruler:poss} {sfMark} Ring|The {sfAdj} Ring of {town}|Ring of the {sfFolk}", "The Founders' Steel Ring|The First Wedding Ring;The Ring From the Wreck|The Unclaimed Ring;The O-Ring of Friendship|The Hex Nut Ring;The Ring of Fused Sand|The Ring That Logs Your Pulse"],
    },
    jewel: {
      so: ["{soAdj} Jewel of {town}|{ruler:poss} {soMark} Gem|Jewel of the {soFolk}|The {soMark} Diamond", "The Heart of a Dead Sun|The Star Empress's Teardrop;The Ransom Diamond|The Blood Opal of the Rim;The Paste Diamond of Moon Nine|The Pirate's Shiny Thing;The Gem With a World Inside|The Crystal That Remembers"],
      sf: ["{sfMark} Diamond|{ruler:poss} {sfMark} Stone|Specimen {sfCode}|The {sfAdj} Gem", "The Comet Diamond|The Hundred-Carat Core Sample;The Irradiated Sapphire|The Miner's Last Find;The Lucky Ball Bearing|The Gift Shop Ruby;The Zero-G Crystal|The Unclassified Gem"],
    },
  },
  bookNames: {
    chronicle: {
      so: ["Annals of the {soFolk}|The {soAdj} Chronicle of {town}|{ruler:poss} {soMark} Chronicle|The {soMark} Annals", "The Chronicle of the Hundred Suns|Annals of the Star Throne;The Last Log of the Third Fleet|The Book of Burned Worlds;The Pirate's Tax Records|My Life in Nine Dogfights;The History That Has Not Happened|The Chronicle in Colours"],
      sf: ["The {sfMark} Log|Mission Log {sfCode}|Records of the {sfFolk}|{ruler:poss} {sfMark} Diary", "The First Hundred Days|The Founders' Minutes;The Recovered Black Box|The Diary of the Missing Shift;The Canteen Complaints Book|Holiday Snaps From Orbit;The Log With a Gap|Tomorrow's Shift Report"],
    },
    lore: {
      so: ["Lore of the {soFolk}|The {soAdj} Codex of {town}|{hero:poss} {soMark} Charts|The {soMark} Codex", "The Star Charts of the First Navigators|The Codex of a Thousand Worlds;The Forbidden Charts|The Codex of Weapons Past;A Smuggler's Guide to Customs|The Galley Cook's Almanac;The Lore of the Vanished Builders|The Map That Redraws Itself"],
      sf: ["The {sfMark} Manual|Field Guide {sfCode}|Handbook of the {sfFolk}|{hero:poss} {sfMark} Notes", "Principles of Dome Building|The Colonist's Handbook;Causes of the Accident|Signs of Hypoxia;Tea-Making at Low Pressure|Fix It With Tape;Notes on an Unexplained Hum|Weather Without Air"],
    },
    grimoire: {
      so: ["Codex of the {soFolk}|The {soAdj} Grimoire of {town}|{hero:poss} {soMark} Codex|The {soMark} Grimoire", "The Book of the Living Star|The Mind-Singers' Great Hymnal;The Book of Names Struck Out|The Black Codex of the Reavers;Telepathy in Ten Easy Lessons|Hexes for Hyperdrives;The Book That Hums the Ninefold Song|The Codex Written in Gravity"],
      sf: ["The {sfMark} Papers|Restricted File {sfCode}|{hero:poss} {sfMark} File|The {sfAdj} File", "The Grand Unified Notebook|The Source Archive;The Sealed Inquiry|The Withdrawn Paper;The Password Notebook|Recipes From the Chemistry Lab;The File That Rewrites Itself|The Transcript of the Hiss"],
    },
  },
};

const both = (module, kind, spec, make) => Object.keys(STYLE).flatMap((style) => {
  const [patterns, names] = spec[style];
  const sty = [STYLE[style]];
  return [...patterns.split("|").map((p) => make({ p, w: 6, f: "myth" }, sty)), ...frames(module, kind, style).map((e) => make(e, sty)), ...whole(names).map((e) => make({ p: e.p, w: 1, f: "fixed", t: e.t }, sty))];
});
const plain = (module, kind, spec, key, base = {}) => both(module, kind, spec, (e, sty) => ({ [key]: kind, ...e, ...base, sty }));
/** Named-things shapes carry the module, a family, a list of patterns and a list of kinds. */
const thing = (m, kind, spec) => both(m, kind, spec, ({ p, ...e }, sty) => ({ m, fam: "plain", ...e, p: [p], k: [kind], e: "all", sty }));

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
