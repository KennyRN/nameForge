// Batch 7c: the shared words of steampunk (`st…`). Each string is "plain words;grand;grim;light;strange", words split by "|". No culture owns any of them. Settlement-vocab holds
// them for the place, urban, event and thing modules; content-people.mjs copies them into the group, byname and realm lists.
export { whole } from "../style7b/pools.mjs";
import { TONES } from "../style7b/pools.mjs";
export const STYLE = "steampunk";

export const POOLS = {
  // A describing word.
  stAdj: "Steam-Driven|Gaslit|Riveted|Geared|Copper-Bound|Iron-Ribbed|Coal-Fired|Brass-Plated;Imperial|Gilded|Magnificent|Monumental|Patented|Brass-Crowned;Smoke-Choked|Rusted|Condemned|Scalded|Fog-Drowned|Soot-Black;Whistling|Well-Oiled|Rattling|Tea-Stained|Overwound|Puffing;Aetheric|Galvanic|Self-Winding|Phosphorescent|Humming|Unwound",
  // One figure, to own a feature.
  stOwner: "Engineer|Stoker|Aeronaut|Clockmaker|Signalman|Boilermaker|Airship Captain|Lamplighter;Steam Baron|Lord Inventor|Railway Queen|Sky Admiral|Brass Empress|Grand Engineer;Mad Inventor|Ruined Baron|Smog Doctor|Widowed Duchess|One-Eyed Stoker|Body-Snatcher;Tinkering Aunt|Absent-Minded Professor|Tea-Lady|Goggled Cook|Weekend Balloonist|Clumsy Apprentice;Brass Automaton|Clockwork Duke|Aether Medium|Galvanist|Sleepless Watchmaker|Lamp-Eyed Stranger",
  // A people or company, read after "of the".
  stFolk: "Boilermakers|Stokers|Aeronauts|Clockmakers|Steam Navvies|Signalmen|Riveters|Lamplighters;Steam Barons|Grand Engineers|Sky Admirals|Engine Lords|Crown Inventors|Railway Kings;Mill Orphans|Smog Widows|Lost Miners|Coal Strikers|Body-Snatchers|Scalded Stokers;Weekend Balloonists|Tinkering Aunts|Tea-Ladies|Penny Showmen|Goggled Cooks|Bicycle Racers;Automatons|Galvanists|Aether Mediums|Clockwork Monks|Sleepless Watchmakers|Brass Choir",
  // A mark of an old deed or power, read before a feature word.
  stMark: "Steam|Piston|Boiler|Cog|Rivet|Copper|Airship|Signal;Exhibition|Jubilee|Great Engine|Gilt|Brass Crown|Iron Lion;Smog|Soot|Cinder|Slag|Boiler-Burst|Coffin;Teakettle|Whistle|Bowler Hat|Bicycle|Treacle|Penny;Aether|Lightning|Automaton|Mainspring|Orrery|Ghost-Lamp",
};
/** Single words, which epithets and family names join to others. */
export const BYNAME_POOLS = {
  stWord: "Steam|Piston|Boiler|Cog|Rivet|Copper|Signal|Gear;Brass|Engine|Gilt|Iron|Crown;Smog|Soot|Cinder|Slag|Rust;Kettle|Whistle|Treacle|Penny|Button;Aether|Spark|Spring|Lamp|Clock",
};

const part = (spec) => spec.split(";").flatMap((p, i) => p.split("|").map((w) => ({ w, ...(i > 0 ? { t: [TONES[i - 1]] } : {}), sty: [STYLE] })));
export const poolEntries = (pools = POOLS) => Object.fromEntries(Object.entries(pools).map(([name, spec]) => [name, part(spec)]));

