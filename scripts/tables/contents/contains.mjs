// Single tables brief §8.2 (milestone 6): the features that can be named with what is inside them. `one` is the anchor's word in the sentence ("everything in a ‹pass›"); `contains` lists the child
// features with their weights, in the order the groups are shown. tags.mjs copies both onto the feature rows of tags.json. A child is named by its own module (its default main setting), except a
// settlement, which is named in the anchor's setting. Urban features (inn, defence, faith …) are kinds of the urban modules. Which children a culture or an era has is the engines' business: a child
// with no live kind there is never drawn (packages/core/src/contents/engine.ts).

/** The ways through, most places have them. */
const WAYS = { road: 9, drove: 4, trade: 3, rail: 3 };
/** What people build in open country. */
const BUILT = { inn: 8, tavern: 4, wayhouse: 3, defence: 6, "building-works": 5, faith: 4 };
const MARKS = { "monument-stone": 4, cross: 3, sacred: 3 };
const SETTLED = { settlement: 9 };

export const CONTAINS = {
  // ── Heights ──
  range: { one: "mountain range", contains: { peak: 12, pass: 11, ridge: 7, gorge: 5, valley: 6, ice: 4, tarn: 5, falls: 4, cave: 4, road: 6, drove: 3, rail: 2, defence: 5, faith: 3, sacred: 3, inn: 5, wayhouse: 4, ...SETTLED } },
  peak: { one: "peak", contains: { ridge: 9, gorge: 5, ice: 5, tarn: 7, falls: 7, spring: 5, stream: 7, cave: 8, track: 7, pilgrim: 3, defence: 6, "monument-stone": 7, cross: 4, sacred: 5, faith: 4, wayhouse: 5, settlement: 5 } },
  ridge: { one: "ridge", contains: { peak: 6, pass: 6, tarn: 4, stream: 6, spring: 4, cave: 5, grove: 5, track: 7, drove: 5, road: 5, defence: 7, "monument-stone": 7, tomb: 4, cross: 4, farm: 3, inn: 5, settlement: 6 } },
  pass: { one: "pass", contains: { peak: 5, tarn: 4, falls: 9, stream: 7, cave: 4, track: 6, drove: 6, road: 9, trade: 4, rail: 2, crossing: 9, inn: 11, wayhouse: 7, defence: 9, sacred: 4, faith: 3, "monument-stone": 5, settlement: 10 } },
  hill: { one: "hill", contains: { ridge: 4, combe: 6, grove: 7, spring: 6, stream: 6, cave: 3, field: 5, common: 3, farm: 5, track: 6, road: 6, defence: 8, "monument-stone": 6, tomb: 5, cross: 3, faith: 4, sacred: 3, inn: 6, settlement: 8 } },
  // ── Low ground ──
  valley: { one: "valley", contains: { hill: 5, combe: 5, grove: 6, river: 8, falls: 4, pool: 4, meadow: 6, field: 5, farm: 6, ...WAYS, crossing: 8, "building-works": 6, defence: 4, faith: 5, inn: 7, tavern: 4, settlement: 11 } },
  gorge: { one: "gorge", contains: { cliff: 4, cave: 8, falls: 9, river: 7, pool: 5, spring: 4, grove: 3, track: 7, road: 5, rail: 3, crossing: 11, defence: 6, "building-works": 5, sacred: 4, inn: 4, wayhouse: 4, settlement: 6 } },
  combe: { one: "combe", contains: { stream: 8, spring: 7, pool: 4, grove: 7, meadow: 5, field: 5, farm: 8, track: 7, drove: 4, crossing: 4, "building-works": 5, faith: 3, "monument-stone": 4, inn: 4, settlement: 7 } },
  ravine: { one: "ravine", contains: { cave: 8, falls: 8, stream: 9, pool: 6, spring: 5, grove: 6, track: 8, crossing: 9, "building-works": 4, defence: 4, "monument-stone": 3, sacred: 3, settlement: 4 } },
  cave: { one: "cave", contains: { pool: 9, stream: 7, spring: 6, falls: 5, track: 6, defence: 5, tomb: 6, "monument-stone": 6, sacred: 6 } },
  // ── Woods ──
  forest: { one: "forest", contains: { grove: 9, clearing: 9, tree: 6, hill: 4, stream: 7, spring: 3, pool: 6, ride: 8, road: 5, drove: 3, defence: 5, residence: 3, faith: 3, ...MARKS, inn: 6, tavern: 3, settlement: 9 } },
  grove: { one: "grove", contains: { clearing: 9, tree: 11, pool: 6, spring: 7, stream: 6, ride: 7, track: 5, "monument-stone": 6, tomb: 3, sacred: 6, farm: 4 } },
  // ── Dry country ──
  desert: { one: "desert", contains: { dune: 9, rock: 8, canyon: 8, oasis: 12, "building-water": 5, route: 9, trade: 6, defence: 6, tomb: 4, landmark: 5, faith: 3, sacred: 3, wayhouse: 7, inn: 4, settlement: 9 } },
  canyon: { one: "canyon", contains: { rock: 9, cave: 8, stream: 6, falls: 4, spring: 6, oasis: 5, route: 8, crossing: 6, defence: 6, tomb: 4, sacred: 4, landmark: 4, wayhouse: 5, settlement: 7 } },
  oasis: { one: "oasis", contains: { pool: 8, grove: 7, "building-water": 10, field: 5, route: 8, trade: 5, defence: 6, faith: 5, sacred: 3, tomb: 4, inn: 6, wayhouse: 8, settlement: 9 } },
  // ── Open country ──
  moor: { one: "moor", contains: { hill: 9, bog: 8, clough: 6, stream: 8, pool: 6, stone: 9, tomb: 4, cross: 4, track: 8, drove: 5, road: 5, defence: 3, "building-works": 3, farm: 4, inn: 6, settlement: 7 } },
  heath: { one: "heath", contains: { hill: 6, grove: 6, pool: 6, stream: 5, common: 5, track: 8, road: 7, drove: 5, "monument-stone": 6, tomb: 6, cross: 4, moot: 4, "building-works": 4, farm: 5, inn: 7, settlement: 7 } },
  plain: { one: "plain", contains: { hill: 4, river: 8, lake: 6, spring: 5, meadow: 6, grove: 4, farm: 5, landmark: 7, tomb: 5, "monument-stone": 4, track: 7, ...WAYS, crossing: 5, defence: 5, inn: 5, wayhouse: 4, settlement: 10 } },
  down: { one: "down", contains: { combe: 7, grove: 6, spring: 5, meadow: 6, field: 4, farm: 6, track: 7, drove: 7, road: 5, defence: 5, tomb: 7, "monument-stone": 6, "building-works": 4, inn: 6, settlement: 8 } },
  vale: { one: "vale", contains: { hill: 5, grove: 6, river: 8, pool: 3, meadow: 7, field: 6, farm: 7, ...WAYS, crossing: 7, "building-works": 6, residence: 4, faith: 5, inn: 6, tavern: 4, settlement: 11 } },
  // ── Wet country ──
  marsh: { one: "marsh", contains: { reed: 7, water: 8, channel: 9, isle: 9, causeway: 9, stream: 4, field: 4, drove: 4, crossing: 6, "building-works": 5, defence: 4, faith: 4, sacred: 2, inn: 5, tavern: 3, settlement: 9 } },
  bog: { one: "bog", contains: { reed: 5, water: 8, stream: 7, isle: 6, causeway: 8, track: 7, "monument-stone": 7, tomb: 5, cross: 4, sacred: 3, farm: 3, settlement: 5 } },
  swamp: { one: "swamp", contains: { reed: 6, water: 9, channel: 9, isle: 9, causeway: 7, tree: 4, crossing: 5, defence: 4, tomb: 3, sacred: 4, wayhouse: 3, settlement: 8 } },
  delta: { one: "delta", contains: { marsh: 9, reed: 6, channel: 10, isle: 9, water: 5, beach: 4, causeway: 5, crossing: 5, trade: 4, defence: 4, maritime: 4, faith: 4, inn: 4, settlement: 10 } },
  // ── Fresh water ──
  river: { one: "river", contains: { falls: 7, pool: 7, stream: 6, riverland: 10, gorge: 4, isle: 5, meadow: 5, cut: 4, road: 4, crossing: 13, "building-works": 8, defence: 5, faith: 4, inn: 7, tavern: 4, settlement: 11 } },
  stream: { one: "stream", contains: { spring: 9, falls: 7, pool: 9, riverland: 7, combe: 4, meadow: 6, grove: 5, track: 5, crossing: 11, "building-works": 8, farm: 6, "monument-stone": 3, inn: 4, settlement: 7 } },
  lake: { one: "lake", contains: { isle: 10, river: 6, stream: 6, bay: 5, headland: 6, beach: 5, reed: 5, grove: 4, road: 5, crossing: 5, defence: 6, residence: 3, faith: 4, sacred: 3, inn: 6, tavern: 3, settlement: 10 } },
  // ── The coast and the sea ──
  coast: { one: "stretch of coast", contains: { headland: 10, cliff: 8, bay: 8, cove: 8, beach: 8, island: 5, reef: 4, road: 4, defence: 6, maritime: 7, faith: 3, inn: 5, tavern: 5, settlement: 10 } },
  headland: { one: "headland", contains: { cliff: 9, cove: 9, beach: 6, cave: 5, reef: 6, spring: 3, track: 6, defence: 8, maritime: 10, "monument-stone": 5, tomb: 3, cross: 3, faith: 4, farm: 3, inn: 4, settlement: 6 } },
  bay: { one: "bay", contains: { headland: 9, cliff: 5, cove: 7, beach: 9, island: 6, bank: 5, reef: 5, channel: 4, roads: 5, river: 3, defence: 5, maritime: 7, inn: 5, tavern: 6, settlement: 10 } },
  cove: { one: "cove", contains: { cliff: 9, beach: 9, cave: 9, reef: 6, stream: 6, spring: 4, track: 7, defence: 4, maritime: 5, "monument-stone": 3, cross: 2, tavern: 7, inn: 5, settlement: 7 } },
  island: { one: "island", contains: { hill: 7, headland: 8, cliff: 6, cove: 8, beach: 7, bay: 5, stream: 4, spring: 4, grove: 4, road: 4, defence: 6, maritime: 6, "monument-stone": 4, faith: 4, sacred: 3, inn: 3, tavern: 5, settlement: 10 } },
  inlet: { one: "inlet", contains: { headland: 8, cliff: 5, cove: 7, beach: 5, island: 7, falls: 5, river: 5, channel: 5, roads: 4, crossing: 3, defence: 6, maritime: 5, inn: 4, tavern: 4, settlement: 9 } },
  sea: { one: "sea", contains: { bay: 9, strait: 8, inlet: 5, island: 12, coast: 6, headland: 6, bank: 6, reef: 6, deep: 5, race: 5, channel: 4, roads: 3, maritime: 5 } },
  strait: { one: "strait", contains: { headland: 9, island: 9, bay: 5, cliff: 5, bank: 7, reef: 7, deep: 3, race: 9, channel: 6, roads: 5, defence: 6, maritime: 8, tavern: 3, settlement: 7 } },
  ocean: { one: "ocean", contains: { sea: 10, bay: 6, strait: 7, island: 12, bank: 5, reef: 6, deep: 8, race: 7, maritime: 3 } },
  // ── Lands ──
  country: { one: "countryside", contains: { hill: 7, valley: 7, forest: 7, river: 8, heath: 4, meadow: 4, farm: 5, ...WAYS, crossing: 4, residence: 4, defence: 5, faith: 4, inn: 5, tavern: 3, parish: 5, settlement: 11 } },
  shire: { one: "shire", contains: { hill: 6, valley: 6, forest: 7, river: 8, moor: 3, parish: 10, road: 8, rail: 3, crossing: 4, residence: 5, defence: 5, faith: 4, moot: 4, inn: 5, settlement: 11 } },
  march: { one: "march", contains: { range: 5, hill: 6, pass: 5, forest: 7, river: 7, moor: 4, military: 6, road: 6, crossing: 5, defence: 13, moot: 3, "monument-stone": 3, wayhouse: 4, inn: 4, settlement: 10 } },
  province: { one: "province", contains: { range: 6, valley: 5, forest: 7, river: 8, lake: 4, plain: 5, shire: 7, trade: 6, road: 7, military: 3, rail: 3, residence: 4, defence: 5, faith: 3, settlement: 12 } },
  parish: { one: "parish", contains: { hill: 5, grove: 6, stream: 7, field: 9, common: 7, enclosure: 6, farm: 9, road: 7, crossing: 4, "building-works": 6, faith: 8, moot: 3, cross: 3, inn: 6, tavern: 5, settlement: 8 } },
  // ── Space ──
  star: { one: "star system", contains: { world: 12, orbit: 9, station: 9, space: 8 } },
  world: { one: "planet", contains: { range: 8, desert: 7, plain: 6, forest: 6, canyon: 5, ocean: 7, sea: 8, island: 5, orbit: 6, station: 6, settlement: 9 } },
  nebula: { one: "nebula", contains: { star: 11, world: 6, expanse: 6, station: 7, space: 7 } },
  expanse: { one: "reach of deep space", contains: { star: 10, nebula: 9, world: 5, station: 7, space: 8 } },
};
