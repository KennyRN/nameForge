// Brief 8 §27 (milestone 5C, batch 1): the words that evoke a neighbouring setting, and the kinds' nouns the new shapes are made with. Plain English throughout: no loanwords, no real or
// fictional names, so nothing needs a dictionary look-up (docs/loanwords.md records that).

/** The pool of evoking words for each neighbouring setting. Forest has none: its shapes take the `{tree}` slot. */
export const EVOKERS = {
  river: { pool: "evRiver", words: ["Water", "Stream", "Brook", "Ford", "Spring", "Weir", "Rill", "Falls", "Pool", "Eddy"] },
  hill: { pool: "evHill", words: ["Hill", "Down", "Knoll", "Rise", "Brow", "Barrow", "Slope", "Hillock"] },
  moor: { pool: "evMoor", words: ["Heather", "Peat", "Gorse", "Bracken", "Moss", "Bilberry", "Curlew", "Grouse"] },
  wetland: { pool: "evWetland", words: ["Reed", "Rush", "Sedge", "Mire", "Fen", "Marsh", "Mud", "Heron"] },
  grassland: { pool: "evGrassland", words: ["Meadow", "Pasture", "Clover", "Lea", "Field", "Green", "Common", "Daisy", "Hay"] },
  desert: { pool: "evDesert", words: ["Sand", "Dust", "Salt", "Dune", "Stone", "Sun", "Scorch", "Bone"] },
  mountain: { pool: "evMountain", words: ["Crag", "Cliff", "Scree", "Snow", "Summit", "Spur", "Granite", "Slate"] },
  coast: { pool: "evCoast", words: ["Sea", "Shore", "Strand", "Bay", "Cove", "Salt", "Gull", "Tide", "Surf", "Harbour"] },
  farmland: { pool: "evFarmland", words: ["Field", "Plough", "Barn", "Farm", "Orchard", "Mill", "Hay", "Furrow", "Hedge"] },
};
/** The slot each neighbour's shapes use: a pool of evoking words, or the tree slot for forest. */
export const slotOf = (neighbour) => (neighbour === "forest" ? "{tree}" : `{${EVOKERS[neighbour].pool}}`);

/** Each main kind of the six wild lands, with the nouns its new shapes end in (words the module's present shapes already use). `the` marks a noun that reads with an article ("The Heather Mountains"). */
export const NOUNS = {
  mountainNames: { peak: ["Peak", "Pike", "Fell", "Horn"], range: [{ n: "Mountains", the: true }, { n: "Heights", the: true }], ridge: ["Ridge", "Edge", "Crag", "Scar"] },
  forestNames: { forest: ["Wood", "Forest"], grove: ["Grove", "Copse", "Spinney"], clearing: ["Glade", "Clearing", "Dell"] },
  desertNames: { desert: ["Desert", "Waste", "Sands"], oasis: ["Well", "Spring", "Oasis"], canyon: ["Canyon", "Gorge", "Cleft"] },
  moorNames: { moor: ["Moor", "Heath", "Common"], hill: ["Hill", "Tor", "Rigg"], stone: ["Stone", "Cairn", "Barrow"] },
  wetlandNames: { marsh: ["Marsh", "Fen"], bog: ["Bog", "Moss", "Mire"], swamp: ["Swamp", "Backwater"] },
  grasslandNames: { plain: ["Plain", "Flats"], down: ["Down", "Wold", "Hill"], meadow: ["Meadow", "Lea", "Pasture"] },
};
