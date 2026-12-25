// Batch 7c, group 1 (land, sea, charts, routes and sacred places): the shared words and shapes of steampunk. Every entry is tagged with the style, belongs to no culture, and is
// listed in docs/style-7c.md. Run: node scripts/style7c/content-land.mjs, then npm run tables. Idempotent.
import { edit } from "../style7a/insert.mjs";
import { frames, poolEntries, STYLE, whole } from "./pools.mjs";

/** By module and main kind: patterns split by "|", then eight whole names, "grand|grand;grim|grim;light|light;strange|strange". */
export const LAND = {
  mountainNames: {
    peak: ["The {stAdj} Peak|{stOwner:poss} Peak|{stMark} Peak|Peak of the {stFolk}", "The Peak of the Funicular Kings|The Brass Beacon Summit;The Peak of the Lost Airship|Mount Boilerburst;The Inventor's Bald Head|Mount Dropped Spanner;The Peak That Ticks|The Summit of Tame Lightning"],
    range: ["The {stAdj} Mountains|The {stMark} Range|Mountains of the {stFolk}", "The Hundred-Tunnel Mountains|The Rampart of the Railway Kings;The Smokestack Mountains|The Buried Navvies' Range;The Out-of-Puff Mountains|The Leaky Bellows Range;The Mountains on Hidden Wheels|The Clock-Tooth Mountains"],
    ridge: ["The {stAdj} Ridge|{stMark} Ridge|{stOwner:poss} Edge", "The Rack-Railway Ridge|The Semaphore Crown;The Runaway Wagon Ridge|Slag-Fall Edge;Hold-Your-Hat Ridge|The Goggled Goat's Edge;The Ridge of Turning Vanes|The Magnetic Spine"],
  },
  forestNames: {
    forest: ["The {stAdj} Forest|The {stMark} Forest|Forest of the {stFolk}", "The Emperor's Pit-Prop Forest|The Forest of the Great Survey;The Soot-Leaf Woods|The Forest of Fallen Balloons;The Umbrella Tree Woods|The Forest of Misplaced Goggles;The Copper-Leaf Forest|The Wood of Wind-Up Birds"],
    grove: ["The {stAdj} Grove|{stMark} Grove|{stOwner:poss} Grove", "The Grove Under the Crystal Roof|The Jubilee Oaks;The Lightning-Struck Grove|The Last Grove Before the Mills;The Professor's Picnic Grove|The Tea-Urn Copse;The Grove of Brass Acorns|The Grove That Grows on Coal-Gas"],
    clearing: ["The {stAdj} Clearing|{stMark} Clearing|{stOwner:poss} Clearing", "The Airship Queen's Landing|The Clearing of the First Ascent;The Charcoal-Burned Clearing|The Crash of the Night Balloon;The Bouncing Balloon Clearing|The Secret Croquet Lawn;The Clearing of Burnt Circles|The Glade of the Waiting Automaton"],
  },
  desertNames: {
    desert: ["The {stAdj} Desert|The {stMark} Desert|Desert of the {stFolk}", "The Desert of the Trans-Continental Line|The Sands of the Golden Rail;The Desert of the Stranded Express|The Dry Boiler Waste;The Desert Without a Tea-Room|The Great Sand-Yacht Playground;The Desert of Glass Lightning|The Sands That Run Like Clocks"],
    dune: ["The {stAdj} Dunes|{stMark} Dunes|{stOwner:poss} Dunes", "The Sand-Yacht Admiral's Dunes|The Dunes of the Gilded Caravan;The Swallowed Locomotive Dunes|The Dunes of Seized Gears;The Sand-in-the-Sandwiches Dunes|The Steam-Sledge Dunes;The Hourglass Dunes|The Dunes That Hum at Noon"],
    rock: ["The {stAdj} Rock|{stMark} Rock|{stOwner:poss} Pillar", "The Surveyor-General's Pillar|The Rock of the Golden Rivet;The Rock of the Last Telegram|Broken Axle Rock;Top Hat Rock|The Rock Like a Teapot;The Lodestone Colossus|The Rock With a Keyhole"],
  },
  moorNames: {
    moor: ["The {stAdj} Moor|The {stMark} Moor|Moor of the {stFolk}", "The Moor of the Grand Balloon Muster|The Sky Admiral's Moor;The Moor of the Escaped Engine|The Fog-Signal Moor;The Lost Bicycle Moor|The Moor of Soggy Sandwiches;The Moor of Wandering Lamps|The Moor Where Watches Stop"],
    hill: ["The {stAdj} Hill|{stMark} Hill|{stOwner:poss} Hill", "Telescope Hill|The Hill of the Royal Semaphore;Gallows Signal Hill|The Hill of the Hollow Mine;Kite and Kettle Hill|The Velocipede Racers' Hill;The Hill That Winds Itself|The Hill of the Buried Machine"],
    stone: ["The {stAdj} Stone|{stMark} Stone|Stones of the {stFolk}", "The Imperial Survey Stone|The Stone of the First Telegraph;The Stone of the Drowned Navvies|The Mill-Owner's Curse Stone;The Bent Spanner Stone|The Stone That Broke Three Drills;The Stone With a Pulse of Steam|The Galvanised Monolith"],
  },
  wetlandNames: {
    marsh: ["The {stAdj} Marsh|{stMark} Marsh|Marsh of the {stFolk}", "The Marsh of the Great Pumping Engines|The Lord Drainer's Marsh;The Marsh of Sunk Locomotives|The Gasworks Mire;The Marsh of Lost Galoshes|The Steam-Frog Marsh;The Marsh of Bottled Lights|The Marsh That Breathes Coal-Gas"],
    bog: ["The {stAdj} Bog|{stMark} Bog|{stOwner:poss} Mire", "The Bog of the Buried Exhibition|The Peat-Barons' Bog;The Bog That Took the Night Mail|The Tar-Pit of the Bankrupt Works;The Bog of One Boot|The Unfortunate Picnic Bog;The Bog of Ticking Bubbles|The Galvanic Mire"],
    isle: ["The {stAdj} Islet|{stOwner:poss} Islet|Isle of the {stFolk}", "The Isle of the Crystal Pump-House|The Inventress's Retreat;The Isle of the Exiled Chemist|The Quarantine Balloon Islet;The Isle of Runaway Teaspoons|The Pedal-Boat Islet;The Isle of the Single Lamp|The Islet on Iron Legs"],
  },
  grasslandNames: {
    plain: ["The {stAdj} Plain|The {stMark} Plain|Plains of the {stFolk}", "The Plain of the Thousand Airships|The Land-Ironclad Proving Grounds;The Plain of Burnt Balloons|The Plain Where the Rails Ended;The Steam-Buggy Racing Plain|The Plain of Runaway Hats;The Plain of Copper Masts|The Plain of Slow Lightning"],
    down: ["The {stAdj} Downs|{stMark} Downs|{stOwner:poss} Rise", "The Royal Aerostat Downs|The Heliograph Downs;The Downs of the Pit Disaster|The Grey Smoke Downs;The Tumbling Glider Downs|The Hamper and Blanket Downs;The Downs of Whispering Wires|The Uplands of the Wind-Harp"],
    meadow: ["The {stAdj} Meadow|{stMark} Meadow|Meadow of the {stFolk}", "The Garden-Party Meadow of the Engine Lords|The Regatta Meadow;The Meadow Under the Slag|The Ash-Flower Meadow;The Mechanical Cow Meadow|The Meadow of Exploding Picnics;The Meadow of Clockwork Bees|The Meadow Lit From Below"],
  },
  lands: {
    country: ["The {stAdj} Lands|The {stMark} Country|Country of the {stFolk}", "The Realm of the Iron Rails|The Empire Beneath the Airships;The Country of Endless Chimneys|The Coal-Dust Dominion;The Country of Excellent Bicycles|The Land of Buttered Crumpets;The Land That Runs on Springs|The Country Above the Smoke"],
    shire: ["The {stAdj} Counties|{stMark} County|{stOwner:poss} District", "The Railway Queen's District|The Ironmasters' Counties;The Blackened Counties|The Pit-Closure District;The County of Competing Brass Bands|The Jam Factory District;The County of Tuned Chimneys|The District of Night-Blue Lamps"],
    parish: ["The Township of the {stFolk}|{stMark} Township|{stOwner:poss} Village", "The Model Township of the Great Works|The Village of the Golden Boiler;The Township of Shut Mills|The Village Under the Viaduct;Spanner-in-the-Works|Little Puffing;The Village of Wound-Up Neighbours|The Township Where Lamps Whisper"],
  },
  farmland: {
    field: ["The {stAdj} Field|{stMark} Field|{stOwner:poss} Field", "The Steam-Plough Prize Field|The Exhibition Wheat;The Field of Ash and Clinker|The Ruptured Boiler Field;The Runaway Thresher's Field|The Giant Marrow Field;The Field of Galvanised Turnips|The Field That Harvests Itself"],
    enclosure: ["The {stAdj} Paddock|{stMark} Pens|{stOwner:poss} Paddock", "The Prize Bull's Iron Pavilion|The Stud of the Iron Horses;The Knacker's Steam-Yard|The Pit Ponies' Last Paddock;The Pen of Motorised Hens|The Goat That Ate the Blueprints;The Paddock of Brass Sheep|The Fold With a Winding Key"],
    farm: ["The {stAdj} Farm|{stMark} Farm|{stOwner:poss} Farm", "The Glasshouse Farm of the Lord Inventor|Hundred-Horsepower Farm;Clinker Farm|The Farm the Railway Halved;The Farm of Automatic Milking Disasters|Steam-Pie Farm;Mushroom and Magnet Farm|The Farm Under the Airship's Shadow"],
  },
  hillsValleys: {
    hill: ["The {stAdj} Hill|{stMark} Heights|Hill of the {stFolk}", "Funicular Hill|The Hill of the Crystal Observatory;Spoil-Tip Hill|The Hill of the Closed Sanatorium;The Hill of Failed Flying Machines|Penny-Farthing Tumble;The Hill With a Heart of Gears|The Humming Pylon Hill"],
    ridge: ["The {stAdj} Ridge|{stMark} Edge|{stOwner:poss} Lookout", "The Grand Viaduct Ridge|The Ironmasters' Terrace;The Ridge of the Broken Cable|Dead Signal Edge;The Ridge of Flapping Contraptions|Brake-Handle Ridge;The Ridge of Silent Whistles|The Storm-Catchers' Edge"],
    valley: ["The {stAdj} Valley|{stMark} Valley|Valley of the {stFolk}", "The Valley of the Great Furnaces|The Vale of Nine Viaducts;The Valley of Perpetual Smog|The Flooded Works Valley;The Valley of Tooting Trains|The Vale of Second Breakfast Carriages;The Valley of the Sleeping Engine|The Vale Where Clocks Run Backward"],
  },
  riversInland: {
    stream: ["The {stAdj} River|{stMark} River|{stOwner:poss} Water", "The River of a Thousand Mill-Wheels|The Grand Hydraulic Canal;The River of Dye and Cinders|The Boilermen's Regret;The Paddle-Steamer Race Water|The River of Escaped Hats;The River That Turns to Steam|The Quicksilver Brook"],
    lake: ["The {stAdj} Lake|{stMark} Lake|Lake of the {stFolk}", "The Lake of the Royal Submersible|The Ironclad Regatta Lake;The Lake of the Sunken Foundry|The Mill-Drowned Lake;The Leaky Submarine Lake|The Pedalling Swans' Lake;The Lake of Upside-Down Gaslights|The Lake That Hums Below"],
    falls: ["The {stAdj} Falls|{stMark} Falls|{stOwner:poss} Leap", "The Dynamo Falls|The Falls of the Turbine Lords;The Barrel-Rider's Grave|The Falls of the Burst Dam;The Free Shower-Bath Falls|The Umbrella-Snatcher;The Falls That Stop on Sundays|The Electric Cascade"],
  },
  seasLakes: {
    sea: ["The {stAdj} Sea|The {stMark} Sea|Sea of the {stFolk}", "The Sea of the Ironclad Emperors|The Great Cable Sea;The Sea of Cut Telegraphs|The Coal-Smoke Sea;The Sea of Seasick Admirals|The Paddle-Wheelers' Pond;The Sea of Submarine Lamps|The Sea Beneath the Aether Tide"],
    bay: ["The {stAdj} Bay|{stMark} Bay|{stOwner:poss} Bay", "The Bay of the Grand Steam Review|The Bay of Golden Funnels;The Bay of Burst Boilers|The Prison Hulk Roads;Bathing-Machine Bay|The Bay of Runaway Deckchairs;The Bay of the Brass Whale|The Bay Where Compasses Waltz"],
    inlet: ["The {stAdj} Inlet|{stMark} Inlet|{stOwner:poss} Creek", "The Submarine Builders' Inlet|The Imperial Coaling Creek;The Wreckers' Lamp Inlet|Black Oil Creek;The Leaky Launch Inlet|The Professor's Swimming Creek;The Inlet of the Diving Bells|The Creek With Iron Doors"],
  },
  coastsIslands: {
    cove: ["The {stAdj} Cove|{stMark} Cove|{stOwner:poss} Cove", "The Cove of the First Submersible|The Pleasure-Steamer Cove;The Gun-Smugglers' Boiler Cove|The Cove of the Drowned Diver;Bathing-Machine Cove|The Cove of Stolen Deckchairs;The Cove of Brass Crabs|The Cove With a Door Under It"],
    headland: ["The {stAdj} Head|{stOwner:poss} Point|Cape of the {stFolk}", "The Cape of the Great Electric Light|Cape Semaphore;The Cape of the Lost Air Mail|Fog-Siren Head;Hang-Glider's Mistake|Ice-Cream Steamer Point;The Head of the Listening Horn|The Cape of Bottled Storms"],
    island: ["The {stAdj} Island|{stOwner:poss} Island|Island of the {stFolk}", "The Island of the Inventor-King|The Sky-Dock Island;The Island of the Exiled Automatons|Prison Boiler Island;The Island of Mechanical Parrots|Treacle Mine Island;The Island With a Propeller|The Island of Self-Building Towers"],
  },
  seaCharts: {
    reef: ["The {stAdj} Reef|{stMark} Reef|{stOwner:poss} Teeth", "The Reef of the Grand Ironclad|The Telegraph Cable Reef;The Reef of Split Boilers|The Paddle-Breakers;The Lost Teaspoon Reef|The Captain's Embarrassment;The Reef of Copper Coral|The Magnet Rocks"],
    bank: ["The {stAdj} Bank|{stMark} Shoals|{stOwner:poss} Sands", "The Admiralty Survey Bank|The Bullion Steamer Sands;The Coal-Barge Graveyard|The Stokers' Last Sands;The Cricket at Low Tide Bank|The Dropped Anchor Shoals;The Bank That Swallows Clocks|The Ticking Shoals"],
    channel: ["The {stAdj} Channel|{stMark} Passage|{stOwner:poss} Narrows", "The Ironclad Channel|The Grand Dredgers' Passage;The Torpedo Gut|The Channel of Sunk Colliers;The Paddle-Boat Squeeze|The Honk Twice Passage;The Channel of Singing Cables|The Passage of the Diving Lamps"],
  },
  routeNames: {
    road: ["The {stAdj} Road|{stMark} Road|Road of the {stFolk}|{stOwner:poss} Road", "The Grand Macadam of the Engine Lords|The Steam-Carriage Imperial Way;The Navvies' Bone Road|The Toll of the Smog Doctor;The Puncture Mile|The Runaway Omnibus Road;The Road That Rolls Beneath You|The Gaslit Road to Nowhere Marked"],
    trade: ["The {stAdj} Trade Road|{stMark} Freightway|{stOwner:poss} Run|Trade Road of the {stFolk}", "The Golden Freight Line|The Company's Air-Freight Way;The Black Powder Run|The Strike-Breakers' Haul;The Tinned Peaches Run|The Hot Pie Express Way;The Aether Bottlers' Road|The Freight That Loads Itself"],
    pilgrim: ["The {stAdj} Pilgrim Way|{stMark} Pilgrimage|Path of the {stFolk}|{stOwner:poss} Penance", "The Pilgrims' Funicular|The Ascent to the First Engine;The Walk of the Mill Orphans|The Penance of the Poison Chemist;The Pilgrimage by Penny-Farthing|The Pilgrims' Tea-Stops;The Path of the Clockwork Monks|The Pilgrimage of Lit Filaments"],
  },
};

