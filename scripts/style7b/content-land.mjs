// Batch 7b, group 1 (land, sea, routes, stars and sacred places): the shared words and shapes of space opera and science fiction. Every entry is tagged with its style, belongs to
// no culture, and is listed in docs/style-7b.md. Run: node scripts/style7b/content-land.mjs, then npm run tables. Idempotent.
import { edit } from "../style7a/insert.mjs";
import { frames, poolEntries, STYLE, whole } from "./pools.mjs";

/** By module and main kind: for each style, patterns split by "|", then eight whole names, "grand|grand;grim|grim;light|light;strange|strange". */
export const LAND = {
  mountainNames: {
    peak: {
      so: ["The {soAdj} Peak|{soOwner:poss} Horn|{soMark} Peak|Peak of the {soFolk}", "The Admiral's Crown|The Summit of a Thousand Suns;The Peak of the Last Broadcast|Traitor Regent's Fall;The Pilot's Parking Spot|Mount Wrong Coordinates;The Peak That Answers Hails|The Mountain Built by No One"],
      sf: ["{sfMark} Peak|{sfOwner:poss} Peak|Peak {sfCode}|The {sfAdj} Peak", "Centenary Peak|Mount Landfall;Lost Rover Peak|Mount No Return;Mount Overtime|Sandwich Break Peak;Backscatter Peak|The Peak the Map Forgot"],
    },
    range: {
      so: ["The {soAdj} Mountains|The {soMark} Range|Mountains of the {soFolk}", "The Thrones of the Star Emperors|The Fleet-Watch Mountains;The Broken Dreadnoughts|The Mountains of Fallen Banners;The Bumpy Landing Hills|The Smugglers' Shortcut Range;The Mountains Older Than Their World|The Ninefold Teeth"],
      sf: ["The {sfMark} Range|The {sfAdj} Range|{sfCode} Range|{sfOwner:poss} Mountains", "The Founders' Range|The Hundred-Kilometre Wall;The Dead Relay Mountains|The Suffocation Range;The Wrong Side Mountains|The Washing-Line Range;The Magnetic Range|The Mountains That Creep"],
    },
    ridge: {
      so: ["The {soAdj} Ridge|{soMark} Ridge|{soOwner:poss} Edge", "The Rampart of the Sun Dukes|Sunlance Ridge of the First Fleet;The Edge of the Last Stand|Wreckfall Ridge;The Wobbly Wing Ridge|Lucky Skid Edge;The Ridge That Hums in Code|Starglass Spine"],
      sf: ["{sfMark} Ridge|{sfOwner:poss} Ridge|Ridge {sfCode}|The {sfAdj} Ridge", "Observatory Ridge|Long View Ridge;Whiteout Ridge|Cracked Visor Ridge;Two-Wheeler Ridge|Ridge With a Bench;Radio Shadow Ridge|The Terminator Edge"],
    },
  },
  forestNames: {
    forest: {
      so: ["The {soAdj} Forest|The {soMark} Forest|Forest of the {soFolk}", "The Imperial Star-Oaks|The Emperor's Hunting World-Wood;The Forest of Crashed Ships|The Exile Queen's Thickets;The Forest of Tame Tentacles|The Holiday Fleet's Picnic Woods;The Forest That Thinks in Unison|The Crystal Canopy"],
      sf: ["The {sfAdj} Forest|{sfMark} Forest|Forest {sfCode}|{sfOwner:poss} Forest", "The First Planted Forest|The Oxygen Reserve;The Blight-Control Forest|The Burnt Test Rows;The Leftover Christmas Trees|The Forest of Labelled Trees;The Low-Gravity Pines|The Forest Under Glass"],
    },
    grove: {
      so: ["The {soAdj} Grove|{soMark} Grove|{soOwner:poss} Grove", "The Grove of the Star Senate|The Sun Duchess's Arbour;The Grove of Broken Treaties|The Widowed Regent's Copse;The Galley Cook's Herb Patch|The Dizzy Pilot's Orchard;The Grove That Sings to Ships|The Grove Beyond the Last Gate"],
      sf: ["{sfMark} Grove|Grove {sfCode}|{sfOwner:poss} Grove|The {sfAdj} Grove", "The Charter Trees|Colony Oak Grove;The Quarantine Copse|The Memorial Saplings;The Canteen Orchard|The Break-Time Trees;The Grafted Grove|The Sideways Trees"],
    },
    clearing: {
      so: ["The {soAdj} Clearing|{soMark} Clearing|{soOwner:poss} Landing", "The Glade of First Contact|The Landing of the Star Empress;The Glade of Burnt Shuttles|The Deserters' Clearing;The Bargain Landing Pad|The Automatons' Picnic;The Clearing That Was Here Before the Trees|The Glade of Hovering Stones"],
      sf: ["{sfMark} Clearing|Clearing {sfCode}|{sfOwner:poss} Clearing", "First Camp Clearing|The Founders' Felling;The Crash Clearing|The Defoliated Strip;The Barbecue Clearing|The Unofficial Football Pitch;The Perfectly Round Clearing|The Drone Graveyard Glade"],
    },
  },
  desertNames: {
    desert: {
      so: ["The {soAdj} Waste|The {soMark} Desert|Desert of the {soFolk}", "The Throne-World Sands|The Waste of Two Suns;The Desert of the Glassed Cities|The Sea of Burnt Hulls;The Retired Pirates' Beach|The Pilot's Endless Sandpit;The Desert That Remembers an Ocean|The Humming Sands"],
      sf: ["The {sfAdj} Desert|{sfMark} Desert|Desert {sfCode}|{sfOwner:poss} Desert", "The Great Solar Fields|The Settlers' Crossing;The Perchlorate Flats|The Empty Tank Desert;The Endless Car Park|The Long Way Round;The Static Sands|The Desert With One Tree"],
    },
    dune: {
      so: ["The {soAdj} Dunes|{soMark} Dunes|{soOwner:poss} Dunes", "The Golden Dunes of the First Emperor|The Sun-Sail Crests;The Dunes of the Buried Legion|Void Reaver Dunes;The Skimmer-Racing Dunes|The Dizzy Dunes;The Dunes That Spell Names|The Glass-Singing Crests"],
      sf: ["{sfMark} Dunes|Dune Field {sfCode}|{sfOwner:poss} Dunes|The {sfAdj} Dunes", "The Cathedral Dunes|The Horizon Crests;The Rover-Eater Dunes|The Buried Camp Dunes;The Sledging Dunes|The Sand-in-Everything Dunes;The Barking Dunes|The Slow-Motion Dunes"],
    },
    rock: {
      so: ["The {soAdj} Rock|{soMark} Rock|{soOwner:poss} Pillar", "The Pillar of the Sovereign Star|The Colossus of the Gate-Builders;The Execution Rock of the Usurper|The Blackstar Splinter;The Rock Shaped Like an Admiral|The Pirate's Bottle-Opener;The Rock That Fell Upward|The Floating Obelisk"],
      sf: ["{sfMark} Rock|Outcrop {sfCode}|{sfOwner:poss} Rock|The {sfAdj} Rock", "The Survey Datum|Plaque Rock;Cracked Helmet Rock|Last Oxygen Rock;The Doorstop|The Rock Everyone Photographs;The Magnetic Boulder|The Warm Rock"],
    },
  },
  moorNames: {
    moor: {
      so: ["The {soAdj} Moor|The {soMark} Moor|Moor of the {soFolk}", "The Duelling Moor of the Star Houses|The Moor of the Grand Muster;The Moor of the Vanished Garrison|The Betrayed Fleet's Moor;The Moor of Lost Luggage|The Soggy Landing Grounds;The Moor of Listening Stones|The Moor Under Three Moons"],
      sf: ["{sfMark} Moor|Moor {sfCode}|The {sfAdj} Moor|{sfOwner:poss} Moor", "The Great Lichen Reserve|The First Rain Moor;The Acid Rain Moor|The Downed Drone Moor;The Wet Boots Moor|The Wind Farm With a View;The Moor With No Echo|The Orange Fog Moor"],
    },
    hill: {
      so: ["The {soAdj} Hill|{soMark} Hill|{soOwner:poss} Hill", "Coronation Hill of the Sun Dukes|The Hill of the Star Parliament;The Hill of the Fallen Cruiser|Exile's Last Look;The Hill Where the Ship Won't Start|The Sleepy Gunner's Hill;The Hollow Hill With an Engine Inside|The Hill That Tracks the Sun"],
      sf: ["{sfMark} Hill|Hill {sfCode}|{sfOwner:poss} Hill|The {sfAdj} Hill", "Antenna Hill|Flagpole Hill;Empty Dome Hill|Slag Heap Hill;Kite Hill|Good Signal Hill;The Hill on Stilts|The Hill That Reads as Metal"],
    },
    stone: {
      so: ["The {soAdj} Stone|{soMark} Stone|Stones of the {soFolk}", "The Oathstone of the Star Houses|The First Emperor's Marker;The Stone of the Erased World|The Reavers' Tally Stone;The Good Luck Meteorite|The Drunk Navigator's Stone;The Stone That Counts Down|The Speaking Monolith"],
      sf: ["{sfMark} Stone|Marker {sfCode}|{sfOwner:poss} Stone", "The Landing Stone|The Boundary Stone of Year One;The Stone of the Missing Shift|The Radiation Marker;The Lunch Stone|The Stone With Everyone's Initials;The Stone From Somewhere Else|The Drilled Monolith"],
    },
  },
  wetlandNames: {
    marsh: {
      so: ["The {soAdj} Marsh|{soMark} Marsh|Marsh of the {soFolk}", "The Lotus Marsh of the Empress|The Marsh of Mirrored Fleets;The Marsh of Sunken Cruisers|The Widowed Regent's Mire;The Marsh That Ate My Shuttle|The Smugglers' Muddy Welcome;The Marsh With One Mind|The Glowing Spore Fens"],
      sf: ["{sfMark} Marsh|Wetland {sfCode}|The {sfAdj} Marsh|{sfOwner:poss} Marsh", "The Water Reclamation Marsh|The First Open Water;The Coolant Marsh|The Condemned Reedbeds;The Lost Wellington Marsh|The Duck Trial Wetland;The Methane Shallows|The Marsh That Glows on Schedule"],
    },
    bog: {
      so: ["The {soAdj} Bog|{soMark} Bog|{soOwner:poss} Mire", "The Bog of the Star-Metal Hoard|The Amber Mire of the First Fleet;The Deserters' Quicksand|The Bog of the Drowned Mech;The Landing Gear Bog|Smuggler Aunt's Mud Baths;The Bog That Replays Voices|The Bog of Slow Time"],
      sf: ["{sfMark} Bog|Bog {sfCode}|{sfOwner:poss} Bog", "The Carbon Bank Bog|The Peat Reserve;The Swallowed Digger Bog|The Tailings Bog;The Missing Boot Bog|Bog Standard;The Bubbling Test Bog|The Bog That Conducts"],
    },
    isle: {
      so: ["The {soAdj} Islet|{soOwner:poss} Islet|Isle of the {soFolk}", "The Isle of the Crystal Beacon|The Star Empress's Retreat;The Isle of the Marooned Captain|The Prison Islet of Dukes;The Card-Sharps' Islet|The Isle of Parked Yachts;The Isle Beneath the Hologram|The Islet That Orbits the Lake"],
      sf: ["{sfMark} Islet|Islet {sfCode}|{sfOwner:poss} Islet", "Pumphouse Isle|Signal Fire Isle;Condemned Jetty Isle|The Evacuation Islet;The Ping-Pong Isle|Picnic Pontoon;The Floating Lab|The Isle on the Old Charts Only"],
    },
  },
  grasslandNames: {
    plain: {
      so: ["The {soAdj} Plain|The {soMark} Plain|Plains of the {soFolk}", "The Plain of the Thousand Regiments|The Fleet Review Fields;The Plain of the Scorched Sky|The Plain Where the House Fell;The Hover-Racing Flats|The Plain of Easy Landings;The Plain Drawn for Giants to Read|The Violet Grass Sea"],
      sf: ["{sfMark} Plain|Plain {sfCode}|The {sfAdj} Plain|{sfOwner:poss} Plain", "The Landing Plain|The Breadbasket Grid;The Crop Failure Plain|The Dust Storm Flats;The Runaway Tractor Plain|The Really Big Lawn;The Plain of Mirrors|The Plain Where Compasses Spin"],
    },
    down: {
      so: ["The {soAdj} Downs|{soMark} Downs|{soOwner:poss} Rise", "The Downs of the Grand Admirals' Rest|The Star-Kite Uplands;The Downs of Unmarked Graves|The Ion-Scoured Heights;The Bouncing Moon Downs|The Automatons' Sunday Walk;The Downs With a Pulse|The Uplands of Drifting Boulders"],
      sf: ["{sfMark} Downs|Upland {sfCode}|{sfOwner:poss} Downs|The {sfAdj} Downs", "The Long Runway Downs|Array Downs;The Bare Rock Downs|The Failed Dome Downs;The Escaped Sheep Downs|The Flask of Tea Downs;The Tilting Downs|The Blue Dusk Downs"],
    },
    meadow: {
      so: ["The {soAdj} Meadow|{soMark} Meadow|Meadow of the {soFolk}", "The Meadow of the Peace of Suns|The Bridal Meadow of the Elder Houses;The Meadow of the Last Duel|The Poisoned Star-Lilies;The Space Cows' Meadow|The Picnic at the Edge of the Galaxy;The Meadow That Blooms at Jump-Time|The Meadow of Glass Bees"],
      sf: ["{sfMark} Meadow|Meadow {sfCode}|{sfOwner:poss} Meadow|The {sfAdj} Meadow", "The Pollinator Reserve|The First Wildflowers;The Contaminated Meadow|The Meadow Behind the Fence;Hay Fever Meadow|The Robot Mower's Meadow;The Zero-Wind Meadow|The Meadow Grown From One Seed"],
    },
  },
  farmland: {
    field: {
      so: ["The {soAdj} Field|{soMark} Field|{soOwner:poss} Field", "The Emperor's Star-Wheat|The Tithe Fields of the Sun Dukes;The Field of the Conscripts|The Salted Homestead Field;The Exploding Melon Field|The Galley Cook's Onion Patch;The Field That Faces the Wrong Sun|The Singing Barley"],
      sf: ["{sfMark} Field|Field {sfCode}|{sfOwner:poss} Field|The {sfAdj} Field", "First Harvest Field|The Seed Bank Field;The Rationing Field|The Fallow Reactor Field;The Too Many Courgettes Field|The Talking Tractor's Field;The Vertical Field|The Field Under Red Lamps"],
    },
    enclosure: {
      so: ["The {soAdj} Paddock|{soMark} Pens|{soOwner:poss} Paddock", "The Star-Steed Stud of the Empress|The Royal Beast Enclosure;The Stockade of the Slave-Takers|The Empty Beast-Pens;The Pen of the Escaped Snorters|The Six-Legged Pony Paddock;The Force-Walled Fold|The Paddock of Unseen Grazers"],
      sf: ["Enclosure {sfCode}|{sfMark} Pens|{sfOwner:poss} Paddock|The {sfAdj} Enclosure", "The Pedigree Embryo Pens|The Founders' Fold;The Cull Pens|The Biosecurity Enclosure;The Goats That Eat Cables|The Hen Dome;The Goats at One-Third Weight|The Fold of Cloned Ewes"],
    },
    farm: {
      so: ["The {soAdj} Farm|{soMark} Farm|{soOwner:poss} Homestead", "Two Suns Farm|The Old Soldier's Star-Vineyard;The Farm the Raiders Left|Last Harvest Homestead;Moonmelon Farm|The Retired Pirate's Chicken Farm;The Farm on the Sleeping Machine|The Night-Fruit Farm"],
      sf: ["{sfMark} Farm|Farm Unit {sfCode}|{sfOwner:poss} Farm|The {sfAdj} Farm", "Homesteaders' Farm|Hundred Harvests Farm;Foreclosure Farm|Dry Tank Farm;Potatoes Again Farm|Muddy Dome Farm;Algae Vat Farm|The Farm With No Farmers"],
    },
  },
  hillsValleys: {
    hill: {
      so: ["The {soAdj} Hill|{soMark} Heights|Hill of the {soFolk}", "Star Palace Hill|The Hill of Nine Beacons;Siege Hill|The Hill of the Hanged Envoy;The Hill With the Best Moonrise|Grumpy Automaton Hill;The Hill That Wasn't There Yesterday|The Hill of Buried Light"],
      sf: ["{sfMark} Hill|Rise {sfCode}|{sfOwner:poss} Hill|The {sfAdj} Hill", "Town Dome Hill|Reservoir Hill;Overburden Hill|Shutdown Hill;Bicycle Hill|Last Bus Hill;The Printed Hill|The Hill With No Shadow"],
    },
    ridge: {
      so: ["The {soAdj} Ridge|{soMark} Edge|{soOwner:poss} Watch", "The Wall of the Star Legions|The Admiral's Balcony;The Ridge of Silenced Guns|Reaver's Leap;Jetpack Practice Ridge|The Ridge of Dropped Spanners;The Ridge of Doors|The Mind-Singers' Edge"],
      sf: ["{sfMark} Ridge|Ridge {sfCode}|{sfOwner:poss} Edge", "Skyline Ridge|Turbine Ridge;Fault Line Ridge|The Subsidence Edge;Tea Flask Ridge|Puncture Ridge;The Ridge That Hums at Noon|Interference Ridge"],
    },
    valley: {
      so: ["The {soAdj} Valley|{soMark} Valley|Valley of the {soFolk}", "The Valley of the Star Kings' Tombs|The Vale of the Grand Alliance;The Valley of Dead Engines|The Vale of the Forsworn;The Valley of Bargain Parts|The Sheltered Vale of Retired Heroes;The Valley Where Radios Whisper|The Vale of the Sleeping Ship"],
      sf: ["{sfMark} Valley|Valley {sfCode}|{sfOwner:poss} Valley|The {sfAdj} Valley", "Founders' Vale|The Roofed Valley;The Flash Flood Valley|The Sealed Valley;The Valley With Decent Coffee|Slow Lift Valley;The Pressure-Front Valley|The Valley of Parked Satellites"],
    },
  },
  riversInland: {
    stream: {
      so: ["The {soAdj} Stream|{soMark} River|{soOwner:poss} Water", "The River of Molten Stars|The Imperial Canal of Suns;The River of the Burning Fleet|The Traitors' Water;The Fizzy River|Lost Oar of the Star-Captain;The River That Flows Between Moons|The Quicksilver Song"],
      sf: ["{sfMark} River|Channel {sfCode}|{sfOwner:poss} Creek|The {sfAdj} River", "Meltwater One|Aqueduct River;Coolant Creek|Runoff River;Drippy Pipe Creek|Paddle-If-You-Can Creek;The Timed River|The Creek That Boils at Dusk"],
    },
    lake: {
      so: ["The {soAdj} Lake|{soMark} Lake|Lake of the {soFolk}", "The Mirror of the Star Throne-World|The Lake of the Floating Palace;The Lake of the Sunk Flagship|The Glass-Bottomed Grave;The Lake of Bobbing Robots|The Pilots' Paddling Lake;The Lake That Shows Other Skies|The Lake of Liquid Night"],
      sf: ["{sfMark} Lake|Reservoir {sfCode}|{sfOwner:poss} Lake|The {sfAdj} Lake", "Jubilee Reservoir|The Comet-Melt Lake;The Heavy Metal Lake|The Do Not Drink Lake;Pedalo Lake|The Off-Duty Lake;The Lake Under the Ice Shield|The Perfectly Square Lake"],
    },
    falls: {
      so: ["The {soAdj} Falls|{soMark} Falls|{soOwner:poss} Leap", "The Curtain of the Star Empress|The Thousand-Moon Cataract;The Falls of the Last Escape|The Reaver's Plunge;The Pirate's Free Ship-Wash|The Giggling Falls of Zero-G;The Falls That Drop Upward|The Cataract of Light"],
      sf: ["{sfMark} Falls|Spillway {sfCode}|{sfOwner:poss} Falls|The {sfAdj} Falls", "The Ice-Dam Falls|Hydro Station Falls;The Burst Main Falls|Overflow Falls;Free Shower Falls|The Selfie Falls;The Slow Falls|The Methane Cascade"],
    },
  },
  seasLakes: {
    sea: {
      so: ["The {soAdj} Sea|The {soMark} Sea|Sea of the {soFolk}", "The Sea of a Hundred Moonrises|The Ocean of the Star Emperors;The Sea of Downed Fleets|The Boiling Sea of the Traitor;The Sea of Surfing Pilots|The Bathtub of the Gods of War;The Sea That Dreams of Ships|The Living Ocean's Smile"],
      sf: ["The {sfAdj} Sea|{sfMark} Sea|Basin {sfCode}|{sfOwner:poss} Sea", "The New Rain Sea|The Hundred-Year Sea;The Ammonia Sea|The Sea of Rusting Rigs;The Sea We Ordered|The Slightly Salty Sea;The Sea Beneath the Crust|The Tideless Sea"],
    },
    bay: {
      so: ["The {soAdj} Bay|{soMark} Bay|{soOwner:poss} Bay", "The Bay of the Launching Fleets|Star-Yacht Anchorage;The Bay of the Drowned Moonbase|Mutiny Bay of the Void;The Bay of Cheap Fuel|The Sunbathing Automaton's Bay;The Bay of Double Moontides|The Bay That Hails Passing Ships"],
      sf: ["{sfMark} Bay|Bay {sfCode}|{sfOwner:poss} Bay|The {sfAdj} Bay", "Splashdown Bay|Desalination Bay;Oil Boom Bay|Decommissioned Bay;The Inflatable Boat Bay|Chips by the Bay;The Luminous Algae Bay|The Bay of Breathing Buoys"],
    },
    inlet: {
      so: ["The {soAdj} Inlet|{soMark} Sound|{soOwner:poss} Fjord", "The Fjord of the Star-Whales|The Sound of the Grand Fleet;The Inlet of the Hunted|The Usurper's Narrow Water;Smuggler Aunt's Back Door|The Fjord of Parked Saucers;The Inlet That Leads to Another Sea|The Sound of Distant Engines"],
      sf: ["{sfMark} Inlet|Inlet {sfCode}|{sfOwner:poss} Sound", "Tidal Power Sound|The Deepwater Berths;The Outfall|Scrapped Hull Inlet;Free Mooring Inlet|The Ferry's Late Inlet;The Pressure Ridge Inlet|The Inlet With Its Own Weather"],
    },
  },
  coastsIslands: {
    cove: {
      so: ["The {soAdj} Cove|{soMark} Cove|{soOwner:poss} Cove", "The Empress's Star-Pearl Cove|The Cove of the First Splashdown;The Cove of Scuttled Shuttles|The Cutthroat Crew's Cove;The Cove of Dubious Cargo|The Galley Cook's Day Off;The Cove Where Holograms Bathe|The Cove Beneath Two Tides"],
      sf: ["{sfMark} Cove|Cove {sfCode}|{sfOwner:poss} Cove", "Lander Beach Cove|Pipeline Cove;Condensate Cove|The Cordoned Cove;Flip-Flop Cove|The Staff Beach;The Cove of Glass Pebbles|The Thermal Vent Cove"],
    },
    headland: {
      so: ["The {soAdj} Head|{soMark} Point|Cape of the {soFolk}", "The Cape of the Planetary Guns|The Star-Beacon Head;The Cape of the Last Transmission|Traitor Duke's Point;The Cape of Failed Jetpacks|Waving Automaton Point;The Cape That Points at the Gate|The Head With Stone Eyes"],
      sf: ["{sfMark} Point|Cape {sfCode}|{sfOwner:poss} Head|The {sfAdj} Head", "Launch Rail Point|Lighthouse Six;Broken Seawall Point|Cape Last Contact;Windy Sandwich Point|Phone Home Point;The Radar Ghost Point|Cape Unverified"],
    },
    island: {
      so: ["The {soAdj} Isle|{soOwner:poss} Isle|Isle of the {soFolk}", "The Isle of the Star Academy|The Flying Citadel's Shadow;The Isle of the Banished Clone|The Island of Broken Mechs;The Island of Retired Smugglers|Free Drinks Island;The Isle That Is a Landed Moon|The Isle of Repeating Days"],
      sf: ["{sfMark} Island|Platform {sfCode}|{sfOwner:poss} Island|The {sfAdj} Island", "Seacrete Island|The Artificial Archipelago;The Quarantine Island|Evacuation Point Island;Crab Lab Island|The Island With One Vending Machine;The Island That Moves for Storms|Unlisted Island"],
    },
  },
  routeNames: {
    road: {
      so: ["The {soAdj} Road|{soMark} Road|Road of the {soFolk}", "The Triumphal Way of the Star Legions|The Emperor's Lift Road;The Road of the Deported|The Mined Highway;The Hovertruck Shortcut|Lost Hubcap Way;The Road That Crosses to the Moon|The Road Laid Before Us"],
      sf: ["{sfMark} Road|Road {sfCode}|{sfOwner:poss} Road|The {sfAdj} Road", "The First Tarmac|Dome to Dome Road;The Airless Road|The Convoy-Only Road;The Bumpy Bit|Two Snacks Long Road;The Self-Healing Road|The Road Rovers Avoid"],
    },
    trade: {
      so: ["The {soAdj} Trade Way|{soMark} Trade Route|{soOwner:poss} Run", "The Star-Silk Way|The Crown Convoys' Way;The Slavers' Old Run|The Blockade Run;The Dodgy Parts Run|The Bargain Smugglers' Loop;The Route the Automatons Keep|The Trade Way of Bottled Dreams"],
      sf: ["{sfMark} Haul|Freight Route {sfCode}|{sfOwner:poss} Run|The {sfAdj} Haul", "The Trunk Haul|Helium Highway;The Scab Run|The Rationed Haul;The Frozen Peas Run|The Post and Biscuits Run;The Driverless Mile|The Empty Container Route"],
    },
    pilgrim: {
      so: ["The {soAdj} Pilgrimage|{soMark} Pilgrims' Way|Path of the {soFolk}", "The Ascent to the Star Shrine|The Hundred-World Pilgrimage;The Penance of the Star-Killers|The Path of the Lost Homeworld;The Pilgrimage With Duty-Free|The Limping Automaton's Path;The Path of the Ninefold Song|The Walk Between Airlocks of Light"],
      sf: ["{sfMark} Memorial Walk|{sfOwner:poss} Walk|Heritage Trail {sfCode}", "The Founders' Walk|The Walk to the First Lander;The Walk of the Missing Shift|The Blackout Vigil Walk;The Sponsored Walk|The Blister Loop;The Walk to the Silent Dish|The Suited Pilgrimage"],
    },
    space: {
      so: ["The {soAdj} Lane|{soMark} Passage|{soOwner:poss} Run|Lane of the {soFolk}", "The Grand Processional of Suns|The Throne-World Approach;The Gauntlet of Wrecks|The Lane of Vanished Convoys;The Smugglers' Coffee Run|The Scenic Hyperspace Detour;The Lane That Arrives Before It Leaves|The Singing Passage"],
      sf: ["{sfMark} Transfer|Lane {sfCode}|{sfOwner:poss} Orbit|The {sfAdj} Corridor", "The Inner Trunk Line|The Hundred-Day Transfer;The Debris Corridor|The No-Rescue Lane;The Milk Run Corridor|The Are-We-There-Yet Transfer;The Slow-Boat Trajectory|The Unscheduled Orbit"],
    },
  },
};

