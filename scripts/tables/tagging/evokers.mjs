// Brief 8 §27 and §28 (milestone 5C): the words that evoke a neighbouring setting, and the modules the tagging pass covers. Plain English throughout: no loanwords, no real or fictional names,
// so nothing needs a dictionary look-up (docs/loanwords.md records that).

/** The pool of evoking words for each neighbouring setting, and the pool of compounds English makes with them ("Beckhead"). */
export const EVOKERS = {
  river: { pool: "evRiver", words: ["Water", "Stream", "Brook", "Ford", "Spring", "Weir", "Rill", "Falls", "Pool", "Eddy"], compounds: ["Waterhead", "Streamside", "Brookside", "Fordhead", "Springhead", "Weirhead", "Waterfoot", "Falls End"] },
  hill: { pool: "evHill", words: ["Hill", "Down", "Knoll", "Rise", "Brow", "Barrow", "Slope", "Hillock"], compounds: ["Hillhead", "Hillside", "Downside", "Knollhead", "Browhead", "Barrowside", "Hillfoot", "Slopeside"] },
  moor: { pool: "evMoor", words: ["Heather", "Peat", "Gorse", "Bracken", "Moss", "Bilberry", "Curlew", "Grouse"], compounds: ["Moorside", "Moorhead", "Heatherside", "Peathead", "Gorseside", "Brackenside", "Moorfoot", "Mossside"] },
  wetland: { pool: "evWetland", words: ["Reed", "Rush", "Sedge", "Mire", "Fen", "Marsh", "Mud", "Heron"], compounds: ["Reedside", "Fenside", "Marshside", "Fenhead", "Mireside", "Rushside", "Marshend", "Fenfoot"] },
  grassland: { pool: "evGrassland", words: ["Meadow", "Pasture", "Clover", "Lea", "Field", "Green", "Common", "Daisy", "Hay"], compounds: ["Meadowside", "Fieldhead", "Greenside", "Pastureside", "Commonside", "Meadowhead", "Fieldend", "Greenhead"] },
  desert: { pool: "evDesert", words: ["Sand", "Dust", "Glare", "Dune", "Stone", "Sun", "Scorch", "Bone"], compounds: ["Duneside", "Sandhead", "Dunehead", "Stonehead", "Dustside", "Sandfoot", "Sandside", "Stoneside"] },
  mountain: { pool: "evMountain", words: ["Crag", "Cliff", "Scree", "Snow", "Summit", "Spur", "Granite", "Slate"], compounds: ["Cragside", "Cliffside", "Screehead", "Snowfoot", "Spurhead", "Cragfoot", "Slatehead", "Graniteside"] },
  coast: { pool: "evCoast", words: ["Sea", "Shore", "Strand", "Bay", "Cove", "Spray", "Gull", "Tide", "Surf", "Harbour"], compounds: ["Seaside", "Shoreside", "Bayhead", "Covehead", "Covefoot", "Seahead", "Shorehead", "Bayside"] },
  farmland: { pool: "evFarmland", words: ["Field", "Plough", "Barn", "Farm", "Orchard", "Mill", "Hay", "Furrow", "Hedge"], compounds: ["Fieldside", "Farmside", "Barnend", "Millside", "Orchardside", "Hedgeside", "Fieldhead", "Millhead"] },
  urban: { pool: "evTown", words: ["Town", "Bridge", "Quay", "Wharf", "Mill", "Market", "Street", "Hall", "Cross", "Gate"], compounds: ["Townend", "Bridgehead", "Quayside", "Wharfside", "Millside", "Marketside", "Streetend", "Gatehouse"] },
  forest: { pool: "evForest", words: ["Oak", "Ash", "Elm", "Birch", "Alder", "Hazel", "Yew", "Beech", "Pine", "Rowan", "Willow", "Holly"], compounds: ["Woodside", "Woodend", "Woodhead", "Woodfoot", "Wildwood", "Greenwood", "Forestside", "Copseside"] },
};
/** The pool of compounds of a neighbour. */
export const compoundPool = (neighbour) => `${EVOKERS[neighbour].pool}Compound`;
/** The slot each neighbour's single-word shapes use: its pool of evoking words (forest's are trees; the biome's tree slot is empty in a grassland or a desert). */
export const slotOf = (neighbour) => `{${EVOKERS[neighbour].pool}}`;
/** The slot of a neighbour in "of the ‹…›" shapes: the plural of the trees for forest ("Glade of the Oaks"), the singular pool word otherwise. */
export const slotAfterThe = (neighbour) => (neighbour === "forest" ? `{${EVOKERS.forest.pool}:pl}` : slotOf(neighbour));

/** The modules the tagging pass covers, with their setting and the config file their kinds are in. */
export const MODULES = {
  mountainNames: { setting: "mountain", file: "wilds", batch: 1 }, forestNames: { setting: "forest", file: "wilds", batch: 1 }, desertNames: { setting: "desert", file: "wilds", batch: 1 },
  moorNames: { setting: "moor", file: "wilds", batch: 1 }, wetlandNames: { setting: "wetland", file: "wilds", batch: 1 }, grasslandNames: { setting: "grassland", file: "wilds", batch: 1 },
  lands: { setting: "lands", file: "places", batch: 2 }, riversInland: { setting: "river", file: "places", batch: 2 }, hillsValleys: { setting: "hill", file: "places", batch: 2 }, farmland: { setting: "farmland", file: "places", batch: 2 },
};
/** The culture the lean is also measured for, as the second-tier culture of every module (§28.2). Celtic is a mix: its signature shapes hold 0.4 of the draws, where a nation's (Welsh and the rest) hold 0.9 to 0.98, which no shape of ours can lean against. */
export const SECOND_CULTURE = "celtic";
/** Kinds that get no new shapes: a settlement's shapes are the settlement engines', and a water kind is not "by" the water it is. */
export const SKIP_KINDS = new Set(["settlement"]);
export const WATER_KINDS = new Set(["stream", "river", "falls", "spring", "pool", "tarn", "lake", "water", "channel", "riverland", "cut", "creek"]);
/** The neighbours a water kind takes no new shapes for ("Water Beck"). */
export const WATER_SKIP_NEIGHBOURS = new Set(["river"]);
