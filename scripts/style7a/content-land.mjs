// Batch 7a-2, group 1 (land and sea): high fantasy's own shared words and shapes. Every entry is tagged `high-fantasy`, belongs to no culture, and is listed in docs/style-7a.md
// by sort.mjs. Run: node scripts/style7a/content-land.mjs (then apply nothing else: the entries carry their tags already). Idempotent.
import { edit } from "./insert.mjs";

const SC = ["high-fantasy"];
const TONES = ["grand", "grim", "light", "strange"];

/** The shared pools. Each string is "plain words;grand;grim;light;strange", words split by "|". */
const POOLS = {
  // A describing word.
  hfAdj: "Elder|Runed|Oathbound|Warded|Spellbound|Enchanted|Charmed|Ageless;Starlit|Crowned|Everburning|Undying|Gleaming|Hallowed;Hollow|Fallen|Forsaken|Shadowed|Crownless|Wyrm-Scarred;Merry|Lucky|Singing|Honeyed|Laughing;Dreaming|Whispering|Sleepless|Moon-Mad|Wandering|Backward",
  // One figure, to own a feature.
  hfOwner: "Rune-Smith|Old Seer|Last Mage|Elf-Lord|Wand-Wright|Oath-Keeper;Star Queen|Dragon-Slayer|Griffin Knight|Sun King|Phoenix Queen;Hollow King|Barrow Lord|Oathbreaker|Pale Enchantress|Crownless Queen;Hedge Wizard|Muddled Mage|Sleepy Giant|Jolly Troll|Lucky Squire;Glass Witch|Dream-Reader|Moon Hermit|Clockless Sage|Mirror Queen",
  // A people or company, read after "of the".
  hfFolk: "Fair Folk|Deep Delvers|Old Ones|Rune-Wrights|Wand-Wrights|Hidden People;Elder Kings|Star-Seers|First Mages|Giant-Kings|High Wardens;Oathbreakers|Hollow Host|Drowned Kings|Unforgiven|Wyrm-Cult;Merry Revellers|Hearth Sprites|Wandering Bards|Kindly Giants|Lantern Imps;Moon-Singers|Dream-Walkers|Stone-Singers|Mirror Folk|Unremembered",
  // A mark of an old deed or power, read before a feature word.
  hfMark: "Rune|Oath|Spell|Wand|Elfstone|Wardstone;Star-Crown|Dragon-Crown|Phoenix|Sunfire|Griffin-Wing;Wyrm-Bane|Doomrune|Oathbreak|Kingsfall|Ashen Crown;Lucky Rune|Moonmilk|Wishing-Stone|Honey-Spell|Toadstool;Dreamglass|Moonspell|Echo-Rune|Mirrormist|Sleeping Rune",
};
export const NEAR_COPIES = [
  ["the Prancing {heraldicBeast}", "the {heraldicBeast} Who Sang", "the Prancing Pony (Tolkien)"],
  ["the Drunken Dragon", "the Dragon With Hiccups", "the Green Dragon (Tolkien)"],
];
export { POOLS };

const pools = Object.fromEntries(Object.entries(POOLS).map(([name, spec]) => [name, spec.split(";").flatMap((part, i) => part.split("|").map((w) => ({ w, ...(i > 0 ? { t: [TONES[i - 1]] } : {}), sty: SC })))]));

/**
 * By module and main kind (the three kinds batch 5a wrote word lists for): three shapes, split by "|", then eight whole names, "grand|grand;grim|grim;light|light;strange|strange".
 */
