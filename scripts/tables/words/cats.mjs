// Single tables brief §4.1 (M1): the word categories (a hierarchy) and the first-pass rule that files each old pool under one.
// A pool name stays a working alias (§4.2): `pool` on every word row names the pools it is in, so the draw is unchanged.
// The categories are coarse by design; milestone 5 refines them as shapes are rewritten from pool names to categories.

/** Category → parent. A slot names a category; a category reads its own words and its children's. */
export const CATEGORIES = {
  word: null,
  animal: "word", wild: "animal", beast: "wild", bird: "wild", creature: "wild", monster: "animal", livestock: "animal",
  plant: "word", tree: "plant", flora: "plant", crop: "plant",
  colour: "word", metal: "word", stone: "word", material: "word", substance: "word",
  quality: "word", number: "word", ordinal: "number", direction: "word",
  person: "word", folk: "person", owner: "person", figure: "person", kin: "person",
  holy: "word", deity: "holy", sacred: "holy",
  generic: "word", "water generic": "generic", "land generic": "generic", "built generic": "generic", "route generic": "generic",
  thing: "word", object: "thing", goods: "thing", building: "thing", craft: "thing",
  work: "word", verb: "work", trade: "work",
  time: "word", season: "time", weather: "word", body: "word", event: "word",
  money: "word", coin: "money",
  place: "word", feature: "word",
  fixed: "word",
  region: "word",
};

/** First match wins. Rules read the pool name; a name after a colon is the pool's kind (routeFixed:road). */
const RULES = [
  [/Fixed(:|$)|^eventFixed|Fixed$/, "fixed"],
  [/Colour$/, "colour"],
  [/Metal$|^coinMetal$/, "metal"],
  [/^dsrStone$|^stoneFolk$|Stone$/, "stone"],
  [/Tree$|^treeFunc$/, "tree"],
  [/Flora$|Flower$|^cycleElement$/, "flora"],
  [/Crop|^lifeways/, "crop"],
  [/Beast$|Animal$|^innCreature$|^figureBeast$|^cycleAnimal$|^castleBird$|^cultureDivineAnimal$|^mythBeast$/, "beast"],
  [/Creature$|^seaCreature$|^lakeCreature$/, "creature"],
  [/Monster$/, "monster"],
  [/Number$|^bodyNumber$|^depthNumber$/, "number"],
  [/^sunOrdinal$|^dayNumber$/, "ordinal"],
  [/^direction|Direction/, "direction"],
  [/Season|^seasonWord$|^chronicleSeason$|^dayElement$|^dayWork$|^dsrDays$|^extraDays$/, "season"],
  [/Weather|^weatherAdj$/, "weather"],
  [/Quality$|Qual$|Adj$|^narrowsWord$|^lengthAdj$|^welcomePhrase$|^auspicious$/, "quality"],
  [/Virtue$|^thingTemper$|^thingMood$|^explorerMood$|^thingFate$/, "quality"],
  [/Owner$|^fstOwner$|^follyOwner$/, "owner"],
  [/Figure$|^skyFigure$|^streetFigure$|^leapWho$|^thingAgent$|^sageWord$|^scholarGroup$/, "figure"],
  [/Folk$|^coveFolk$|^hfFolk$|^travellers$|^stoneFolk$|^folkUncanny$|^migrationNoun$/, "folk"],
  [/Kin$|^skyKin$|^divineKin$|^kinCurrent$/, "kin"],
  [/^divine|^pantheon|^deity|^sacred|^oracle|^holySite|^holyWell/, "sacred"],
  [/Person$|^innPerson$/, "person"],
  [/Work$|^wildWork$|Trade$|^gatTrade$|^streetTrades$|Trades$/, "trade"],
  [/Verb$|^divineVerb$|^deedVerb$/, "verb"],
  [/^coin|^money|^paperWord$|^tokenWord$|^unitWord$|^earlyMoney$|^goodsMoney$|^sfMoney$/, "coin"],
  [/Goods$|^routeGoods$|^coastGoods$|^spaceGoods$|^streetGoods$|^dsrGoods$|^bookTreasure$/, "goods"],
  [/Material$|^statueMaterial$|^routeMaterial$/, "material"],
  [/Substance$|^cosmoSubstance$|^euphemism$|^dsrStuff$/, "substance"],
  [/Object$|^warObject$|^thingObject$|^innItem$|^sfRelic$|^rebelGarment$|^bookSubject$/, "object"],
  [/^routeLandform$|^wildShape$|^rangeBody$|^shoreShape$|^lakeShape$|^lakeFuse$|^wildFuse$|^mythFuse$|^stackGroup$|^pitWord$|^wetNoun$|^fstNoun$|^iceWord$|RiverWord$|^dsrOasisWord$|^oasisNoun$|^oasisAnchor$|Pond$/, "land generic"],
  [/^route|^junctionWord$/, "route generic"],
  [/^comp|Landmark$|^buildingWord|^houseWord|^monumentWord|^streetWord|^alleyWord|^squareWord|^marketWord|^districtWord|^sfMonumentWord|^steampunkMonument$|^mainStreet$|^planned$|^alleyDialect$/, "built generic"],
  [/^sea|^ocean|^boatWord$|^swallowWord$|^gateWord$|^endWord$|^mariaWord$|^hyper|^depthBand$|^gatTrade$|^devilFeature$/, "water generic"],
  [/^sky|^heaven|^festNoun$|^festBlessing$/, "time"],
  [/^body|^thingBodyPart$/, "body"],
  [/^battle|^disaster$|^collapseNoun$|^crisisNoun$|^eraNoun$|^metalAge$|^eastEraWord$|^monumentEvent$|^monumentFallen$|^chronicle|^yearThing$|^deedTarget$/, "event"],
  [/^hf/, "word"],
  [/^n[A-Z]|^nb[A-Z]/, "generic"],
];

/** The category of a pool, by its name. */
export function catOfPool(pool) {
  for (const [re, cat] of RULES) if (re.test(pool)) return cat;
  return "word";
}
