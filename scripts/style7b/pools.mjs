// Batch 7b: the shared words of space opera (`so…`) and science fiction (`sf…`). Each string is "plain words;grand;grim;light;strange", words split by "|". No culture owns any
// of them. Settlement-vocab holds them for the place, urban, event and thing modules; content-people.mjs copies them into the group, byname and realm lists.
export const TONES = ["grand", "grim", "light", "strange"];
export const STYLE = { so: "space-opera", sf: "realistic" };

export const POOLS = {
  // A describing word.
  soAdj: "Astral|Far-Flung|Jumpward|Rimward|Coreward|Hyperspatial;Star-Crowned|Sovereign|Radiant|Victorious|Everbright|Galactic;Sundered|Exiled|Starless|Shattered|Void-Black|Betrayed;Lucky|Swashbuckling|Zigzag|Bargain|Spacesick;Singing|Psychic|Unblinking|Timeless|Twice-Cloned|Unmoored",
  // One figure, to own a feature.
  soOwner: "Star-Captain|Void Prince|Gatekeeper|Jump Pilot|Exiled Queen|Fleet Mother;Lord Admiral|Star Empress|Grand Navigator|Sun Duke|First Emperor;Mad Admiral|Deserter King|Widowed Regent|Void Reaver|Usurper;Smuggler Aunt|Dizzy Pilot|Sleepy Gunner|Retired Pirate|Galley Cook;Star Oracle|Mind-Singer|Last Automaton|Cloned Duke|Silent Ambassador",
  // A people or company, read after "of the".
  soFolk: "Star Houses|Drift Clans|Gate-Builders|Void Wanderers|Rim Captains|Jump Pilots;Star Emperors|First Fleet|Elder Houses|Grand Admirals|Sun Dukes;Lost Legions|Exiled Houses|Void Reavers|Broken Fleet|Forsworn;Bargain Smugglers|Singing Pilots|Galley Cooks|Friendly Automatons|Holiday Fleet;Mind-Singers|Star-Sleepers|Ninefold Choir|Crystal Minds|Vanished Builders",
  // A mark of an old deed or power, read before a feature word.
  soMark: "Jump|Gate|Drift|Rim|Comet|Starlane;Dreadnought|Star-Throne|Supernova|Flagship|Sunlance;Void-Scar|Wreck|Blackstar|Ion-Storm|Exile;Starshine|Moonhopper|Lucky Comet|Jump-Lag|Tailwind;Ninefold|Mind-Song|Starglass|Echo-Gate|Dream-Drive",
  // The same four for science fiction: nearer and harder.
  sfAdj: "Surveyed|Terraformed|Thawed|Pressurised|Shielded|Prefabricated;Landmark|Chartered|Centennial|Settlers'|Hard-Won;Quarantined|Abandoned|Airless|Irradiated|Evacuated;Second-Hand|Over-Budget|Homely|Good-Enough|Patched-Up;Low-Gravity|Unlogged|Anomalous|Sunless|Off-Grid",
  sfOwner: "Surveyor|Drill Boss|Geologist|Dock Foreman|Station Pilot|Relief Crew;Founder|Expedition Leader|Chief Engineer|First Colonist|Chief Astronomer;Night Medic|Salvage Captain|Last Caretaker|Debt Collector|Stranded Crew;Off-Shift Welder|Homesick Cadet|Canteen Cook|Junior Botanist|Union Rep;Lost Probe|Sleeper Crew|Night Signaller|Weather Computer|Unlisted Passenger",
  sfFolk: "Survey Teams|Drill Crews|First Settlers|Dockers|Ice Miners|Ring Workers;Founders|First Thousand|Charter Signers|Master Engineers|Dome-Builders;Stranded|Evacuees|Indentured Crews|Missing Shift|Laid-Off;Night-Shift Cooks|Off-Duty Welders|Homesick Cadets|Second Chancers|Tea Breakers;Long Sleepers|Signal Listeners|Radio Hermits|Cloned Botanists|Uncounted",
  sfMark: "Lander|Drill|Relay|Beacon|Tether|Airlock|Icehaul;Founders|Charter|Landfall|Keystone|First Light;Breach|Blackout|Dead Relay|Coldcore|Salvage;Kettle|Long Haul|Second Chance|Payday|Spare Parts;Static|Echo|Night-Side|Lost Signal|Slow Clock",
  // Survey codes, asset tags and grid references.
  sfCode: "KV-17|BR-12|HX-118|TR-94|LN-204|QD-33|MS-61|WT-508|DZ-27|CP-340|GL-7|NB-52|RK-219|VP-81|JT-46|SF-603|AH-15|EW-370|PZ-28|YC-92|FN-441|UB-66|DM-130|HT-9",
};

