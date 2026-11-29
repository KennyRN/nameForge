// Brief 7a-1, the owner's decisions of 29 November 2026 on the words tagged fantastic by mistake. Every unsure entry of the first sorting is one of three things:
//   ORDINARY  an ordinary real-world kind of thing: it loses the tag and becomes realistic, with the eras given here;
//   REAL      a real famous name: it is removed (after the eras are assigned, so no other word's eras move) and added to the real-names list;
//   anything else: folklore or myth from the culture's own lore, or invention. It stays fantastic.
// scripts/north5b/modules.mjs and scripts/make-north5a.mjs read this table; scripts/style7a/apply-hand-data.mjs does the same for the hand-written tables.

const ERAS = ["AN", "MD", "EM", "ST", "MO", "NF", "IS"];
export const span = (text) => { const [a, b = a] = text.split("-"); return ERAS.slice(ERAS.indexOf(a), ERAS.indexOf(b) + 1); };

const GROUPS = {
  // Landforms, waters and plain countryside words: any time.
  "AN-IS": "Bar Strait|Cork Vale|Fair Field|Fig Field|Forest|Heron Marsh|Hippo Bay|Hippo Point|Hog's Back|Etruscan|Etruscan Plain|Gallic Plain|Latin Plain|Maelstrom Channel|Maelstrom Strait|Mist Moor|Mistletoe Grove|Mound|Wind Valley|Whirlpool Channel|Summit Cairn|Comet|Atlantic|Moorish Field|Moorish Plain|Moorish Vale|Heroes' Plain|Mountain Square|Spring Quarter|Spring Shrine|Spring Mound|Horse Stone|Navigator's Stone|Totem Post",
  "AN-MD": "Hanging Tree Fort|Palisade|Hearth Hall|Cave Temple|Mountain Temple|Cave Square",
  "AN-EM": "Assembly House",
  "MD-EM": "Dungeon|Oubliette|Magistracy|Moorish Emirate|Robber Knight's|Palace of the Caliph|Mead Tavern|Wassail House|Lantern Tower|Bone Tower|Iron Tower",
  "MD-ST": "Palace of the Shah|Moorish Tower|Wreckers'|Wreckers' Reef|Drummers'|Corsair's Road",
  "MD-MO": "Magistrate's Office|Moorish Alley|Smugglers' Road|Smugglers' Track|Snow Pass Halt|Grove Rest|Ford House|Spring Tavern|Tomb Quarter",
  "MD-IS": "Market Hall|Saint's Shrine|Moorish Chapel|Moorish Fountain|Moorish Tavern|Tiled Fountain|Council House|Windmill Plain",
  "EM-ST": "Governor's Mansion|Overseas Province",
  "EM-MO": "Governor's Office|Collector's Residence",
  "ST-MO": "Coffee Exchange|Mine Offices|Lonesome Road Halt",
  "ST-IS": "Mayor's Parlour|Museum of Antiquities",
  "MO": "Cocoa Board House",
};

export const ORDINARY = new Map(Object.entries(GROUPS).flatMap(([eras, words]) => words.split("|").map((w) => [w, span(eras)])));
export const REAL = new Set(["Etruscan League"]);

/** Applies the table to vocabulary entries whose eras are already assigned: an ordinary word loses `h` and takes its eras; a real name goes. */
export const retag = (entries) =>
  entries
    .map((e) => {
      const eras = e.h === true ? ORDINARY.get(e.w) : undefined;
      if (!eras) return e;
      const { h: _h, ...rest } = e;
      return eras.length === ERAS.length ? (delete rest.e, rest) : { ...rest, e: eras };
    })
    .filter((e) => !REAL.has(e.w));

/**
 * The owner's decision on animals: a real animal is ordinary, not folklore. Only mythic beings and animals named as spirits or gods stay fantastic (Blue Wolf the Mongol ancestor, Fox
 * Spirit, Lightning Bird, Wind Horse, Great Serpent). For streets and districts, inns and taverns, buildings and landmarks and monuments and statues (scripts/north5b/modules.mjs).
 */
const ANIMAL_GROUPS = {
  // Streets, quarters, squares and monuments: any time.
  "AN-IS": "Bat Quarter|Boar Post|Boar Track|Condor Pillar|Condor Way|Eagle Pillar|Eagle Quarter|Fox Lane|Fox Square|Hyena Lane|Hyena Statue|Jackal Statue|Jaguar Square|Jaguar Statue|Jaguar Way|Puma Quarter|Puma Statue|Quetzal Pillar|Scarab Pillar|Scarab Square|Serpent Stone|Spider Pole|Tiger Lane|Tiger Quarter|Tiger Statue|Turtle Statue|Wolf Lane|Wolf Quarter|Wolf Square|Wolf Statue",
  // Inns, taverns and stopping places.
  "MD-IS": "Condor's Rest|Fox Inn|Fox Tavern|Fox's Inn|Hyena's Halt|Jaguar's Rest|Monkey Tavern|Quetzal's Rest|Scarab Tavern|Shark Tavern|Spider's Tavern|Tiger's Inn|Turtle Rest|Wolf's Wine House",
  // Towers and the warriors' halls.
  "AN-EM": "Condor Warriors' Hall|Eagle Warriors' Hall|Jackal Tower|Jaguar Warriors' Hall|Lion Tower|Serpent Tower|Shark Warriors' Hall|Tiger Tower|Wolf Tower",
};
export const ANIMALS = new Map(Object.entries(ANIMAL_GROUPS).flatMap(([eras, words]) => words.split("|").map((w) => [w, span(eras)])));