/** Stars and space (its features take the style's route ahead of their source). */
export const SPACE = {
  world: {
    so: ["The {soAdj} World|{soMark} World|{soOwner:poss} World|World of the {soFolk}", "The Jewel of the Star Throne|The World of Golden Citadels;The World That Was Burned|The Prison World of Kings;The Moon With the Good Noodles|Honeymoon World;The World That Speaks|The Ringed World of Bells"],
    sf: ["{sfMark} World|Survey World {sfCode}|{sfOwner:poss} Moon|The {sfAdj} Moon", "Homestead World|Second Home;Write-Off World|The Moon With No Rescue;The Moon That Smells of Eggs|Fixer-Upper;The Candidate World|The Tidally Locked World"],
  },
  orbit: {
    so: ["The {soAdj} Belt|The {soMark} Orbit|Belt of the {soFolk}", "The Diadem Belt|The Parade Orbit of the Grand Fleet;The Belt of Dead Dreadnoughts|The Gallows Orbit;The Bumper-Ship Belt|The Belt of Mislaid Cargo;The Belt That Spells a Warning|The Counter-Turning Ring"],
    sf: ["{sfMark} Belt|Orbit {sfCode}|{sfOwner:poss} Belt|The {sfAdj} Orbit", "The Shipyard Orbit|The Ore Reserve Belt;The Graveyard Orbit|The Collision Belt;The Lost Spanner Orbit|The Parking Orbit;The Resonance Gap|The Unlit Belt"],
  },
  star: {
    so: ["The {soAdj} Star|{soMark} Star|{soOwner:poss} Star|Star of the {soFolk}", "The Crown Sun|The Lamp of Emperors;The Traitor Sun|The Star They Put Out;The Pilot's Night Light|The Bargain Sun;The Star With a Voice|The Ninefold Sun"],
    sf: ["{sfMark} Star|Catalogue Star {sfCode}|{sfOwner:poss} Star", "The Standard Candle|Destination One;The Flare Hazard|The Dying Dwarf;The Desk Lamp|Nothing-to-See-Here Star;The Dimming Star|The Star That Skips a Beat"],
  },
  nebula: {
    so: ["The {soAdj} Nebula|The {soMark} Nebula|{soOwner:poss} Veil", "The Imperial Purple Nebula|The Banner of the First Fleet;The Shroud of Lost Legions|The Bleeding Nebula;The Candyfloss Nebula|The Sneezing Pilot Nebula;The Nebula That Listens|The Cradle of Ghost Lights"],
    sf: ["{sfMark} Cloud|Nebula {sfCode}|{sfOwner:poss} Cloud|The {sfAdj} Cloud", "The Big Nursery|The Wide-Field Cloud;The Sensor Blackout Cloud|The Dust-Choked Cloud;The Smudge on the Lens|The Knitted Cloud;The Radio-Quiet Cloud|The Cloud With Sharp Edges"],
  },
  expanse: {
    so: ["The {soAdj} Reach|The {soMark} Expanse|Reach of the {soFolk}", "The Sovereign Reach|The Expanse of the Hundred Thrones;The Graveyard Rift|The Reach of the Silent Worlds;The Cheap Rent Reach|The Great Big Nothing;The Rift That Heals Itself|The Whispering Drift"],
    sf: ["{sfMark} Gap|Void {sfCode}|{sfOwner:poss} Reach|The {sfAdj} Reach", "The Long Crossing|The Survey Frontier;The No-Refuel Gap|The Reach of Dead Beacons;The Boring Bit|The Two-Book Crossing;The Thin Patch|The Gap in the Sky Survey"],
  },
};

