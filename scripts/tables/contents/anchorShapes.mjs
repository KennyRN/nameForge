// Single tables brief §8.4 (milestone 6): the shapes that name a thing after the place it is in ("‹Alder Gap› Inn", "the Watch Tower above ‹Alder Gap›"). They are shape rows with `in`, the anchor
// features they suit (`*` is any), and no module but the contents engine ever draws them (packages/core/src/tableData.ts leaves them out of every other list).
// `p` puts the anchor's name first or last. `alt` is how the shape reads when the anchor can't stand in front of a word: a name with "of", one that begins with "The", a possessive, a long one,
// or one that ends on the shape's own word ("the Inn at the Door of the Winds"). A shape whose anchor follows a preposition needs none.
import { MODULE_SETTING } from "../shapes/build.mjs";

const HIGH = ["range", "peak", "ridge", "pass", "hill", "moor", "down"];
const LOW = ["valley", "gorge", "combe", "ravine", "vale", "canyon"];
const FRESH = ["river", "stream", "lake"];
const MARINE = ["bay", "cove", "inlet", "strait", "sea", "ocean"];
const SHORE = ["coast", "headland", "island"];
const WOOD = ["forest", "grove"];
const DRY = ["desert", "oasis"];
const OPEN = ["plain", "heath"];
const WET = ["marsh", "bog", "swamp", "delta"];
const REALM = ["country", "shire", "march", "province", "parish"];
const SPACE = ["star", "world", "nebula", "expanse"];
const LAND = [...HIGH, ...LOW, ...WOOD, ...DRY, ...OPEN, ...WET, "cave"];
const ALL_EARTH = [...LAND, ...FRESH, ...MARINE, ...SHORE, ...REALM];
const EARLY = ["AN", "MD", "EM", "ST"];