/** Sacred places has no kinds of its own: sixteen whole names and four shapes. Lower-case leaders, as the module's own. */
export const SACRED = ["the {stAdj} Chapel|the {stMark} Shrine|the Temple of the {stFolk}|the {stAdj} {sacredLand} of the {stFolk}", "the Cathedral of the Great Engine|the Temple of the First Spark|the Brass Basilica|the Sky-Chapel of the Aeronauts;the Chapel of the Boiler Dead|the Soot-Veiled Altar|the Shrine of the Last Shift|the Crypt of Rusted Prayers;the Chapel of the Blessed Kettle|the Shrine of Lost Umbrellas|the Travelling Tram Chapel|the Oil-Can Shrine;the Shrine That Winds Itself|the Temple of Bottled Lightning|the Chapel of the Praying Automaton|the Altar of the Unheard Bell"];

const FILES = {
  "wilds.json": ["mountainNames", "forestNames", "desertNames", "moorNames", "wetlandNames", "grasslandNames"],
  "places.json": ["lands", "farmland", "hillsValleys", "riversInland"],
  "waters.json": ["seasLakes", "coastsIslands", "seaCharts"],
};
const shapes = (module, kind, [patterns, names]) => [
  ...patterns.split("|").map((p) => ({ p, w: 6, f: "myth", ...(/ of the \{|^[A-Z]\w+ of /.test(p) ? { of: true } : {}), sty: [STYLE] })),
  ...frames(module, kind).map((e) => ({ ...e, sty: [STYLE] })),
  ...whole(names).map((e) => ({ p: e.p, w: 1, f: "fixed", t: e.t, sty: [STYLE] })),
];

if (process.argv[1]?.endsWith("content-land.mjs")) {
  edit("settlement-vocab.json", (j) => Object.entries(poolEntries()).forEach(([name, entries]) => j.pool(name, entries)));
  for (const [file, modules] of Object.entries(FILES)) edit(file, (j) => modules.forEach((m) => Object.entries(LAND[m]).forEach(([kind, spec]) => j.append(`shapes/${m}/${kind}`, shapes(m, kind, spec)))));
  edit("route-names.json", (j) => Object.entries(LAND.routeNames).forEach(([kind, spec]) => j.append(`shapes/${kind}`, shapes("routeNames", kind, spec).map((e) => (/\{town[}:]/.test(e.p) ? { ...e, self: false } : e)))));
  edit("deity-names.json", (j) => {
    const base = { kind: "place", form: "L2" };
    j.append("shapes", [
      ...SACRED[0].split("|").map((p) => ({ p, w: 14, ...base, sty: [STYLE] })),
      ...frames("sacred", "place").map(({ p }) => ({ p, w: 18, ...base, sty: [STYLE] })),
      ...whole(SACRED[1]).map((e) => ({ p: e.p, w: 2, ...base, f: "fixed", t: e.t, sty: [STYLE] })),
    ]);
  });
}