/** Sacred places has no kinds of its own: sixteen whole names and four or more shapes. Lower-case leaders, as the module's own. */
export const SACRED = {
  so: ["the {soAdj} Shrine|the Sanctum of the {soFolk}|the {soMark} Temple|the {soAdj} {sacredLand} of the {soFolk}", "the Temple of Countless Suns|the Cathedral-Ship of the First Emperor|the Star Altar of the Elder Houses|the High Sanctum of the Gate;the Shrine of the Murdered World|the Altar of Dead Suns|the Tomb-Temple of the Lost Legion|the Chapel of the Last Escape Pod;the Chapel of Safe Landings|the Shrine of Mislaid Luggage|the Temple of the Lucky Comet|the Hermit Automaton's Chapel;the Temple That Sings in Vacuum|the Shrine of the Ninefold Song|the Altar the Builders Left|the Sanctum of Minds Unbodied"],
  sf: ["the {sfAdj} Chapel|the {sfMark} Shrine|the Chapel of the {sfFolk}|{sfOwner:poss} Chapel", "the Chapel of the First Landing|the Founders' Chapel|the Dome of All Faiths|the Hub Cathedral;the Chapel of the Missing Shift|the Shrine of the Breached Dome|the Memorial Airlock|the Oxygen Candle Shrine;the Chapel Behind the Canteen|the Bring-Your-Own-Hymnbook Chapel|the Shrine of Working Kettles|the Spare Room Chapel;the Zero-G Meditation Sphere|the Chapel Facing Old Earth|the Shrine of the Silent Radio|the Chapel of Slow Light"],
};

