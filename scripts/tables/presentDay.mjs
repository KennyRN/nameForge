// Present-day words and the steam age (docs/single-tables-brief.md §49). A list of the batch 5a–6d content gives the steam age and the modern era one tag between them ("ST-MO"), so
// the words of the motor car, the wireless and the package holiday were read in the steam age too. This is the one place that says which words those are: the
// generators (make-north5a, north5b/modules) take every era before the modern one off them, and packages/core/tests/presentDay.test.ts holds every table to it.
//
// The line is about 1914. A word stays in the steam age where the thing was there: railways, telegraphs, oilfields, tourists, hill stations, yachts, trawlers, dams, tenements, seaside piers.

const EARLIER = new Set(["AN", "MD", "EM", "ST"]);

/** Whole words or phrases that are present-day wherever they stand in a name. */
const ANYWHERE = [
  // Roads and motor traffic
  "Motorway", "Motor Inn", "Motel", "Interstate", "Bypass", "Roundabout", "Bus Station", "Car Park", "Lorry", "Truck Stop", "Layby", "Petrol", "Service Area", "Service Station", "Rest Area", "Rest Stop",
  "Postbus", "Taxi Rank", "Link Road", "Freight Corridor", "Roadside Diner", "Highway Dhaba",
  // Air, wireless and power
  "Airport", "Airfield", "Hangar", "Radio", "Radar", "Antenna", "Solar", "Hydro", "Pylon Ridge", "Power Line", "Wind Farm", "Windfarm", "Uranium", "Test Range", "Mast Hill",
  // Oil, gas and shipping
  "Pipeline", "Oil Terminal", "Oil Rig", "Gas Field", "Gas Bank", "Container", "Sand Extraction", "Traffic Channel", "Traffic Lane", "Fish Farm",
  // Holidays and sport
  "Ski", "Skiers'", "Skiing", "Surfers'", "Camping", "Camp Site", "Hiking", "Hikers'", "Trekking", "Canoe Slalom", "Canyoning", "Rafting", "Kayak", "Paragliding", "Hang-glider", "Glider", "Gliding",
  "Dive Reef", "Dive Rock", "Divers' Reef", "Artificial Reef", "Cable Car", "Cruise", "Cycle Way", "Cycle Ridge", "Naturist", "Sand Board", "Sand Ski", "Dune Bash", "Photo Rock", "Photo Stone", "Safari",
  "Youth Hostel", "Bed and Breakfast", "Beach Cafe", "Beach Bar", "Snack Bar", "Juice Bar", "Karaoke", "Brewpub", "Farm Stay", "Farm Shop", "Barn Conversion", "Rural Hotel", "Rural Lodge", "Ger Hotel",
  "Marina Bay", "Marina Inlet", "Marina Estuary", "Walking Route", "Dinosaur",
  // Nature and heritage as things kept
  "Heritage", "Historic District", "Historic Marker", "Nature", "National Park", "Country Park", "Dune Park", "Bird Reserve", "Birding", "Birdwatch", "Birdwatchers'", "Island Hide", "Bog Reserve", "Flow Reserve",
  "Mudflat Reserve", "Mudflat Trail", "Wetland Trail", "Fen Trail", "Boardwalk Bog", "Reserve Marsh", "Reserve Moor", "Reserve Island", "Reserve Swamp", "Open Access", "Set-aside", "Organic",
  // Government, housing and the twentieth century's politics
  "Chaebol", "Shopping", "Armistice", "Soviet", "Collective", "People's Square", "Liberation Square", "Freedom Tower", "Freedom Monument", "Freedom Memorial", "Freedom Square", "Rising Memorial",
  "Pillbox", "Garden of Remembrance", "Way of Remembrance", "Megachurch", "Micro-district", "Metropolitan Area", "Federal Region", "Unitary Authority", "Autonomous Community", "Community Council",
  "Community Network", "Community Woodland", "Community Land", "Apartment Block", "Apartment Complex", "Condominium", "Housing Block", "Housing Estate", "Housing Scheme", "Housing Society", "Tower Block",
];

/** Words that are present-day only as they stand here: alone, before a landscape word, or in one culture's own sense. */
const EXACT = new Map(Object.entries({
  "Marina": null, "Community": null, "Wetland": null, "Resort Bar": null,
  // Money slang of the 1920s and after
  "Smackers": null, "Readies": null, "Moolah": null, "Lolly": null, "Dosh": null, "Wonga": null,
  "Council Area": ["scottish"],
  "Caravan Cove": ["welsh"], "Caravan Field": ["welsh"],
  "Ring Road": ["ethiopian", "mongol"],
  "Surf Bay": ["west-african"], "Surf Cape": ["west-african"], "Surf Cove": ["west-african"],
}));
const PLACE = "Bank|Bay|Bog|Channel|Clearing|Cove|Desert|Domain|Dune|Enclosure|Falls|Farm|Field|Forest|Grove|Headland|Hill|Inlet|Island|Isle|Lake|Lands|Marsh|Moor|Pasture|Path|Peak|Plain|Province|Range|Reef|Ridge|Road|Rock|Shrine|Spring|Spur|Stone|Strait|Stream|Track|Vale|Valley";
/** A highway or a resort is older than the motor car; a landscape named for one is not. The People's Communes gave Chinese its commune names. */
const COMPOUND = [[new RegExp(`^(?:Highway|Resort) (?:${PLACE})$`), null], [new RegExp(`^Commune (?:${PLACE})$`), ["chinese"]]];

const escaped = ANYWHERE.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
const PHRASES = new RegExp(`(?:^|[\\s-])(?:${escaped})(?=$|[\\s-])`);
const reads = (only, cultures) => !only || (cultures ?? []).some((c) => only.includes(c));

/** Whether a word is of the present day, for the cultures it is written for. */
export function isPresentDay(word, cultures) {
  // A national park is of 1872 in America.
  if (word === "National Park" && (cultures ?? []).includes("american")) return false;
  // The Norse went on skis: their glade of that name is one of the oldest words of its list.
  if (word === "Ski Glade" && (cultures ?? []).includes("norse")) return false;
  if (PHRASES.test(word)) return true;
  if (EXACT.has(word)) return reads(EXACT.get(word), cultures);
  return COMPOUND.some(([re, only]) => re.test(word) && reads(only, cultures));
}

/** The entry without the eras before the modern one, where its word is of the present day. A word of any era stays as it is. */
export function presentDayEras(entry) {
  if (!entry.e || !isPresentDay(entry.w, entry.c) || !entry.e.some((e) => EARLIER.has(e))) return entry;
  const e = entry.e.filter((x) => !EARLIER.has(x));
  return { ...entry, e: e.length ? e : ["MO"] };
}
