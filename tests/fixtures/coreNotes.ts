// The names folder the core snapshot runs over: packs of every kind, word lists, biome packs (one replacing a built-in), a template with a pack made from it, recipes and, in the second folder, safeguard and vocabulary lists.
import { createMixNamesFileContent, createNamesFileContent } from "../../src/nameParser";
import { examplePacks } from "../../src/templates";

const examples = Object.fromEntries(examplePacks().map((p) => [p.path.split("/").pop()!, p.content]));
const towns = ["Ashford", "Barnwick", "Coldham", "Dunstead", "Elmbridge", "Farley", "Gorton", "Hexworth", "Ingleby", "Kirkham", "Langton", "Marlow", "Norbury", "Oakley", "Penwick", "Ravensby", "Selborne", "Thornton", "Upwell", "Wexcombe", "Yarrowby", "Ashby", "Brackley", "Corsham"];

export const PLAIN_NOTES: Record<string, string> = {
  ...examples,
  "Market Towns": createNamesFileContent("Market Towns", towns, "placePack", { placeGenerator: "list" }),
  "Town Template": createNamesFileContent("Town Template", towns, "placePack").replace("type: namePack\n", "type: namePack\ntemplate: true\n"),
  "Towns From Template": createNamesFileContent("Towns From Template", ["Zennor", "Pencarrow"], "placePack", { templateOf: "Town Template" }),
  "Mixed People": createMixNamesFileContent("Mixed People", [{ packName: "Anglo-Saxon", weight: 2 }, { packName: "Victorian, England (breakdown)", weight: 1 }]),
  "Holy People": "---\ntype: word-list\npackName: Holy People\nsetting: \n---\n\n## Saint or holy person\n- Aldwin, Berta, Cuthwin, Osyth (female)\n\n## Personal name\n- Alric, Brand, Edda (female), Godric\n// Anglo-Saxon (2)\n",
  // Named like a built-in biome, so it replaces it.
  "Temperate": "---\ntype: biome\npackName: Temperate\nsetting:\nbased-on: temperate\nphrase: my own green country\n---\n\n## Wild animals\n- pine marten, polecat, red kite (3)\n\n## Trees\n- wych elm, field maple\n",
  "Salt Marshes": "---\ntype: biome\npackName: Salt Marshes\nsetting:\nbased-on: temperate\nphrase: the salt marshes\n---\n\nLow, tidal country.\n\n## Terrain weights\n- plains (15), coast (30), rivers (10), wetland (35)\n- salt pans (10)\n\n## Wetland: land\n- Saltings, Mudflats, Grazing Marsh, Samphire Flats\n\n## Wetland: short water\n- creek, rill, fleet\n\n## Salt pans: land\n- Salt Pans, White Flats\n\n## Salt pans: short land\n- pan, flat\n\n## Birds\n// Holy People\n",
  "My Danelaw": "---\ntype: recipe\nsetting: \"\"\nshape:\n  part: organic\n  region: east-midlands\nslots:\n  personal-name:\n    sources:\n      - pack: \"[[Anglo-Saxon]]\"\n        weight: 70\n      - list: \"[[Holy People]]\"\n        weight: 30\n  saint-or-holy-person: built-in\nregister: traditional\nrender:\n  joining: balanced\n  etymology: true\n---\n\nThe East Midlands.\n",
  "My Colony": "---\ntype: recipe\nsetting: \"\"\nshape:\n  part: new-land\n  biome: \"[[Salt Marshes]]\"\nslots:\n  native-people-or-tribe:\n    tribal: general\n  explorer-or-founder:\n    sources:\n      - pack: \"[[Orc]]\"\n        weight: 1\nregister: modern\ntakeover: \"[[Anglo-Saxon]]\"\nnative: \"[[Old Cornish Place Names]]\"\n---\n\nA colony.\n",
};

const guard = (type: string, block: string[], flag: string[], more = "") => `---\ntype: ${type}\nflag-list-blocks: true\n---\n\n## Block\n\n${block.map((n) => `- ${n}`).join("\n")}\n\n## Flag\n\n${flag.map((n) => `- ${n}`).join("\n")}\n\n## Allow\n\n- Red Company\n${more}`;

/** The same folder with every kind of safeguard list, a vocabulary pack, and a second vocabulary pack with mistakes in it. */
export const GUARDED_NOTES: Record<string, string> = {
  ...PLAIN_NOTES,
  "Tribal safeguards": guard("tribal-safeguards", ["Rain Kin", "River Kin", "Hill Folk"], ["Sea Folk"]),
  "Group safeguards": guard("group-safeguards", ["The Long View", "The Ferrets", "House Thatcher", "The Copper Road Company", "The Velvet Kindred", "25th Guard", "Simon's Expedition"], ["The Seven Bloods"]),
  "Byname safeguards": guard("byname-safeguards", ["The Strong", "Fairfax", "Miller", "Marshal"], ["Oakhand"]),
  "Vessel safeguards": guard("vessel-safeguards", ["Endeavour", "Triumph", "Long Steadfast", "Golden Venture", "Grey Halt"], ["Ram"]),
  "Realm safeguards": guard("realm-safeguards", ["Kingdom of the Sky Tribes", "Union of the Grey Clans"], ["March of Knoll Moot"]),
  "Settlement safeguards": guard("settlement-safeguards", ["Island Passage", "Guildhall Gate", "The Silver Kingfisher Inn", "The Green Lantern", "The Old Man", "Lake of Showers", "Ravencombe", "The Silent Sword", "Noble Electrum Hoard Piece"], ["Shipwreck Coast"], "\n## Honourees\n\n- Simon\n- Aveline\n"),
  Vocabulary:
    "---\ntype: vocabulary\n---\n\n" +
    ["travellers", "routeFeature", "streetWord", "alleyWord", "innCreature", "innPerson", "buildingWord:defence", "buildingWord:faith", "monumentWord:statue", "monumentVirtue", "warObject", "eraNoun", "coinWord", "coinEmblem", "seaCreature", "coastGoods", "skyObject", "festNoun", "thingObject", "deityFixed:deity"]
      .map((pool, i) => `## ${pool}\n\n- Quince${i} ×20\n- Medlar${i} (grim)\n`)
      .join("\n") +
    "\n## compMarket · japanese\n\n- Quincefair\n\n## compMarket · atlantean\n\n- Nowhere\n\n## notAPool\n\n- Nothing\n",
};
