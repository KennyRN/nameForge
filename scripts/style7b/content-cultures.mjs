// Batch 7b (style tables brief §3): each culture's own words for the three future modules (spacecraft, stars and space, hyperspace charts), which brief 6 left to the styles brief.
// Writes packages/core/src/data/north7b.json, in the shape of north5c.json: packages/core/src/north5c.ts reads both. Three lists a culture: living things and emblems; made things and places of its history;
// and hopes. Everything is the English word, plain and secular: no god, saint, holy place or real spacecraft (the Andean and Polynesian lists hold beasts, plants and tools alone).
// Run with `node scripts/style7b/content-cultures.mjs`. The output is generated: edit this file, not the JSON.
import { writeFileSync } from "node:fs";

const WORDS = {
  english: "Greyhound|Mastiff|Bramble|Oak|Skylark|Badger;Village Green|Longbow|Lantern|Market Cross|Kettle|Signal Box;Fair Play|Steady On|Good Fellowship|Second Innings",
  "anglo-saxon": "Boar|Wild Goose|Ash Tree|Heath Wolf|Whale;Mead Hall|Shield Wall|Ring Hoard|Whale Road|Harp|Boundary Oak;Oath-Keeper|Wayfarer|Ring-Giver|Hall-Joy",
  welsh: "Red Kite|Leek|Daffodil|Mountain Pony|Otter;Coracle|Slate Quarry|Harp|Choir|Pit Lamp|Roadside Inn;Homesickness|Close Harmony|Warm Welcome|Long Song",
  scottish: "Thistle|Wildcat|Golden Plover|Highland Pony|Red Grouse;Lighthouse|Peat Fire|Pipe Band|Tartan|Herring Boat|Clan Hall;Stubborn Hope|First Foot|Hard Bargain|High Road",
  irish: "Shamrock|Wolfhound|Curlew|Red Deer|Hawthorn;Round Tower|Currach|Fiddle|Turf Fire|Fair Day|Half-Door;Good Talk|Soft Day|Safe Home|Long Welcome",
  cornish: "Chough|Pilchard|Gorse|Basking Shark|Lobster;Engine House|Tin Lode|Pasty|Wrecking Lamp|Gig|Harbour Wall;One and All|Deep Luck|Proper Job|Homeward Tide",
  celtic: "Hare|Blackthorn|Heron|Rowan|White Mare;Hill Fort|Chariot|Bronze Horn|Cattle Raid|Gold Collar|Crane Bag;Wandering|Boldness|Kinship|Merriment",
  norse: "Raven|Polar Bear|Walrus|Reindeer|Gyrfalcon;Longship|Rune Stone|Drinking Horn|Fjord|Whetstone|Turf House;Far-Farer|Good Wind|Fair Shares|Land-Taking",
  scandinavian: "Elk|Lynx|Eider|Cloudberry|Arctic Fox;Ice Road|Stave Hall|Steam Bath|Fishing Hut|Red Cottage|Ski Track;Just Enough|Midsummer|Quiet Company|Cosiness",
  german: "Linden|Black Bear|Stork|Alpine Star|Badger Hound;Cuckoo Clock|Guild Hall|Forest Railway|Beer Garden|Printing Press|Toll Castle;Far Roads|Punctual|Thoroughness|Clear Order",
  dutch: "Tulip|Lapwing|Grey Heron|Eel|Milk Cow;Windmill|Polder|Canal House|Skating Match|Sea Dyke|Spyglass;Dry Feet|Plain Speaking|Thrift|Good Ballast",
  french: "Cockerel|Iris|Truffle Hound|Vine|Nightjar;Pavement Table|Vineyard Wall|Fencing Mask|Ferris Wheel|Bakery|Barricade;Love of Life|Flair|Bright Reason|Fraternity",
  italian: "She-Wolf|Lemon Tree|Swallow|Cypress|Wild Boar;Gondola|Carnival Mask|Bell Tower|Marble Quarry|Opera House|Stove-Top Coffee;Sweet Idleness|Flourish|Grand Finale|Rebirth",
  spanish: "Black Bull|Orange Tree|Ibex|Imperial Eagle|Black Sheep;Guitar|Windmill Hill|Treasure Galleon|Courtyard|Fan Dance|Olive Press;Afternoon Nap|Bravado|Tilting|Long Lunch",
  portuguese: "Cork Oak|Sardine|Water Dog|Black Swift|Laurel;Caravel|Blue Tile|Star Chart|Tram|Port Cellar|Cod Fleet;Longing|New Coast|Calm Bay|Far Harbour",
  iberian: "Lynx|Fig Tree|White Horse|Flamingo|Acorn Pig;Frontier Castle|Dance Shoes|Sherry Cask|Mule Track|Whitewashed Town|Aqueduct;Gallantry|Reconciliation|High Honour|Good Harvest",
  roman: "Laurel Wreath|She-Wolf|Goose|Fig|War Elephant;Aqueduct|Paved Road|Legion Camp|Milestone|Bathhouse|Triumphal Arch;Steadfastness|Good Order|Gravity|Civic Duty",
  greek: "Olive Tree|Owl|Octopus|Cicada|Wild Thyme;Trireme|Theatre|Amphora|Marathon|Marketplace|Bronze Mirror;Hospitality|Moderation|Excellence|Found It",
  byzantine: "Double Eagle|Peacock|Silkworm|Mulberry Tree|Sea Bream;Mosaic|Purple Robe|Great Chain|Racecourse|Water Clock|Signal Beacon;Silver Tongue|Patience|Ceremony|Subtlety",
  "greek-byzantine": "Dolphin|Myrtle|Partridge|Pomegranate|Goat;Fishing Lamp|Sponge Boat|Harbour Tavern|Threshing Floor|Marble Lion|Sea Wall;Good Company|Homecoming|Zeal|Wit",
  slavic: "Birch|Brown Bear|Sturgeon|Cornflower|Firebird;Tea Urn|Log Cabin|Three-Horse Sleigh|Onion Dome|Birchbark Letter|Painted Egg;Bread and Salt|Endurance|Wide Soul|Thaw",
  turkic: "Grey Wolf|Tulip Garden|Nightingale|Ram|Plane Tree;Caravanserai|Coffee House|Kettledrum|Carpet Loom|Shadow Theatre|Bridge of Boats;Sworn Welcome|Good Fortune|Free Riding|Keen Trade",
  mongol: "Wild Horse|Marmot|Snow Leopard|Steppe Antelope|Bactrian Camel;Felt Tent|Post Rider|Hunting Bow|Horsehead Fiddle|Wrestling Ground|Milking Mare;Open Sky|Long Ride|Quick Muster|Wide Pasture",
  steppe: "Golden Eagle|Wormwood|Crane|Bustard|Sand Fox;Saddle|Wagon Camp|Grass Mound|Lasso|Summer Pasture|Horse Fair;Free Grass|Kinsmen|Restlessness|Even Trade",
  arabic: "Oryx|Date Palm|Gazelle|Desert Hound|Pearl Oyster;Star Table|Coffee Pot|Pearl Bank|Wind Tower|Caravan Lamp|Spice Market;Open Hand|Clear Reckoning|Eloquence|Deep Shade",
  persian: "Cypress Grove|Songbird|Saffron|Cheetah|Rose;Walled Garden|Miniature|Polo Field|Carpet|Ice House|Royal Road;Spring Picnic|Courtesy|Fine Verse|Delight",
  "arabic-persian": "Sand Grouse|Jasmine|Crested Lark|Pistachio|Desert Fox;Observatory|Water Wheel|Chessboard|Paper Mill|Lute|House of Learning;Good Counsel|Generosity|Riddle|Fair Weather",
  egyptian: "Lotus|Hippopotamus|Papyrus|Ibis|Donkey;Reed Boat|Sandstone Quarry|Flood Gauge|Writing Palette|Game Board|Mudbrick Wall;High Water|Black Earth|Long Memory|Balance",
  ethiopian: "Coffee Bush|Black-Maned Lion|Highland Baboon|Bearded Vulture|Fig Sycamore;Coffee Ceremony|Rock Stair|Salt Caravan|Highland Terrace|Round House|Reed Raft;Unconquered|Thirteenth Month|High Country|Shared Plate",
  bantu: "Buffalo|Baobab|Weaver Bird|Crowned Crane|Honeyguide;Stone Enclosure|Iron Hoe|Talking Drum|Cattle Post|Copper Cross|Royal Kraal;Togetherness|Many Hands|Good Rains|Long Road",
  "west-african": "Pied Crow|Shea Tree|Tortoise|Silk-Cotton Tree|Guinea Fowl;Gold Weight|Kente|Market Drum|Bronze Plaque|Story Stool|River Canoe;Sweet Talk|Go Back and Fetch It|Big Laughter|Market Day",
  indian: "Banyan|Peacock|Mongoose|Marigold|Mango;Stepped Well|Kite Festival|Lunch Tin|Spice Boat|Chariot Wheel|Monsoon Drum;Unity in Many|Monsoon|New Zero|Good Omen",
  chinese: "Plum Blossom|Bamboo|Carp|Panda|Peony;Tea House|Paper Lantern|Abacus|Silk Loom|Moon Gate|Porcelain Bowl;Double Happiness|Middle Way|Many Returns|Long Peace",
  japanese: "Red Maple|Crane|Tanuki|Garden Carp|Chrysanthemum;Bullet Train|Hot Spring|Paper Screen|Tea Bowl|Night Market|Wind Chime;Passing Beauty|Perseverance|Good Morning|Mended Gold",
  korean: "Magpie|Mountain Root|Persimmon|White Tiger|Pine;Turtle Ship|Green Porcelain|Heated Floor|Pickle Jar|Printing Block|Mask Dance;Quick Quick|Close Bonds|Morning Calm|Fighting Spirit",
  aztec: "Hummingbird|Prickly Pear|Lake Salamander|Coyote|Marigold;Floating Garden|Obsidian Mirror|Causeway|Cacao Cup|Feather Shield|Ball Court;Flower and Song|Fifth Morning|Full Granary|Sharp Edge",
  maya: "Quetzal|Ceiba|Spider Monkey|Toucan|Jaguar;White Road|Jade Mask|Bark Book|Maize Field|Observatory Dome|Stucco House;Long Count|New Maize|Clear Zenith|Good Counting",
  andean: "Llama|Condor|Guinea Pig|Quinoa|Vicuña;Rope Bridge|Knotted Cord|Terrace|Potato Field|Reed Boat|Pan Pipe;Turn and Turn About|High Air|Good Footing|Shared Work",
  polynesian: "Breadfruit|Frigatebird|Taro|Coconut Crab|Flying Fish;Outrigger|Steering Paddle|Fish Hook|Mat Sail|Bailer|Net Float;Next Island|Steady Swell|Full Nets|Good Landfall",
  american: "Bison|Sequoia|Roadrunner|Rattlesnake|Bald Cypress;Covered Wagon|Drive-In|Diner|Riverboat|Ball Park|Water Tower;Can-Do|Open Road|Home Run|Fresh Start",
};