export const LAND = {
  mountainNames: {
    peak: ["The {hfAdj} Peak|{hfOwner:poss} Horn|Peak of the {hfFolk}", "The Throne of Stars|The Phoenix Crown;The Hollow King's Spire|Oathbreaker's Fang;The Giant's Nightcap|Old Griffin's Perch;The Peak That Dreams|The Backward Summit"],
    range: ["The {hfAdj} Mountains|The {hfMark} Heights|Mountains of the {hfFolk}", "The Crowns of the Elder Kings|The Dragon-Backed Thrones;The Wyrm's Ribs|The Barrows of Giants;The Sleepy Giant Hills|The Bumbling Troll Heights;The Mountains That Walk|The Teeth of Yesterday"],
    ridge: ["The {hfAdj} Edge|{hfMark} Ridge|{hfOwner:poss} Spine", "The Starfire Wall|The High King's Rampart;The Gibbet Wyrm Edge|The Ridge of Broken Oaths;The Dancing Sprite Edge|Troll's Elbow;The Ridge That Hums|The Sleeping Serpent's Back"],
  },
  forestNames: {
    forest: ["The {hfAdj} Forest|The {hfMark} Wood|Forest of the {hfFolk}", "The Crownwood of Ages|The Elder Kings' Greenwood;The Forest of Hanging Oaths|The Wyrm-Blighted Woods;The Giggling Wood|The Sprites' Tangle;The Forest That Remembers|The Wood That Walks Home"],
    grove: ["The {hfAdj} Grove|{hfOwner:poss} Grove|Grove of the {hfFolk}", "The Grove of the Star Throne|The Phoenix Bower;The Hollow King's Copse|The Strangling Elder Grove;The Honeyed Fey Bower|The Tipsy Dryad's Copse;The Grove of Backward Leaves|The Singing Mirror Trees"],
    clearing: ["The {hfAdj} Glade|{hfMark} Clearing|{hfOwner:poss} Glade", "The Glade of Crowned Stags|The High Moot of Elves;The Glade of Black Rites|The Oathbreaker's Stump;The Fairy Picnic Ground|The Dancing Toadstool Ring;The Clearing Where Time Naps|The Glade That Moves"],
  },
  desertNames: {
    desert: ["The {hfAdj} Waste|The {hfMark} Sands|Desert of the {hfFolk}", "The Empire of Glass Sands|The Sun King's Waste;The Bone Wyrm Desert|The Waste of Fallen Thrones;The Djinn's Sandpit|The Merry Mirage;The Desert That Sings at Dusk|The Sea of Sleeping Sands"],
    dune: ["The {hfAdj} Dunes|{hfMark} Dunes|{hfOwner:poss} Drifts", "The Golden Dragon Dunes|The Sunfire Crests;The Dunes of Buried Hosts|The Shifting Barrows;The Tumbling Imp Dunes|The Camel Wizard's Humps;The Dunes That Crawl|The Whispering Red Crests"],
    rock: ["The {hfAdj} Rock|{hfOwner:poss} Pillar|Rock of the {hfFolk}", "The Altar of the Sun Wyrm|The Colossus of Dawn;The Skull of the Last Giant|The Oathbreaker's Gibbet Rock;The Djinn's Footstool|The Winking Stone Face;The Floating Anvil|The Rock with No Shadow"],
  },
  moorNames: {
    moor: ["The {hfAdj} Moor|{hfMark} Moor|Moor of the {hfFolk}", "The Moor of the Elder Crown|The Starfall Heath;The Barrow-King's Moor|The Weeping Wyrm Moorland;The House Spirit's Back Garden|The Heath of Wrong Turnings;The Moor That Rearranges Itself|The Heath of Second Sight"],
    hill: ["The {hfAdj} Hill|{hfOwner:poss} Mound|Hill of the {hfFolk}", "The Hill of the Crowned Sleeper|Dragonwatch Mound;The Barrow of the Hollow King|Doom Wyrm Mound;The Plum Pudding Hill|The Snoring Giant;The Hill That Breathes|The Hollow Hill of Echoes"],
    stone: ["The {hfAdj} Stone|{hfMark} Stones|{hfOwner:poss} Menhir", "The Crowning Stone of Kings|The Starfire Menhir;The Wyrm-Blood Altar|The Stones of the Unforgiven;The Wishing Troll|The Tipsy Dancers;The Stone That Answers|The Uncountable Sisters"],
  },
  wetlandNames: {
    marsh: ["The {hfAdj} Marsh|{hfMark} Swamp|Marsh of the {hfFolk}", "The Marsh of the Sunken Crown|The Moon Queen's Marshlands;The Drowned Host Marshes|The Hydra's Wallow;The Frog Prince's Marsh|The Marsh-Light Dancing Ground;The Marsh That Dreams|The Marsh of Upturned Stars"],
    bog: ["The {hfAdj} Bog|{hfMark} Mire|{hfOwner:poss} Quag", "The Bog of Buried Regalia|The Phoenix Egg Mire;The Oathbreakers' Quag|The Swallowing Corpse-King Mire;Old Troll's Bathtub|The Chuckling Mud;The Bog That Gives Things Back|The Mire of Lost Hours"],
    isle: ["The {hfAdj} Islet|{hfOwner:poss} Islet|Isle of the {hfFolk}", "The Isle of the Sleeping Sword|The Starlit Sanctuary Islet;The Hag Queen's Islet|The Isle of Corpse Lanterns;The Heron Wizard's Islet|The Merry Newt Isle;The Islet That Drifts Upstream|The Isle Seen Only Once"],
  },
  grasslandNames: {
    plain: ["The {hfAdj} Plains|{hfMark} Steppe|Plains of the {hfFolk}", "The Fields of the Elder Host|The Griffin Kings' Plain;The Plain of a Thousand Barrows|The Wyrm-Burnt Steppe;The Centaurs' Gallop|The Laughing Grass Sea;The Plain Where Echoes Graze|The Grass That Walks by Night"],
    down: ["The {hfAdj} Uplands|{hfMark} Rise|{hfOwner:poss} Upland", "The Uplands of the Chalk Dragon|The Sunfire Uplands;The Gallows Wyrm Heights|The Grave-Wraith Uplands;The Giant's Picnic Uplands|The Skipping Sprite Uplands;The Uplands That Turn Over|The Chalk Figure's Walk"],
    meadow: ["The {hfAdj} Meadow|{hfMark} Pasture|Meadow of the {hfFolk}", "The Coronation Meadow of Elves|The Phoenix Pasture;The Meadow of Silent Knights|The Bone Blossom Pasture;The Unicorns' Nursery|The Buttercup Spell Meadow;The Meadow Always at Noon|The Pasture of Talking Flowers"],
  },
  lands: {
    country: ["The {hfAdj} Realm|The {hfMark} Lands|Realm of the {hfFolk}", "The Kingdom of the Dawn Throne|The Elder Dominion;The Blighted Crown Lands|The Realm of the Corpse Lord;The Merry Kingdom of Winks|The Land of Plentiful Pies;The Country That Is Not Mapped|The Realm Behind the Mist"],
    shire: ["The {hfAdj} Counties|{hfMark} County|{hfOwner:poss} Fief", "The Griffin Lords' County|The Domain of the High Mages;The Hollow County|The Gibbet Wyrm District;The Giggling Giants' District|The Dumpling Wizard's County;The County of Odd Doors|The District That Moves at Midsummer"],
    parish: ["The Township of the {hfFolk}|{hfMark} Township|{hfOwner:poss} Village", "The Township of the Star Spire|The Village of the Dragon Bell;Graveghast Village|The Village of Empty Cradles;Snoring-under-Thatch|Little Spellbinding;Much Dreaming Parva|The Village with Two Midnights"],
  },
  farmland: {
    field: ["The {hfAdj} Field|{hfMark} Acre|{hfOwner:poss} Plot", "The Field of the Phoenix Harvest|King's Dragon-Furrow;Wyrm-Salted Acre|The Field of Sown Teeth;Scarecrow Wizard's Patch|Imp's Turnip Patch;The Field That Ploughs Itself|Moonbarley Acre"],
    enclosure: ["The {hfAdj} Close|{hfMark} Fold|{hfOwner:poss} Paddock", "The Griffin Paddock|The Unicorn Stud of Kings;The Bone-Fenced Fold|The Manticore Pen;The Grumbling Ogre's Pen|Dragonling Nursery Close;The Fold with No Gate|The Counting-Sheep Paddock"],
    farm: ["The {hfAdj} Farmstead|{hfMark} Farm|{hfOwner:poss} Homestead", "Star-Orchard Farm|The Golden Hen Farm;Blackrune Homestead|The Farm of the Last Scream;Bumbling Spell Farm|The Giant's Smallholding;Nightharvest Farmstead|The Farm Where Eggs Whisper"],
  },
  hillsValleys: {
    hill: ["The {hfAdj} Hill|{hfOwner:poss} Crest|Hill of the {hfFolk}", "The Throne Hill of the Elf Kings|The Dragon Beacon Hill;The Mound of the Hollow King|Corpse-King Hill;Tickled Giant Hill|The Giggling Giant's Humpback;The Hill That Is a Sleeper|The Hill of Doors"],
    ridge: ["The {hfAdj} Ridge|{hfMark} Edge|{hfOwner:poss} Hogback", "The Rampart of the Star Queen|Phoenix Flame Edge;Wyrmbone Ridge|The Edge of Fallen Banners;The Troll's Slide|Wizard's Wobble Ridge;The Ridge That Coils|The Edge of Another World"],
    valley: ["The {hfAdj} Vale|{hfMark} Valley|Vale of the {hfFolk}", "The Vale of Everlasting Kings|Sunfire Valley;The Valley of Dry Bones|Oathbreaker's Bottom;The Vale of Long Naps|Honeyspell Vale;The Valley Without Echoes|The Hollow Where Yesterday Lingers"],
  },
  riversInland: {
    stream: ["The {hfAdj} Brook|{hfMark} Stream|{hfOwner:poss} Water", "The Silver Stream of Queens|Dragongold Water;Wyrmblood Stream|The Weeping Oath River;Giggling Nixie Brook|The Wizard's Drip;The Brook That Flows Uphill|Whisperwater"],
    lake: ["The {hfAdj} Lake|{hfMark} Water|Lake of the {hfFolk}", "The Mirror of the Star Throne|The Lake of the Waiting Sword;Drowned King's Lake|The Kraken's Pool;Mermaid's Paddling Pool|The Jolly Frog King's Lake;The Lake That Dreams of the Sea|The Lake with No Bottom"],
    falls: ["The {hfAdj} Falls|{hfMark} Cascade|{hfOwner:poss} Leap", "The Crownfall Cataract|Phoenix Veil Falls;The Hanged Giant's Cascade|The Thundering Wyrm Spout;Troll's Shower|The Rainbow Sprite Cascade;The Falls That Rise|The Silent Cataract of Voices"],
  },
  seasLakes: {
    sea: ["The {hfAdj} Sea|The {hfMark} Sea|Sea of the {hfFolk}", "The Sea of the Dawn Crown|The Emperor Serpent's Ocean;The Sea of Drowned Banners|The Leviathan's Maw;The Mermaids' Millpond|The Bubbling Sprite Sea;The Sea That Dreams|The Glass-Still Ocean of Voices"],
    bay: ["The {hfAdj} Bay|{hfMark} Bay|{hfOwner:poss} Haven", "The Bay of the Golden Fleet of Elves|Sea-Dragon Anchorage;Wreckwyrm Bay|The Bight of Sunken Oaths;Sea Maiden's Cradle|Dolphin Frolic Bay;The Bay Where Tides Stand Still|Moonwrack Bight"],
    inlet: ["The {hfAdj} Gulf|{hfMark} Inlet|{hfOwner:poss} Fjord", "The Fjord of the Giant-Kings' Longships|Starfire Sound;Corpse-Light Creek|The Gullet of the Deep Wyrm;Otter Wizard's Creek|The Tickling Tide Inlet;The Inlet That Goes On Forever|Echo-Sleeper Fjord"],
  },
  coastsIslands: {
    cove: ["The {hfAdj} Cove|{hfMark} Cove|{hfOwner:poss} Cove", "The Cove of the Silver Swan-Ships|Trident King's Quay;Siren's Boneyard Cove|The Cove of the Wyrm-Banners;Pirate Sprite Cove|The Napping Seal Strand;The Cove Beneath the Waves|Moonshell Hollow Cove"],
    headland: ["The {hfAdj} Head|{hfOwner:poss} Point|Cape of the {hfFolk}", "The Beacon Cape of the Elder Kings|Griffinwatch Head;Wrecker Wyrm Point|The Cape of Last Farewells;Waving Giant Head|The Puffin Mage's Nose;The Headland That Turns Its Face|Cape Mirage-of-Towers"],
    island: ["The {hfAdj} Isle|{hfOwner:poss} Isle|Isle of the {hfFolk}", "The Isle of the Evergreen Throne|The Sapphire Phoenix Isle;The Isle of the Bone Tower|Wyrm-Sleep Rock;The Isle of Dancing Crabs and Wizards|Honeymead Island;The Island That Sails|The Isle That Is a Shell"],
  },
  seaCharts: {
    reef: ["The {hfAdj} Reef|{hfMark} Rocks|{hfOwner:poss} Teeth", "The Coral Crown of the Sea King|The Pearl Throne Reef;The Drowned Giant's Knuckles|Shipbane Wyrm Reef;The Mermaid's Comb|Tickle-Keel Ledges;The Reef That Shifts at Night|The Singing Skerries"],
    bank: ["The {hfAdj} Bank|{hfMark} Shoals|{hfOwner:poss} Sands", "The Dragon Hoard Bank|Sunfire Gold Shallows;The Graveyard of Oathbreakers' Keels|Wraithwater Shoals;The Walrus Wizard's Wallow|Sandcastle Sprite Bank;The Bank That Is a Sleeping Whale|The Vanishing Moon Shoals"],
    channel: ["The {hfAdj} Channel|{hfMark} Passage|{hfOwner:poss} Gut", "The Royal Road of the Swan-Ships|The Starlit Narrows;The Kraken's Throat|The Passage of the Drowned Oath;The Dolphin Bard's Run|Merry Mermaid Passage;The Channel Open One Day in Seven|The Backward-Tide Passage"],
  },
  routeNames: {
    road: ["The {hfAdj} Road|{hfMark} Way|Road of the {hfFolk}", "The Processional of the Dragon Throne|The High King's Starway;The Gibbet Road of the Corpse-King|Wyrm-Scorched Way;The Tinker Wizard's Cart Track|Toadstool Lane;The Road That Chooses|The Way with One End"],
    trade: ["The {hfAdj} Trade Road|{hfMark} Road|{hfOwner:poss} Way", "The Moonsilver Way|The Phoenix Spice Road;The Bone-Merchants' Road|The Cursed Coin Way;The Gnome Pedlars' Run|The Cheese Wizard's Road;The Dream-Traders' Road|The Market Way of Shadows"],
    pilgrim: ["The {hfAdj} Pilgrim Way|{hfMark} Path|Path of the {hfFolk}", "The Stair to the Throne of Stars|The Ascent of the Elder Flame;The Penance Road of Oathbreakers|The Barefoot Barrow Path;The Merry Hermit's Ramble|The Blistered Bard's Path;The Path Walked Only Backward|The Pilgrimage to Nowhere Twice"],
  },
};

