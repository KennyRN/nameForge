// Brief 8 §44.5 (5D), the owner's word of 22 December 2026 ("research regional and cultural high fantasy", "a mixture of both"):
// each culture's own folklore for the four town modules. Four beings per culture, each in three of the twelve town lists, so every
// list gains one word of the culture's own lore beside the one it had. Plain English senses, or words found in Collins (Lindworm,
// Valkyrie, Marid, Tokoloshe; recorded in docs/loanwords.md). No god, no saint and nothing from another people's faith. Polynesian
// and Andean stay closed. The sources are listed in docs/style-7a.md under "Town folklore by culture".

/** Each culture's four beings. A trailing "'s" is written where the being is one person ("Sibyl's"). */
export const TOWN_LORE = {
  "norman-british": ["Green Man", "Hobgoblin", "Wyvern", "Will-o'-the-Wisp"],
  "anglo-saxon": ["Water Monster", "Barrow Dragon", "Fen Fiend", "Wild Man"],
  welsh: ["Lake Maiden", "Fair Folk", "Corpse Candle", "Red Dragon"],
  scottish: ["Blue Men", "Fairy Hound", "Water Horse", "Sea Devil"],
  irish: ["Headless Rider", "Fairy Host", "Cellar Sprite", "Sea Maiden"],
  cornish: ["Mermaid", "Sea Sprite", "Little People", "Mine Sprite"],
  celtic: ["Selkie", "Fairy Hound", "Lake Maiden", "Fair Folk"],
  norse: ["Frost Giant", "Sea Serpent", "Valkyrie", "Light Elf"],
  scandinavian: ["Huldre", "Nixie", "Forest Maiden", "Sea Troll"],
  german: ["Nixie", "Mountain Spirit", "Wood Wife", "Lindworm"],
  dutch: ["Gnome", "Ship Kobold", "Water Man", "Marsh Light"],
  french: ["Gargoyle", "Hearth Sprite", "Snake Fairy", "Marsh Dragon"],
  italian: ["Ogre", "Basilisk", "Little Monk", "House Sprite"],
  roman: ["Basilisk", "Sibyl's", "Harpy", "Night Owl Spirit"],
  spanish: ["Winged Serpent", "House Goblin", "Cloud Man", "One-Eyed Giantess"],
  portuguese: ["Sea Giant", "Enchanted Moor", "Headless Mule", "Treasure Serpent"],
  iberian: ["Winged Serpent", "Enchanted Moor", "Sea Giant", "Cloud Man"],
  slavic: ["Rusalka", "House Spirit", "Firebird", "Forest Lord"],
  greek: ["Centaur", "Cyclops", "Siren", "Gorgon"],
  byzantine: ["Midwinter Goblin", "Nereid", "Guardian Spirit", "Basilisk"],
  "greek-byzantine": ["Centaur", "Siren", "Nereid", "Midwinter Goblin"],
  turkic: ["One-Eyed Giant", "Snake Queen", "Dragon", "Djinn"],
  mongol: ["Wild Man", "Death Worm", "Eagle Spirit", "Lake Serpent"],
  steppe: ["One-Eyed Giant", "Snake Queen", "Death Worm", "Eagle Spirit"],
  arabic: ["Marid", "Half-Man", "Sea Serpent", "Lamp Spirit"],
  persian: ["Manticore", "Dragon", "Bird of Fortune", "Lion-Eagle"],
  "arabic-persian": ["Marid", "Manticore", "Bird of Fortune", "Lamp Spirit"],
  egyptian: ["Soul Bird", "Cobra Guardian", "Sun Heron", "Scarab Spirit"],
  ethiopian: ["Serpent King", "Mountain Spirit", "Lion Spirit", "Highland Giant"],
  bantu: ["Tokoloshe", "Storm Serpent", "River Beast", "Tree Spirit"],
  "west-african": ["Forest Ghoul", "Tortoise Trickster", "Bush Spirit", "Hyena Man"],
  indian: ["Corpse Spirit", "Sea Beast", "Celestial Dancer", "Bird-Woman"],
  chinese: ["Kylin", "Fox Spirit", "Stone Lion", "Vermilion Bird"],
  japanese: ["Raccoon Dog", "Snow Woman", "Earth Spider", "Thunder Beast"],
  korean: ["Justice Lion", "Iron-Eating Beast", "Serpent Dragon", "Sun Crow"],
  aztec: ["Shape-Shifter", "Jaguar Spirit", "Fire Serpent", "Owl Spirit"],
  maya: ["Forest Woman", "Jaguar Spirit", "Owl Messenger", "Wind Spirit"],
  american: ["Bigfoot", "Swamp Beast", "Lake Monster", "Tall Tale Giant"],
};

/** The twelve town lists and the plain word each takes. */
const LISTS = [
  ["nbStreetStreet", "Lane"], ["nbStreetSquare", "Green"], ["nbStreetDistrict", "Quarter"],
  ["nbInnInn", "Inn"], ["nbInnTavern", "Tavern"], ["nbInnWayhouse", "Rest"],
  ["nbBuildDefence", "Tower"], ["nbBuildFaith", "Shrine"], ["nbBuildCivic", "Hall"],
  ["nbMonStone", "Stone"], ["nbMonCross", "Pillar"], ["nbMonMemorial", "Statue"],
];

/** Being i goes to lists i, i + 4 and i + 8, so each being reaches a street, an inn or building, and a monument or building. */
export const FOLKLORE_5D = Object.fromEntries(LISTS.map(([pool, word], li) => [pool, Object.fromEntries(Object.entries(TOWN_LORE).map(([culture, beings]) => [culture, [`${beings[li % 4]} ${word}!`]]))]));
