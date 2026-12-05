// Brief 8 §5.3 (M4 step 4A): the name sources, for each role group. Every resolver the filler has registered is a source here (a test greps the engines for registerResolver),
// and so is each of the other ways a role is filled: a built-in list, a Markov pack, a user pack, a placeholder, and the holy lists of step 4B (§7.3).
const PEOPLE = "people table", MODULE = "module", LIST = "built-in list";
export const SOURCES = [
  // The people tables (people.json): real or generated names, by the people dial.
  { key: "person", kind: PEOPLE, resolver: "person", groups: ["people"], note: "A given name, or a given name and surname, from the culture's people table." },
  { key: "surname", kind: PEOPLE, resolver: "surname", groups: ["people"], note: "A surname from the culture's people table." },
  { key: "oldPerson", kind: PEOPLE, resolver: "oldPerson", groups: ["people"], note: "The old personal name inside an old place name (fill.json `oldNames`)." },
  { key: "holy", kind: PEOPLE, resolver: "holy", groups: ["holy"], note: "A saint where the holy dial's culture names one in its era; else one of its other holy people, or a holy person by title." },
  // Other modules' engines, run for one name.
  { key: "deity", kind: MODULE, resolver: "deity", module: "deities", groups: ["holy"], note: "A deity name from the deities module (invented names; the sensitive gates stay closed)." },
  { key: "folk", kind: MODULE, resolver: "folk", module: "tribes", groups: ["groups"], note: "A folk, people or tribe name from the tribes module." },
  { key: "realm", kind: MODULE, resolver: "realm", module: "realms", groups: ["groups"], note: "A realm or kingdom name from the realms module." },
  { key: "company", kind: MODULE, resolver: "company", module: "groups", groups: ["groups"], note: "A company name from the groups module." },
  { key: "place", kind: MODULE, resolver: "place", module: "places", groups: ["places"], note: "A town or place name from the settlement names." },
  { key: "earlierPlace", kind: MODULE, resolver: "earlierPlace", module: "places", groups: ["places"], note: "An earlier or district name from the settlement names." },
  { key: "river", kind: MODULE, resolver: "river", module: "rivers", groups: ["places"], note: "A river name from the rivers module." },
  { key: "battle", kind: MODULE, resolver: "battle", module: "events", groups: ["other"], note: "A battle name from the events module." },
  { key: "event", kind: MODULE, resolver: "event", module: "events", groups: ["other"], note: "An event name from the events module." },
  { key: "ship", kind: MODULE, resolver: "ship", module: "vessels", groups: ["other"], note: "A ship name from the vessels module." },
  // Not resolvers: lists, packs and placeholders.
  { key: "markov", kind: "markov pack", groups: ["people", "holy", "groups", "places"], note: "A name from a Markov pack trained on a culture's names (the invented mode)." },
  { key: "user pack", kind: "user pack", groups: ["people", "holy", "groups", "places"], note: "A name from a vocabulary or biome pack the user wrote in a note." },
  { key: "placeholder", kind: "placeholder", groups: ["people", "holy", "groups", "places", "other"], note: "The bracket stays, such as [holy person], for the user to fill." },
  // Step 4B (§7.3): the holy lists a state can point the holy dial at (names.json `holy`).
  { key: "spirits", kind: LIST, groups: ["holy"], list: "spirits", note: "Culture-neutral descriptions of a spirit or an old one (\"the Green Spirit\")." },
  { key: "non-religious", kind: LIST, groups: ["holy"], list: "civic", note: "Civic and virtue names (\"Liberty\", \"Concord\") in place of a holy person." },
  { key: "descriptions", kind: LIST, groups: ["holy"], list: "descriptions", note: "English descriptions from a role and a domain (\"the Sea Ancestor\"): the only holy names for Polynesian and Andean (§7.3)." },
];
export const buildSources = () => SOURCES.map((s) => ({ ...s }));