const FILES = {
  "wilds.json": ["mountainNames", "forestNames", "desertNames", "moorNames", "wetlandNames", "grasslandNames"],
  "places.json": ["farmland", "hillsValleys", "riversInland"],
  "waters.json": ["seasLakes", "coastsIslands"],
};

export const shapes = (module, kind, style, [patterns, names], extra = {}) => [
  ...patterns.split("|").map((p) => ({ p, w: 6, f: "myth", ...(/ of the \{|^[A-Z]\w+ of /.test(p) ? { of: true } : {}), ...extra, sty: [STYLE[style]] })),
  ...frames(module, kind, style).map((e) => ({ ...e, ...extra, sty: [STYLE[style]] })),
  ...whole(names).map((e) => ({ p: e.p, w: 1, f: "fixed", t: e.t, ...extra, sty: [STYLE[style]] })),
];
export const both = (module, kind, spec, extra) => Object.keys(STYLE).flatMap((style) => shapes(module, kind, style, spec[style], extra));

if (process.argv[1]?.endsWith("content-land.mjs")) {
  edit("settlement-vocab.json", (j) => Object.entries(poolEntries()).forEach(([name, entries]) => j.pool(name, entries)));
  for (const [file, modules] of Object.entries(FILES)) edit(file, (j) => modules.forEach((m) => Object.entries(LAND[m]).forEach(([kind, spec]) => j.append(`shapes/${m}/${kind}`, both(m, kind, spec)))));
  edit("places.json", (j) => Object.entries(SPACE).forEach(([kind, spec]) => j.append(`shapes/starsSpace/${kind}`, both("starsSpace", kind, spec))));
  edit("route-names.json", (j) => Object.entries(LAND.routeNames).forEach(([kind, spec]) => j.append(`shapes/${kind}`, both("routeNames", kind, spec))));
  edit("deity-names.json", (j) => {
    const base = { kind: "place", form: "L2" };
    j.append("shapes", Object.keys(STYLE).flatMap((style) => [
      ...SACRED[style][0].split("|").map((p) => ({ p, w: 14, ...base, sty: [STYLE[style]] })),
      ...frames("sacred", "place", style).map(({ p }) => ({ p, w: 18, ...base, sty: [STYLE[style]] })),
      ...whole(SACRED[style][1]).map((e) => ({ p: e.p, w: 2, ...base, f: "fixed", t: e.t, sty: [STYLE[style]] })),
    ]));
  });
}
