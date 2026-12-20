// Brief 8 §27.4–§27.5 (milestone 5C): tag the existing shapes and words with the neighbouring settings they truly fit. Tags go by group (§25.3): the rule reads a shape's pattern, so every row that
// shares a pattern, feature and setting gets the same tag whatever its `c`. A tag changes nothing at defaults; it is read only while an extra is chosen.
import { readJson } from "../lib.mjs";

/** The settings a slot or pool token evokes. */
const TOKEN_FITS = {
  tree: "forest", treeFunc: "forest", fstFlora: "forest", fstPond: "forest", nWoodForest: "forest", nWoodGrove: "forest", nWoodClearing: "forest",
  nMountainPass: "mountain", nMountainPeak: "mountain", nMountainRange: "mountain", nMountainRidge: "mountain",
  nMoorMoor: "moor", nMoorHill: "moor", nMoorStone: "moor",
  nWetMarsh: "wetland", nWetBog: "wetland", nWetIsle: "wetland", wetFlora: "wetland",
  nGrassPlain: "grassland", nGrassDown: "grassland", nGrassVale: "grassland", grsFlora: "grassland",
  nDesertDesert: "desert", nDesertDune: "desert", nDesertRock: "desert", dsrOasisWord: "desert",
  lakeCreature: "river", lakeQuality: "river", lakeFuse: "river", river: "river", moor: "moor",
  wetQuality: "wetland", grsQuality: "grassland", dsrQuality: "desert", fstQuality: "forest",
};
/** Plain words in a pattern that evoke a setting. */
const LITERAL_FITS = {
  river: /\b(Water|Beck|Burn|Brook|Ford|Falls|Weir|Rill|Stream|River|Spring)s?\b/,
  hill: /\b(Hill|Down|Knoll|Barrow|Brow|Rigg|Howe|Law)s?\b/,
  coast: /\b(Sea|Shore|Strand|Bay|Cove|Haven|Harbour)s?\b/,
  mountain: /\b(Crag|Pike|Scar|Scree|Cliff|Tor|Horn)s?\b/,
  moor: /\b(Moor|Heath|Heather|Peat|Gorse|Bracken)s?\b/,
  wetland: /\b(Marsh|Fen|Mire|Bog|Reed|Rush|Sedge|Moss)(es)?\b/,
  grassland: /\b(Meadow|Pasture|Lea|Wold|Plain|Common)s?\b/,
  desert: /\b(Sand|Dune|Salt|Dust)s?\b/,
  farmland: /\b(Field|Farm|Barn|Orchard|Plough|Hay)s?\b/,
  forest: /\b(Wood|Grove|Copse|Spinney|Shaw|Hanger|Glade|Forest)s?\b/,
};

/** The neighbouring settings a shape pattern fits (the settings it already has are not repeated). */
export function shapeFits(pattern, main, neighbours) {
  const found = new Set();
  const stripped = pattern.replace(/\{[^}]*\}/g, " ");
  for (const m of pattern.matchAll(/\{@?([A-Za-z0-9]+)/g)) { const s = TOKEN_FITS[m[1]]; if (s) found.add(s); }
  for (const [setting, re] of Object.entries(LITERAL_FITS)) if (re.test(stripped)) found.add(setting);
  return [...found].filter((s) => s !== main && neighbours.includes(s));
}

/** Tags the six wild lands' shapes in place. A row's `setting` object is shared in the build, so each tagged row gets its own. Returns the tag counts by module and neighbour. */
export function tagShapes(rows, wildSettings, neighbours) {
  const counts = {};
  for (const r of rows) {
    if (r.list !== undefined || r.onlyWith) continue;
    const main = Object.keys(r.setting)[0];
    if (!wildSettings.includes(main) || Object.keys(r.setting).length > 1) continue;
    const fits = shapeFits(r.p, main, neighbours[main] ?? []);
    if (fits.length === 0) continue;
    r.setting = { ...r.setting, ...Object.fromEntries(fits.map((s) => [s, 1])) };
    for (const s of fits) { const k = `${main}>${s}`; counts[k] = (counts[k] ?? 0) + 1; }
  }
  return counts;
}

// ── Words ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

/** Word sets by setting, for the lists whose words evoke one (lower case, as the biome lists hold them). A word may be in several. */
const SETS = {
  forest: "fern bluebell bramble bracken ivy moss mushroom toadstool truffle holly hazel acorn bark root woodland deer boar badger squirrel owl woodpecker nightingale jay thrush wren cuckoo dormouse marten fox wolf bear".split(" "),
  river: "trout salmon pike eel otter kingfisher dipper heron egret beaver stream brook beck burn rill ford weir falls rapids spring cascade waterfall creek tributary riverbank minnow perch carp grayling".split(" "),
  wetland: "reed rush sedge marsh fen mere mire bog swamp heron bittern snipe crane ibis frog toad newt dragonfly lily lilies willow alder cattail flag teal duck moorhen coot".split(" "),
  coast: "gull tern puffin cormorant gannet petrel albatross pelican seal shore beach strand cove bay cliff dune sand shell crab oyster mussel cod herring mackerel dolphin whale".split(" "),
  moor: "heather gorse bilberry whin ling grouse curlew plover lapwing merlin peat moss cotton sheep pony".split(" "),
  mountain: "eagle raven buzzard kite peregrine ibex chamois goat marmot lynx snow glacier crag scree summit peak ridge cliff avalanche edelweiss ptarmigan".split(" "),
  grassland: "clover daisy cowslip buttercup meadowsweet grass hay lark skylark bustard hare rabbit cattle sheep horse pasture meadow prairie steppe antelope bison".split(" "),
  hill: "hill down knoll barrow rise brow slope sheep hare".split(" "),
  desert: "cactus camel scorpion lizard sand dune dust salt oasis jackal vulture sandgrouse acacia date".split(" "),
  farmland: "wheat barley oat rye hop flax maize orchard apple pear plum barn plough".split(" "),
};
/** The categories these sets are matched in (a word elsewhere is not tagged by name). */
const WORD_CATS = new Set(["tree", "flora", "beast", "bird", "creature", "animal", "livestock", "crop", "land generic", "water generic"]);

/** Whole-category tags: every word of these categories evokes the setting. */
const CAT_FITS = { tree: ["forest"] };
/** Pools whose words all evoke a setting. */
const POOL_FITS = { fstFlora: ["forest"], fstPond: ["forest"], wetFlora: ["wetland"], grsFlora: ["grassland"], dsrOasisWord: ["desert"], lakeCreature: ["river"] };

/** Tags the word rows in place with `setting`; returns the counts by setting. A row that already has a setting (an own fill) is left alone. */
export function tagWords(rows) {
  const counts = {};
  const sets = Object.fromEntries(Object.entries(SETS).map(([k, v]) => [k, new Set(v)]));
  for (const r of rows) {
    if (r.own || r.list !== undefined || r.setting || !r.cat) continue;
    const fits = new Set(CAT_FITS[r.cat] ?? []);
    for (const p of r.pool ?? []) for (const s of POOL_FITS[p.split("@")[0]] ?? []) fits.add(s);
    if (WORD_CATS.has(r.cat)) for (const [s, set] of Object.entries(sets)) if (set.has(r.forms.sg.toLowerCase())) fits.add(s);
    if (fits.size === 0) continue;
    r.setting = Object.fromEntries([...fits].map((s) => [s, 1]));
    for (const s of fits) counts[s] = (counts[s] ?? 0) + 1;
  }
  return counts;
}
void readJson;