/** [child feature, pattern, alternative or null, anchors, weight, eras or null] */
const ROWS = [
  // ── Inns and houses by the way ──
  ["inn", "{anchor} Inn", "the Inn at {anchor}", ALL_EARTH, 10], ["inn", "the Halfway House at {anchor}", null, ["pass", "range", "ridge", "moor", ...LOW, ...WOOD, ...OPEN], 5], ["inn", "the Traveller's Rest by {anchor}", null, ALL_EARTH, 5],
  ["tavern", "{anchor} Tavern", "the Tavern by {anchor}", ALL_EARTH, 8], ["tavern", "the Alehouse by {anchor}", null, [...LAND, ...FRESH, ...REALM], 4, EARLY],
  ["wayhouse", "{anchor} Way House", "the Way House at {anchor}", ALL_EARTH, 8, EARLY], ["wayhouse", "the Last Shelter before {anchor}", null, ["pass", "range", "peak", "desert", "canyon", "gorge", "swamp", "march"], 5, EARLY],
  // ── Buildings ──
  ["defence", "{anchor} Fort", "the Fort at {anchor}", ALL_EARTH, 8], ["defence", "the Watch Tower above {anchor}", null, ["pass", ...LOW, ...FRESH, ...MARINE.slice(0, 4), "oasis", "marsh", "cave", "delta"], 8], ["defence", "the Watch Tower on {anchor}", null, ["peak", "ridge", "hill", "moor", "down", "headland", "island"], 7], ["defence", "{anchor} Keep", "the Keep at {anchor}", ALL_EARTH, 5, ["MD", "EM"]],
  ["residence", "{anchor} Hall", "the Hall by {anchor}", [...WOOD, ...FRESH, ...REALM, "vale", "valley"], 8],
  ["faith", "{anchor} Chapel", "the Chapel at {anchor}", ALL_EARTH, 6, ["MD", "EM", "ST", "MO"], ["christian"]], ["faith", "the Temple above {anchor}", null, [...LOW, ...FRESH, "pass", "oasis", "bay"], 5, null, ["!christian"]], ["faith", "the Temple at {anchor}", null, ALL_EARTH, 6, null, ["!christian"]],
  ["crossing", "{anchor} Bridge", "the Bridge at {anchor}", [...LAND, ...FRESH, "inlet", ...REALM], 9], ["crossing", "the Ford below {anchor}", null, [...HIGH, ...LOW, ...WOOD, ...OPEN, "lake"], 6], ["crossing", "the Ford on {anchor}", null, ["river", "stream"], 6],
  ["building-water", "{anchor} Well", "the Well at {anchor}", [...DRY, ...REALM], 8],
  ["building-works", "{anchor} Mill", "the Mill at {anchor}", ALL_EARTH, 8], ["building-works", "the Quarry above {anchor}", null, [...LOW, "stream", "river", "moor", "ridge"], 4],
  ["maritime", "{anchor} Light", "the Lighthouse at {anchor}", [...MARINE, ...SHORE, "delta"], 8], ["maritime", "the Beacon above {anchor}", null, ["bay", "cove", "inlet", "strait", "coast"], 5],
  // ── Stones and monuments ──
  ["monument-stone", "{anchor} Stone", "the Stone at {anchor}", ALL_EARTH, 8], ["monument-stone", "the Marker Stone above {anchor}", null, [...LOW, ...FRESH, "pass", "cove"], 4], ["stone", "{anchor} Cairn", "the Cairn on {anchor}", ["moor"], 8],
  ["tomb", "{anchor} Barrow", "the Barrow by {anchor}", ALL_EARTH, 6], ["cross", "{anchor} Cross", "the Cross at {anchor}", ALL_EARTH, 7],
  ["landmark", "the Mounds of {anchor}", null, ["plain", "desert", "canyon"], 5], ["moot", "{anchor} Moot", "the Moot at {anchor}", ["heath", ...REALM], 6],
  ["sacred", "{anchor} Shrine", "the Shrine at {anchor}", ALL_EARTH, 8], ["sacred", "the Hallowed Ground of {anchor}", null, LAND, 4],
  // ── Ways ──
  ["road", "{anchor} Road", "the Road to {anchor}", ALL_EARTH, 9], ["road", "the Old Road over {anchor}", null, HIGH, 6], ["road", "the Old Road through {anchor}", null, [...LOW, ...WOOD, ...OPEN, ...WET, ...REALM], 6],
  ["drove", "{anchor} Drove", "the Drove by {anchor}", [...HIGH, ...LOW, ...WOOD, ...OPEN, ...WET, ...REALM], 7], ["trade", "the Traders' Way by {anchor}", null, ALL_EARTH, 6], ["pilgrim", "the Pilgrims' Way to {anchor}", null, ["peak"], 6], ["military", "the Soldiers' Road through {anchor}", null, REALM, 6],
  ["track", "{anchor} Track", "the Track to {anchor}", [...LAND, ...FRESH, "headland", "cove"], 8], ["route", "{anchor} Trail", "the Trail through {anchor}", ["desert", "canyon", "oasis"], 8], ["ride", "{anchor} Ride", "the Ride through {anchor}", WOOD, 8], ["causeway", "{anchor} Causeway", "the Causeway across {anchor}", WET, 8],
  // ── Water ──
  ["falls", "{anchor} Falls", "the Falls at {anchor}", ALL_EARTH, 8], ["falls", "the White Falls below {anchor}", null, [...HIGH, "gorge", "lake"], 5],
  ["stream", "{anchor} Brook", "the Brook below {anchor}", [...LAND, ...SHORE, "lake", "cove", "river"], 8], ["spring", "{anchor} Spring", "the Spring at {anchor}", [...LAND, ...FRESH, ...SHORE, "cove"], 8], ["river", "the River of {anchor}", null, [...LOW, ...OPEN, "bay", "inlet", "lake", ...REALM], 6],
  ["pool", "{anchor} Pool", "the Pool at {anchor}", [...LAND, ...FRESH], 8], ["tarn", "{anchor} Tarn", "the Tarn below {anchor}", ["range", "peak", "ridge", "pass"], 8], ["lake", "{anchor} Lake", "the Lake by {anchor}", ["plain", "province"], 8], ["water", "{anchor} Water", "the Water of {anchor}", WET, 7], ["channel", "{anchor} Channel", "the Channel by {anchor}", [...WET, "bay", "inlet", "strait"], 7],
  // ── Land ──
  ["peak", "{anchor} Head", "the Head of {anchor}", ["range", "ridge", "pass"], 7], ["ridge", "{anchor} Edge", "the Edge of {anchor}", ["range", "peak", "hill"], 7], ["pass", "the Way over {anchor}", null, ["range", "ridge"], 6], ["gorge", "the Gorge of {anchor}", null, ["range", "peak", "river"], 6], ["cave", "{anchor} Cave", "the Cave under {anchor}", ["range", "peak", "ridge", "pass", "hill", "gorge", "ravine", "canyon", "headland", "cove"], 7], ["cliff", "{anchor} Cliff", "the Cliff at {anchor}", ["gorge", ...MARINE.slice(0, 4), ...SHORE], 7],
  ["hill", "{anchor} Hill", "the Hill above {anchor}", [...LOW, ...WOOD, ...OPEN, "moor", "island", ...REALM], 7], ["combe", "the Hollow below {anchor}", null, ["hill", "down", "stream"], 6], ["valley", "the Valley under {anchor}", null, ["range"], 6], ["grove", "{anchor} Wood", "the Wood by {anchor}", [...HIGH, ...LOW, ...OPEN, ...FRESH, "oasis", "island", "parish"], 7], ["clearing", "{anchor} Glade", "the Glade in {anchor}", WOOD, 7],
  ["meadow", "{anchor} Meadow", "the Meadow by {anchor}", [...LOW, ...OPEN, ...FRESH, "down", "country"], 7], ["riverland", "the Bend of {anchor}", null, ["river", "stream"], 6], ["field", "{anchor} Field", "the Field by {anchor}", [...LOW, "hill", "down", "marsh", "oasis", "parish"], 6], ["farm", "{anchor} Farm", "the Farm by {anchor}", ALL_EARTH, 8], ["common", "{anchor} Common", "the Common at {anchor}", ["hill", "heath", "parish"], 7],
  ["isle", "{anchor} Isle", "the Isle in {anchor}", [...WET, "river", "lake"], 7], ["dune", "the Dunes of {anchor}", null, ["desert"], 6], ["rock", "{anchor} Rock", "the Rock of {anchor}", ["desert", "canyon"], 7], ["oasis", "the Wells of {anchor}", null, ["desert", "canyon"], 6], ["parish", "{anchor} Parish", "the Parish of {anchor}", ["shire", "country"], 6],
  // ── The shore ──
  ["headland", "{anchor} Point", "the Point by {anchor}", [...MARINE, "coast", "island", "lake"], 8], ["bay", "the Bay of {anchor}", null, ["coast", "island", "lake", "strait", "sea", "ocean"], 6], ["cove", "{anchor} Cove", "the Cove by {anchor}", [...SHORE, "bay", "inlet"], 7], ["beach", "{anchor} Sands", "the Sands of {anchor}", [...SHORE, "bay", "cove", "inlet", "delta", "lake"], 8], ["island", "the Isle off {anchor}", null, ["coast", "bay", "inlet"], 7],
  ["reef", "{anchor} Reef", "the Reef off {anchor}", [...MARINE, ...SHORE], 7], ["bank", "{anchor} Bank", "the Bank off {anchor}", MARINE, 7], ["race", "the Race of {anchor}", null, ["strait", "sea", "ocean"], 6], ["roads", "{anchor} Roads", "the Roads off {anchor}", ["bay", "inlet", "strait", "sea"], 7],
  // ── Where people live ──
  ["settlement", "{anchor} End", "the Hamlet by {anchor}", ALL_EARTH, 6], ["settlement", "{anchor} Village", "the Village by {anchor}", ALL_EARTH, 6], ["settlement", "Nether {anchor}", "the Hamlet below {anchor}", ["pass", ...LOW, "hill", "moor", "forest"], 4, ["MD", "EM", "ST", "MO"], ["british"]],
  // ── Space ──
  ["station", "{anchor} Station", "the Station at {anchor}", SPACE, 9], ["orbit", "{anchor} Belt", "the Belt around {anchor}", ["star"], 7], ["orbit", "{anchor} Orbit", "the Orbit of {anchor}", ["world"], 7], ["space", "{anchor} Lane", "the Lane to {anchor}", SPACE, 8], ["world", "the First World of {anchor}", null, ["star", "nebula", "expanse"], 6], ["star", "the Heart of {anchor}", null, ["nebula", "expanse"], 6],
];

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** The shape rows, given the built feature rows (a row's setting is its child's main one). */
export function anchorShapes(features, contains) {
  const main = new Map(features.map((f) => [f.key, f.main]));
  const known = new Set(Object.values(MODULE_SETTING).concat("urban", "sacred"));
  return ROWS.map(([feature, p, alt, anchors, w, e, c]) => {
    if (!known.has(main.get(feature))) throw new Error(`anchor shape for an unknown feature: ${feature}`);
    // Only the anchors that hold the child: the rest of the group could never draw the row.
    const inside = anchors.filter((a) => contains[a].contains[feature]);
    if (inside.length === 0) throw new Error(`no anchor holds ${feature} (${p})`);
    return { id: `contents.${feature}.${slug(p)}`, p, ...(alt ? { alt } : {}), feature: [feature], setting: { [main.get(feature)]: 1 }, in: inside, ...(c ? { c, base: true } : {}), w, f: "anchor", ...(e ? { e } : {}), src: "own", from: "contents" };
  });
}