/** Patterns that carry a culture's own towns, people, beasts, crops and gods into the style, so that two cultures in one steampunk world do not read alike. `N` is the kind's noun. */
const LANDS = "The {N} of the {town} Company|{person:poss} {stMark} {N}|The {stAdj} {N} of {town}";
const NOUNS = {
  mountainNames: { peak: "Peak", range: "Mountains", ridge: "Ridge" },
  forestNames: { forest: "Forest", grove: "Grove", clearing: "Clearing" },
  desertNames: { desert: "Desert", dune: "Dunes", rock: "Rock" },
  moorNames: { moor: "Moor", hill: "Hill", stone: "Stone" },
  wetlandNames: { marsh: "Marsh", bog: "Bog", isle: "Islet" },
  grasslandNames: { plain: "Plain", down: "Downs", meadow: "Meadow" },
  lands: { country: "Lands", shire: "District", parish: "Township" },
  farmland: { field: "Field", enclosure: "Paddock", farm: "Farm" },
  hillsValleys: { hill: "Hill", ridge: "Ridge", valley: "Valley" },
  riversInland: { stream: "River", lake: "Lake", falls: "Falls" },
  seasLakes: { sea: "Sea", bay: "Bay", inlet: "Inlet" },
  coastsIslands: { cove: "Cove", headland: "Point", island: "Island" },
  seaCharts: { reef: "Reef", bank: "Bank", channel: "Channel" },
};
const OWN = {
  routeNames: {
    road: "The {town} {stMark} Road|{person:poss} {stMark} Road|The {stAdj} Road to {town}",
    trade: "The {town} {stMark} Run|{person:poss} {stMark} Freightway|The {stAdj} Trade Road to {town}",
    pilgrim: "The {town} {stMark} Pilgrimage|{person:poss} {stMark} Pilgrimage|The {stAdj} Pilgrim Way to {town}",
  },
  sacred: { place: "the {stAdj} {sacredLand} of the {animal}|the {stMark} Temple of the {animal}|the {animal} Chapel of the {stFolk}|the Engine-Shrine of {domainWord}|the {animal} Shrine of the {stMark}|the {stAdj} {animal} Temple" },
  streets: {
    streets: "{founder} {stMark} Street|{founder:poss} {stMark} Row",
    squares: "{founder} {stMark} Square|{founder:poss} {stMark} Yard",
    districts: "{founder} Works Quarter|{founder:poss} {stMark} Ward",
  },
  inns: {
    inn: "{owner:poss} {stMark} Hotel|the {stMark} and {creature}|the {stAdj} {creature}",
    tavern: "{owner:poss} {stMark} Tavern|the {stAdj} {creature} Tavern|the {creature} and {stMark}",
    eating: "{owner:poss} {stMark} Tea-Rooms|the {stAdj} {creature} Chop-House|{owner:poss} Steam Kitchen",
  },
  buildings: {
    defence: "{founder:poss} {stMark} Battery|the {stAdj} Fort of {town}|the {town} {stMark} Fort",
    residence: "{founder:poss} {stMark} Mansion|the {stAdj} House of {town}|the {town} {stMark} Villas",
    civic: "{founder:poss} {stMark} Institute|the {stAdj} Hall of {town}|the {town} {stMark} Exchange",
  },
  monuments: {
    statue: "Statue of {founder} the {stOwner}|{founder:poss} {stMark} Colossus|the {stAdj} Statue of {town}",
    stone: "{founder:poss} {stMark} Stone|the {stAdj} Obelisk of {town}|the {town} {stMark} Column",
    tomb: "{founder:poss} {stMark} Tomb|the {stAdj} Mausoleum of {town}|the {town} {stMark} Vault",
  },
  events: {
    war: "the {place} {stMark} War|the {figure:poss} {stMark} War",
    battle: "the Battle of the {place} {stMark} Works|the {stAdj} Siege of {place}",
    era: "the {stAdj} Age of {place}|the {place} {stMark} Years",
  },
  money: {
    coin: "{town} {stMark} Penny|{stAdj} {coinWord} of {town}|{stMark} {coinWord}",
    paper: "{town} {stMark} Bond|{stAdj} Bond of {town}|{stMark} {paperWord} of {town}",
    currency: "the {town} Brass Standard|the {stMark} {unitWord}|the {stAdj} {town} {unitWord}",
  },
  deities: {
    deity: "the {stAdj} {figure} of {domainWord}|{figure} of the {stMark}|the {animal} of the {stFolk}|the {stAdj} {animal}|the {animal} of the {stMark}|the {stMark} {figure}",
    pantheon: "the {stAdj} Powers of {domainWord}|the {animal} Powers of the {stFolk}|the {stAdj} {animal} Host|the {animal} Court of the {stMark}",
  },
  calendar: {
    month: "the {stAdj} {crop} Month|{tree} Month of the {stFolk}|{crop} Moon of the {stFolk}|the {stAdj} {tree} Month|{crop} Month of the {stMark}|{tree} Moon of the {stMark}",
    day: "{god:poss} {stMark} Day|{town} {stMark} Day|{tree} Day of the {stFolk}|{crop} Day of the {stFolk}",
    festival: "{town} {stMark} Fair|the {stAdj} {crop} Festival|{god:poss} {stMark} Feast",
  },
  sky: {
    constellation: "the {stAdj} {beast}|the {beast} of the {stFolk}|the {stMark} and the {beast}|the {stMark} {beast}|the {beast} of the {stMark}",
    light: "{god:poss} {stMark}|the {stMark} {beast}|the {stAdj} Eye of the {beast}|the {beast} and the {stMark}",
  },
};
/** Modules with few patterns of their own in the steam age: there the culture-bearing patterns weigh twice as much, or every culture's list would read alike. */
const HEAVY = new Set(["routeNames", "sacred", "streets", "buildings", "monuments", "deities", "calendar", "sky"]);
/** The patterns of a module's kind that carry the culture's own words, weight 8 (or 16) each beside the shared patterns' 6. */
export function frames(module, kind) {
  const noun = NOUNS[module]?.[kind];
  const spec = noun ? LANDS.replaceAll("{N}", noun) : OWN[module]?.[kind];
  return (spec ?? "").split("|").filter(Boolean).map((p) => ({ p, w: HEAVY.has(module) ? 16 : 8, f: "myth", ...(noun && / of (?:the )?\{/.test(p) ? { of: true } : {}) }));
}