/** Four sets of frames, so that neighbours do not share their patterns: [weight-ordered pattern lists by module]. The last item of a stars or charts frame is its kind. */
const CRAFT = [
  [["{N0}", 3], ["{A} {N0}", 2], ["{N2}", 3], ["[founder]'s {N1}", 3], ["{N1} of [place]", 2], ["The {N0} and {N1}", 2]],
  [["{N1}", 3], ["{N0} of [place]", 2], ["[founder]'s {N0}", 3], ["The {A} {N1}", 2], ["{N2}", 3]],
  [["{N2}", 3], ["The {N1}", 3], ["{N0} Rising", 2], ["[place] {N0}", 3], ["{A} {N1}", 2], ["{N1} of [place]", 2]],
  [["The {N0}", 3], ["{N0} and {N1}", 2], ["{N2}", 3], ["[place] {N1}", 3], ["[founder]'s {N2}", 2], ["{A} {N0}", 2]],
];
const by = (spec) => Object.entries(spec).flatMap(([kind, list]) => list.split("|").map((p) => [p, 2, "", kind]));
const STARS = [
  { world: "{N0} World|World of the {N1}", orbit: "The {N1} Ring|{N0} Orbit", star: "The {N0} Star|{N2} Star", nebula: "The {N0} Nebula|{N1} Cloud", expanse: "The {N1} Reach|{N0} Gulf" },
  { world: "{N1} Moon|{A} {N0} World", orbit: "{N0} Belt|{N2} Orbit", star: "{N1} Star|[founder]'s {N0}", nebula: "{N0} Veil|The {N1} Nebula", expanse: "{N0} Reach|The {N2} Expanse" },
  { world: "{N2} World|The {N0} Moon", orbit: "{N1} Orbit|The {N0} Ring", star: "{A} {N0} Star|The {N1} Star", nebula: "The {N0} Cloud|{N2} Nebula", expanse: "{N1} Deep|The {N0} Drift" },
  { world: "{N0} Moon|[founder]'s {N1}", orbit: "The {N2} Belt|{N0} Ring", star: "{N0} Light|{N1} Star", nebula: "{N1} Nebula|The {N0} Shoals", expanse: "{N0} Spur|The {N1} Gulf" },
].map(by);
const CHARTS = [
  { waters: "The {N0} Sea|{N1} Gyre", shore: "{N0} Coast|{N1} Shore", shoal: "{N0} Shoal|The {N1} Banks", deep: "The {N0} Trench|{N1} Deep", strait: "The {N1} Narrows|{N0} Strait", current: "The {N0} Current|{N2} Tide", calm: "{N2} Roads|{N1} Anchorage", divide: "The {N0} Divide|{N1} Front", weather: "The {N0} Squalls|{N1} Fog" },
  { waters: "The {N1} Main|{N0} Basin", shore: "The {N1} Coast|{N2} Shore", shoal: "{N1} Reef|{N0} Bank", deep: "{N0} Well|The {N2} Deep", strait: "{N1} Passage|The {N0} Gut", current: "{N1} Drift|The {N0} Race", calm: "The {N0} Slack|{N2} Haven", divide: "{N0} Shear|The {N1} Fork", weather: "{N0} Swell|The {N1} Storms" },
  { waters: "{N2} Sea|The {N0} Gyre", shore: "{N0} Shallows|The {N1} Shore", shoal: "The {N0} Reefs|{N1} Shoal", deep: "{N1} Trough|{N0} Deep", strait: "{N0} Channel|{N2} Passage", current: "The {N1} Tide|{N0} Eddy", calm: "{N0} Lee|The {N2} Calm", divide: "The {N1} Divide|{N0} Fork", weather: "The {N1} Fog|{N0} Squalls" },
  { waters: "{N0} Main|The {N1} Sea", shore: "{N1} Offing|The {N0} Coast", shoal: "The {N1} Bar|{N0} Reef", deep: "{N2} Deep|The {N1} Trench", strait: "The {N0} Passage|{N1} Channel", current: "{N0} Tide|The {N2} Current", calm: "{N1} Roads|The {N0} Haven", divide: "{N0} Front|{N1} Divide", weather: "The {N0} Fog|{N2} Swell" },
].map(by);

const MODULES = {
  spacecraft: { kinds: ["emblems", "made things", "hopes"], frames: CRAFT },
  starsSpace: { kinds: ["emblems", "made things", "hopes"], frames: STARS },
  hyperspaceCharts: { kinds: ["emblems", "made things", "hopes"], frames: CHARTS },
};
const ADJ = "Far|Bright|Lucky|Quiet|Bold|Swift|Distant|Wandering|Fearless|Restless".split("|");

const keys = Object.keys(WORDS);
const modules = Object.fromEntries(Object.entries(MODULES).map(([module, { kinds, frames }]) => [
  module,
  { kinds, cultures: Object.fromEntries(keys.map((key, i) => [key, { n: WORDS[key].split(";").map((l) => l.split("|")), a: ADJ, f: frames[i % 4] }])) },
]));
writeFileSync("packages/core/src/data/north7b.json", `${JSON.stringify({ _about: "Style tables brief, batch 7b: generated by scripts/style7b/content-cultures.mjs. Do not edit by hand.", modules })}\n`);