const part = (style) => (spec) => spec.split(";").flatMap((p, i) => p.split("|").map((w) => ({ w, ...(i > 0 ? { t: [TONES[i - 1]] } : {}), sty: [STYLE[style]] })));
export const poolEntries = () => Object.fromEntries(Object.entries(POOLS).map(([name, spec]) => [name, part(name.slice(0, 2))(spec)]));

/** A kind's whole names, "grand|grand;grim|grim;light|light;strange|strange", as patterns with their tones. */
export const whole = (spec) => spec.split(";").flatMap((p, i) => p.split("|").map((w) => ({ p: w, t: [TONES[i]] })));

/**
 * Patterns that carry a culture's own towns, people, beasts, crops and gods into the two styles, so that two cultures in one world do not read alike: worlds "named for founders,
 * home towns and ideals" (brief §5.3), and star houses (§5.2). By module (or a group of them) and kind; `N` stands for the kind's own noun.
 */
const LANDS = { so: "The {N} of House {person}|{N} of Far {town}|The {soAdj} {N} of {town}", sf: "{N} of New {town}|{person} Colony {N}|The {sfAdj} {N} of {town}" };
const NOUNS = {
  mountainNames: { peak: "Peak", range: "Mountains", ridge: "Ridge" },
  forestNames: { forest: "Forest", grove: "Grove", clearing: "Clearing" },
  desertNames: { desert: "Desert", dune: "Dunes", rock: "Rock" },
  moorNames: { moor: "Moor", hill: "Hill", stone: "Stone" },
  wetlandNames: { marsh: "Marsh", bog: "Bog", isle: "Islet" },
  grasslandNames: { plain: "Plain", down: "Downs", meadow: "Meadow" },
  farmland: { field: "Field", enclosure: "Paddock", farm: "Farm" },
  hillsValleys: { hill: "Hill", ridge: "Ridge", valley: "Valley" },
  riversInland: { stream: "River", lake: "Lake", falls: "Falls" },
  seasLakes: { sea: "Sea", bay: "Bay", inlet: "Inlet" },
  coastsIslands: { cove: "Cove", headland: "Point", island: "Island" },
  starsSpace: { world: "World", orbit: "Orbit", star: "Star", nebula: "Nebula", expanse: "Reach" },
};
const OWN = {
  // On a future route {town} is mostly a star, which no culture owns, so these take the culture's people.
  routeNames: {
    road: { so: "The House {person} Road|{person:poss} {soMark} Road|{person:poss} {soAdj} Way", sf: "{person} Colony Road|{person:poss} {sfMark} Road|{person:poss} {sfAdj} Track" },
    trade: { so: "The House {person} Trade Way|{person:poss} {soMark} Run|{person:poss} {soAdj} Trade Way", sf: "{person} Colony Trade Way|{person:poss} {sfMark} Haul|{person:poss} {sfAdj} Trade Way" },
    pilgrim: { so: "The Pilgrim Way of House {person}|{person:poss} {soMark} Pilgrimage|{person:poss} {soAdj} Pilgrim Way", sf: "The Pilgrim Way of {person} Colony|{person:poss} {sfMark} Pilgrimage|{person:poss} {sfAdj} Pilgrim Way" },
    space: { so: "{person:poss} {soMark} Lane|The House {person} Lanes|{person:poss} {soAdj} Run", sf: "{person} Colony Lane|{person:poss} {sfMark} Orbit|{person:poss} {sfAdj} Transfer" },
  },
  sacred: { place: { so: "the {soAdj} {sacredLand} of the {animal}|the {soMark} Temple of the {animal}|the {animal} Sanctum of the {soFolk}|the Star-Shrine of {domainWord}", sf: "the {sfMark} Chapel of the {animal}|the {sfAdj} {sacredLand} of the {animal}|the {animal} Dome Chapel|the Dome Chapel of {domainWord}" } },
  streets: {
    streets: { so: "House {founder} Way|{founder:poss} {soMark} Row", sf: "{founder} Corridor|{founder:poss} {sfMark} Walk" },
    squares: { so: "House {founder} Plaza|{founder:poss} {soMark} Square", sf: "{founder} Atrium|{founder:poss} {sfMark} Plaza" },
    districts: { so: "House {founder} Quarter|{founder:poss} {soMark} Ward", sf: "{founder} Block|{founder:poss} {sfMark} Sector" },
  },
  inns: {
    inn: { so: "{owner:poss} {soMark} Lodge|the {soMark} and {creature}|the {soAdj} {creature}", sf: "{owner:poss} {sfMark} Bunks|the {sfAdj} {creature} Hostel|{owner:poss} Capsules" },
    tavern: { so: "{owner:poss} {soMark} Tavern|the {soAdj} {creature} Tavern|the {soMark} and {creature}", sf: "{owner:poss} {sfMark} Taproom|the {sfAdj} {creature}|the {creature} and {sfMark}" },
    eating: { so: "{owner:poss} {soMark} Galley|the {soAdj} {creature} Kitchen|{owner:poss} Star Kitchen", sf: "{owner:poss} {sfMark} Canteen|the {sfAdj} {creature} Diner|{owner:poss} Noodle Hatch" },
    bar: { so: "{owner:poss} {soMark} Bar|the {soAdj} {creature} Lounge|the {creature} and {soMark}", sf: "{owner:poss} {sfMark} Bar|the {sfAdj} {creature} Bar|{owner:poss} Airlock Bar" },
  },
  buildings: {
    defence: { so: "House {founder} Citadel|{founder:poss} {soMark} Bastion|the {soAdj} Citadel of {town}", sf: "{founder} Barracks|{town} {sfMark} Battery|the {sfAdj} Bunker of {town}" },
    residence: { so: "House {founder} Palace|{founder:poss} {soMark} Palace|the {soAdj} Palace of {town}", sf: "{founder} Residences|{town} {sfMark} Housing|the {sfAdj} Apartments of {town}" },
    civic: { so: "House {founder} Court|{founder:poss} {soMark} Senate|the {soAdj} Senate of {town}", sf: "{founder} Hall|{town} {sfMark} Office|the {sfAdj} Assembly of {town}" },
  },
  monuments: {
    statue: { so: "Statue of {founder} the {soOwner}|{founder:poss} {soMark} Colossus|the {soAdj} Statue of {town}", sf: "{founder} the {sfOwner}|{town} {sfMark} Statue|the {sfAdj} Statue of {town}" },
    stone: { so: "House {founder} Monolith|{founder:poss} {soMark} Stone|the {soAdj} Monolith of {town}", sf: "{founder:poss} Marker|{town} {sfMark} Stone|the {sfAdj} Marker of {town}" },
    tomb: { so: "House {founder} Mausoleum|{founder:poss} {soMark} Tomb|the {soAdj} Tomb of {town}", sf: "{founder:poss} Cold Vault|{town} {sfMark} Columbarium|the {sfAdj} Vault of {town}" },
  },
  events: {
    war: { so: "the {soMark} War of {place}|the {figure:poss} {soMark} War", sf: "the {place} {sfMark} War|the {place} Water War" },
    battle: { so: "the Battle of the {place} Gate|the {soAdj} Siege of {place}", sf: "the {place} {sfMark} Incident|the Breach at {place}" },
    era: { so: "the {soAdj} Age of {place}|the {place} Regency", sf: "the {place} {sfMark} Years|the {place} Boom" },
  },
  money: {
    coin: { so: "{town} {soMark} Crown|{soAdj} {coinWord} of {town}|{soMark} {coinWord}", sf: "{town} {sfMark} Token|New {town} {coinWord}|{sfMark} {coinWord}" },
    paper: { so: "{town} {soMark} Bond|{soAdj} Bond of {town}|{soMark} {paperWord} of {town}", sf: "{town} {sfMark} Voucher|New {town} Bond|{sfMark} {paperWord} of {town}" },
    currency: { so: "the {town} Star Credit|the {soMark} {unitWord}|the {soAdj} {town} {unitWord}", sf: "the New {town} Credit|the {sfMark} {unitWord}|the {town} Colony {unitWord}" },
  },
  deities: {
    deity: { so: "the {soAdj} {figure} of {domainWord}|{figure} of the {soMark}|the {animal} of the {soFolk}", sf: "the {sfAdj} {figure} of {domainWord}|{figure} of the {sfMark}|the {sfMark} {animal}" },
    pantheon: { so: "the {soAdj} Court of {domainWord}|the {animal} Powers of the {soFolk}", sf: "the {sfAdj} Powers of {domainWord}|the {animal} Saints of the {sfFolk}" },
  },
  calendar: {
    month: { so: "the {soAdj} {crop} Moon|{tree} Moon of the {soFolk}|{crop} Month of the {soFolk}", sf: "{crop} Month of the {sfFolk}|the {sfAdj} {tree} Month|Dome {crop} Month" },
    day: { so: "{god:poss} {soMark} Day|{town} {soMark} Day|{tree} Day of the {soFolk}", sf: "{town} {sfMark} Day|{tree} Planting Day|{town} Landing Day" },
    festival: { so: "{town} {soMark} Feast|the {soAdj} {crop} Festival|{god:poss} Star Feast", sf: "{town} {sfMark} Festival|the {sfAdj} {crop} Fair|{crop} Festival of the {sfFolk}" },
  },
  sky: {
    constellation: { so: "the {soAdj} {beast}|the {beast} of the {soFolk}|the {soMark} and the {beast}", sf: "the {sfAdj} {beast}|the {sfMark} and the {beast}|the {beast} of the {sfFolk}" },
    light: { so: "{god:poss} {soMark}|the {soMark} {beast}|the {soAdj} Eye of the {beast}", sf: "{town} {sfMark} Light|the {sfMark} {beast}|{god:poss} {sfMark}" },
  },
};
/** Modules with few patterns of their own in the future: there the culture-bearing patterns weigh twice as much, or every culture's list would read alike. */
const HEAVY = new Set(["routeNames", "sacred", "streets", "buildings", "monuments", "deities", "calendar", "sky"]);
/** The patterns of a module's kind that carry the culture's own words, weight 8 (or 16) each beside the shared patterns' 6. */
export function frames(module, kind, style) {
  const noun = NOUNS[module]?.[kind];
  const spec = noun ? LANDS[style].replaceAll("{N}", noun) : OWN[module]?.[kind]?.[style];
  return (spec ?? "").split("|").filter(Boolean).map((p) => ({ p, w: HEAVY.has(module) ? 16 : 8, f: "myth", ...(noun && / of \{?[A-Z{]|of New |of Far /.test(p) ? { of: true } : {}) }));
}