/** Sacred places has no kinds of its own: sixteen whole names and four shapes. */
export const SACRED = ["the {hfAdj} Shrine|the Sanctum of the {hfFolk}|the {hfMark} Altar|the {hfAdj} {sacredLand} of the {hfFolk}", "the Temple of the Throne of Stars|the Sky Altar of the First Mages|the High Sanctum of the Phoenix|the Mountain of the Crowned Flame;the Barrow Shrine of the Hollow King|the Altar of Broken Oaths|the Well of the Weeping Wyrm|the Black Grove of the Unforgiven;the Chapel of the Lucky Toad|the Shrine of Misplaced Spoons|the Wishing Well of the Laughing Maidens|the Hermit Wizard's Kettle Stone;the Shrine That Dreams|the Well of Unasked Questions|the Temple Seen Only by Moonlight|the Stone That Remembers Tomorrow"];

const fixed = (spec) => spec.split(";").flatMap((part, i) => part.split("|").map((p) => ({ p, t: [TONES[i]] })));
const shapesOfKind = ([patterns, names]) => [
  ...patterns.split("|").map((p) => ({ p, w: 6, f: "myth", ...(/ of the \{|^[A-Z]\w+ of /.test(p) ? { of: true } : {}), sty: SC })),
  ...fixed(names).map((e) => ({ p: e.p, w: 1, f: "fixed", t: e.t, sty: SC })),
];

const FILES = {
  "wilds.json": ["mountainNames", "forestNames", "desertNames", "moorNames", "wetlandNames", "grasslandNames"],
  "places.json": ["lands", "farmland", "hillsValleys", "riversInland"],
  "waters.json": ["seasLakes", "coastsIslands", "seaCharts"],
};

if (process.argv[1]?.endsWith("content-land.mjs")) {
  edit("settlement-vocab.json", (j) => Object.entries(pools).forEach(([name, entries]) => j.pool(name, entries)));
  for (const [file, modules] of Object.entries(FILES)) edit(file, (j) => modules.forEach((m) => Object.entries(LAND[m]).forEach(([kind, spec]) => j.append(`shapes/${m}/${kind}`, shapesOfKind(spec)))));
  edit("route-names.json", (j) => Object.entries(LAND.routeNames).forEach(([kind, spec]) => j.append(`shapes/${kind}`, shapesOfKind(spec))));
  edit("deity-names.json", (j) => {
    const [patterns, names] = SACRED;
    const base = { kind: "place", form: "L2" };
    j.append("shapes", [...patterns.split("|").map((p) => ({ p, w: 14, ...base, sty: SC })), ...names.split(";").flatMap((part, i) => part.split("|").map((p) => ({ p, w: 2, ...base, f: "fixed", t: [TONES[i]], sty: SC })))]);
  });
}
