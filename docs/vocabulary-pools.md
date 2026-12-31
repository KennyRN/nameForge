# Vocabulary pools

Every pool in `scripts/tables/source/settlement-vocab.json` (a source file: `npm run tables` turns the pools into rows of `src/data/tables/words.json`, which the plugin reads): what it holds, the tags its entries use and the modules that read it. Modules read pools through `src/settlement/vocab.ts`, so a vocabulary pack (a `type: vocabulary` note, route names brief §3.3) extends every module that reads the pool. Each brief that adds a pool or a reader adds a row or a module here.

## Entry keys

| Key | Meaning | Default |
|---|---|---|
| `w` | the word as it appears in a name | required |
| `x` | weight | 1 |
| `t` | tone tags: grand, plain, grim, light, strange | none |
| `e` | era codes: AN, MD, EM, ST, MO, NF, IS | all eras |
| `c` | culture keys, the groups `british` and `christian`, or `!key` to exclude | all cultures |
| `h` | true: fantastic only; false: realistic only | both |
| `pl` | plural, where `pluralOf` would be wrong | – |
| `r` | region codes (COR … NSI) where the entry is used; read for the British cultures only | all regions |
| `rx` | region multipliers for the British cultures, e.g. `{"NTH": 3}` | ×1 |
| `rt` | a region tag (route names §4.4, on fixed whole route names; seas and coasts §3.3, on pool words such as the boat `Coble`) | – |
| `bt` | a biome tag (seas and coasts §3.4): the chosen biome multiplies the word (`ice`, `dry`, `warm`, `cliff`, `upland`, `tropic`, `fjord`, `sand`, `lowWater`) | ×1 |
| `th` | themes: rural, urban, maritime, road, magical; the inn and building settings multiply them (other modules ignore them); pack lines add them as ` [maritime]` | none |
| `g` | the gender a divine figure or kin word is for: m, f or n (neither); unmarked reads as n; read by deities and sacred places | n |
| `fn` | the district functions a fixed district name serves (`any`: every function) | – |
| `v` | value tiers the entry fits: `h` high (gold), `m` middle (silver), `l` low (copper and small change); read by money and coins only (pack lines add them in the round brackets, `(h, grim)`) | all three |
| `loan` | the familiar English loanword for a translated coin name (`Little Flower` → `Florin`); money and coins only (pack lines add it in square brackets, `- Little Flower [Florin] (h)`) | – |
| `fx` | the fixed row of money shapes an entry belongs to (`siege`, `sf-scrip`…); an entry without `fx` is a culture's own name | – |
| `ts` | a fraction word's move along the tiers: 1 lowers one step (Half, Quarter, Third), -1 raises one (Double) | – |

Vocabulary pack headings can narrow by culture, era and region in any order: `## alleyDialect · SLO`.

A pool's `cultureExtra` adds words for one culture at ×3 (a word already in the pool is tripled).

**Groups.** `british`: anglo-saxon, celtic, norman-british. `christian`: anglo-saxon, celtic, norman-british, slavic, french, iberian, and greek-byzantine and roman from the medieval era on.

**Money-only cultures.** `french`, `dutch`, `iberian` and `american` are listed in `cultures` and flagged in `moneyOnly`: vocabulary packs can tag them (`## moneyFixed:coin · french`), but no other module's culture menu offers them.

## Pools

| Pool | Holds | Tags used | Read by |
|---|---|---|---|
| `direction` | compass points for "‹direction› Road" (diagonals ×0.2) | x | route names, streets and districts, buildings and landmarks, seas and coasts |
| `directionAdj` | Northern, Southern, Eastern, Western | – | route names, streets and districts, inns and taverns, buildings and landmarks, seas and coasts, hills and valleys, lands and territories, stars and space |
| `travellers` | plural travellers for "‹travellers›' Way" | x, t, c, e | route names, streets and districts, inns and taverns |
| `routeFeature` | earthworks and markers for "‹feature› Way" | x | route names |
| `routeMaterial` | road surfaces for "‹material› Street" | x, e | route names |
| `routeLandform` | country a road crosses, for "‹landform› Way" | c | route names |
| `routeGoods` | goods carried on a route ("Salt Way", "Amber Road"), with each culture's extra goods | x, e, cultureExtra | route names, streets and districts |
| `holySite` | a holy destination, read as "the ‹site›" | x, c | route names, streets and districts, inns and taverns, buildings and landmarks |
| `holySitePl` | plural holy sites for "Road of the ‹number› ‹sites›" | c | route names |
| `dayNumber` | day counts for "‹n› Days Road" | – | route names |
| `jFeature` | Japanese road features ("Western Mountain Road") | x, c | route names |
| `romanRoadNomen` | Roman family adjectives for "‹nomen› Way" | c | route names, buildings and landmarks |
| `spaceGoods` | cargoes for "‹goods› Run" | x | route names, stars and space |
| `skyPath` | Polynesian sky and sea signs for "‹sign› Path" | c | route names, seas and lakes |
| `routeFixed:road` | whole road names | x, e, c, rt | route names |
| `routeFixed:trade` | whole trade-route names | x, e, c | route names |
| `routeFixed:pilgrim` | whole pilgrim and holy road names (never for Polynesian or Andean) | t, e, c, rt | route names |
| `routeFixed:military` | whole military road names | e, c, rt | route names |
| `routeFixed:drove` | whole drove and track names | t, e, c, rt | route names |
| `routeFixed:sea` | whole sea-route names | t, e, c | route names |
| `routeFixed:rail` | whole railway and canal names (none built in) | – | route names |
| `routeFixed:motor` | whole modern road names (none built in) | – | route names |
| `routeFixed:space` | whole space-lane names ("The Long Haul") | t | route names |
| `compWater` | water components: Well, Spring, Fountain | x, e, c | streets and districts, inns and taverns, buildings and landmarks |
| `compCrossing` | crossings: Bridge, Ford, Ferry | x, t, e | streets and districts, inns and taverns, buildings and landmarks |
| `compMill` | mills and works: Mill, Kiln, Foundry | x, e | streets and districts, inns and taverns, buildings and landmarks |
| `compStorage` | storage: Granary, Barn, Warehouse | c, e | streets and districts, inns and taverns, buildings and landmarks |
| `compMarket` | trade buildings: Market, Cross, Exchange | x, c, e | streets and districts, inns and taverns, buildings and landmarks |
| `compDefence` | defences: Gate, Wall, Castle | x, e | streets and districts, inns and taverns, buildings and landmarks |
| `compFaith` | faith buildings (christian words for christian cultures only) | x, c | streets and districts, inns and taverns, buildings and landmarks |
| `compRule` | government: Court, Mint, Moot Hill | c, e | streets and districts, inns and taverns, buildings and landmarks |
| `compWaterside` | waterside: Dock, Quay, Staithe | e, r | streets and districts, inns and taverns, buildings and landmarks |
| `compTravel` | travel: Inn, Post House, Station | x, c, e | streets and districts, inns and taverns, buildings and landmarks |
| `compLearning` | learning: Library, School, Museum | e | streets and districts, inns and taverns, buildings and landmarks |
| `compDeath` | burial and execution places | t, e | streets and districts, inns and taverns, buildings and landmarks |
| `compPublic` | public spaces: Green, Gardens, Park | x, c, e | streets and districts, inns and taverns, buildings and landmarks |
| `compSteampunk` | steampunk components (fantastic, steam age) | e, h | streets and districts, inns and taverns, buildings and landmarks |
| `compSciFi` | sci-fi components: Hub, Spoke, Airlock | t, e | streets and districts, inns and taverns, buildings and landmarks |
| `streetWord` | street words: Street, Lane, Row, Gate | x, e, c, rx | streets and districts |
| `alleyWord` | alley words: Alley, Court, Yard | x | streets and districts |
| `planned` | planned-street words: Terrace, Crescent, Grove | x, e | streets and districts |
| `alleyDialect` | British regional alley words: Wynd, Chare, Twitten | r | streets and districts |
| `mainStreet` | whole main-street names: High Street, Middle Street | x, c, e, r | streets and districts |
| `streetTrades` | plural trades: Butchers, Weavers (singular drops the -s) | x, c, e, h | streets and districts, inns and taverns, buildings and landmarks, events and eras |
| `streetGoods` | goods for streets and markets: Corn, Silver (plus routeGoods' culture extras ×2) | x, e | streets and districts, inns and taverns, buildings and landmarks, events and eras |
| `streetFigure` | figures for King's Street, Bishop's Lane | x, c, e | streets and districts, inns and taverns, buildings and landmarks |
| `streetTree` | trees for planned streets: Laburnum Grove | e | streets and districts |
| `commemorative` | commemorative words: Jubilee, Victory, Station | x, t, e | streets and districts |
| `streetSteampunk` | whole steampunk street names: Lamplight Row | t, e, h | streets and districts |
| `streetFixed` | whole street names: Back Lane, Shambles | x, t, e, c | streets and districts |
| `squareWord` | square words: Square, Place, Green | x, c, e | streets and districts |
| `marketWord` | market words: Market, Exchange, Hall | x, c | streets and districts |
| `squareFixed` | whole square and market names: Market Square, Caravan Court | x, c, e, h | streets and districts |
| `districtWord` | district words: Quarter, Ward, End | x, t, e, c | streets and districts |
| `districtFixed` | whole district names: Old Town, Castle Town | x, t, e, c, fn | streets and districts |
| `innCreature` | creatures added to GN beast, bird, fish and heraldicBeast for inn signs | t, th | inns and taverns |
| `innPerson` | sign people: the Jester, the Goose Girl | x, t, c, h, th | inns and taverns |
| `innItem` | items added to GN emblem items for inn signs | e, h, th | inns and taverns |
| `innDescription` | sign adjectives: Black, Jolly, Prancing | x, t | inns and taverns |
| `innNumber` | sign numbers: Two ×5 … Nine | x | inns and taverns |
| `innFeature` | creature parts: Head, Antlers | x | inns and taverns |
| `innHome` | creature homes: Den, Nest | – | inns and taverns |
| `innWorn` | "in Armour", "in Boots" | – | inns and taverns |
| `innLocation` | sign locations: the Old Bridge (plus SD components ×0.3) | t, th | inns and taverns |
| `innFable` | whole signs: Fox and Grapes, Rose and Crown | t, e, c, rx, th | inns and taverns |
| `houseWord:inn` | house words for inns: Inn, Hostelry, Guest Hall | x, e, c, r | inns and taverns |
| `houseWord:tavern` | house words for taverns: Tavern, Alehouse, Mead Hall | x, e, c, r | inns and taverns |
| `houseWord:eating` | house words for eating houses: Cookshop, Tea House, Café | e, c | inns and taverns |
| `houseWord:wayhouse` | house words for way stations: Post House, Caravan Court | e, c | inns and taverns |
| `houseWord:rest` | house words for rest houses: Rest House, Hostel, Hospice | e, c | inns and taverns |
| `houseWord:club` | house words for clubs and hotels: Club, Music Hall | x, e, c | inns and taverns |
| `houseWord:bar` | house words for bars: Bar, Lounge, Canteen | x, e, c | inns and taverns |
| `auspicious` | Chinese and Korean auspicious phrases: Lasting Peace | x, c | inns and taverns, buildings and landmarks |
| `welcomePhrase` | Chinese welcome phrases: Welcome Guests | x, c | inns and taverns |
| `eastNature` | East Asian nature anchors: Pine Wind, Plum Blossom | c | inns and taverns, buildings and landmarks |
| `oasisAnchor` | Arabic and Persian anchors: Two Stars, Seven Wells | c | inns and taverns, buildings and landmarks |
| `indianAnchor` | Indian anchors: Lotus, Banyan | x, c | inns and taverns, buildings and landmarks |
| `buildingWord:defence` | building words for defences: Castle, Keep, Peel Tower | x, e, c, r | buildings and landmarks |
| `buildingWord:residence` | building words for halls and palaces: Hall, Manor, Felt Palace | x, e, c, th | buildings and landmarks |
| `buildingWord:faith` | building words for houses of faith (christian words for christian cultures only) | x, e, c | buildings and landmarks |
| `buildingWord:civic` | building words for civic buildings: Guildhall, Moot Hall, Corn Exchange | x, e, c, th | buildings and landmarks |
| `buildingWord:crossing` | building words for crossings: Bridge, Ford, Causeway | x, t, e, c | buildings and landmarks |
| `buildingWord:water` | building words for water: Well, Spring, Conduit | x, e, c | buildings and landmarks |
| `buildingWord:works` | building words for works: Mill, Forge, Pithead | x, e | buildings and landmarks |
| `buildingWord:learning` | building words for learning and healing: School, Library, Infirmary | x, e, c | buildings and landmarks |
| `buildingWord:confinement` | building words for gaols: Gaol, Lock-up, Tolbooth | x, t, e, c, h, rx | buildings and landmarks |
| `buildingWord:maritime` | building words for lights: Lighthouse, Light, Daymark | x, e | buildings and landmarks |
| `buildingFixed:defence` | whole defence names: Drum Tower, Bell Tower; the `{fixed}` shape's weight is the sum of their x | x, t, e, c | buildings and landmarks |
| `buildingFixed:residence` | whole residence names: Hill Enclosure; the `{fixed}` shape's weight is the sum of their x | x, t, e, c | buildings and landmarks |
| `buildingFixed:faith` | whole faith names (empty: for packs); the `{fixed}` shape's weight is the sum of their x | x, t, e, c | buildings and landmarks |
| `buildingFixed:civic` | whole civic names: Exhibition Palace; the `{fixed}` shape's weight is the sum of their x | x, t, e, c | buildings and landmarks |
| `buildingFixed:crossing` | whole crossing names: Devil's Bridge; the `{fixed}` shape's weight is the sum of their x | x, t, e, c | buildings and landmarks |
| `buildingFixed:water` | whole water names: Wishing Well; the `{fixed}` shape's weight is the sum of their x | x, t, e, c | buildings and landmarks |
| `buildingFixed:works` | whole works names (empty: for packs); the `{fixed}` shape's weight is the sum of their x | x, t, e, c | buildings and landmarks |
| `buildingFixed:learning` | whole learning names (empty: for packs); the `{fixed}` shape's weight is the sum of their x | x, t, e, c | buildings and landmarks |
| `buildingFixed:confinement` | whole confinement names (empty: for packs); the `{fixed}` shape's weight is the sum of their x | x, t, e, c | buildings and landmarks |
| `buildingFixed:maritime` | whole maritime names (empty: for packs); the `{fixed}` shape's weight is the sum of their x | x, t, e, c | buildings and landmarks |
| `buildingQual` | building qualifiers: Old, Grey, King's | x, t | buildings and landmarks |
| `follyOwner` | folly builders: Sir {surname}, Mad {surname} | x, t | buildings and landmarks |
| `monumentWord:cross` | monument words for crosses: Cross, High Cross, Mercat Cross | x, e, c, r, rx, t | monuments and statues |
| `monumentWord:column` | monument words for columns: Column, Pillar, Victory Column | x, e, t | monuments and statues |
| `monumentWord:obelisk` | monument words for obelisks: Obelisk, Needle | x, e | monuments and statues |
| `monumentWord:arch` | monument words for arches: Arch, Gateway, Triumphal Arch | x, e, c, t | monuments and statues |
| `monumentWord:statue` | monument words for statues: Statue, Equestrian Statue, Colossus | x, e, t | monuments and statues |
| `monumentWord:stone` | monument words for standing stones: Standing Stone, Rune Stone, Stele | x, e, c, t, rx | monuments and statues |
| `monumentWord:tomb` | monument words for tombs and mounds: Barrow, Cairn, Mausoleum | x, e, c, rx | monuments and statues |
| `monumentWord:memorial` | monument words for memorials: Memorial, Cenotaph, Clock Tower | x, e, c, t | monuments and statues |
| `monumentWord:folly` | monument words for follies: Folly, Tower, Grotto | x, c | monuments and statues |
| `monumentFixed:cross` | whole cross names: Market Cross, Mercat Cross; the `{fixed}` shape's weight is the sum of their x | x, t, e, c, r | monuments and statues |
| `monumentFixed:column` | whole column names: the Monument; the `{fixed}` shape's weight is the sum of their x | x, e | monuments and statues |
| `monumentFixed:statue` | whole statue names: the Fisherman, the Miner; the `{fixed}` shape's weight is the sum of their x | x, t, e, th | monuments and statues |
| `monumentFixed:stone` | whole stone names: Long Stone, Hoar Stone; the `{fixed}` shape's weight is the sum of their x | x, t, e, c, rx | monuments and statues |
| `monumentFixed:folly` | whole folly names: Sham Castle, the Pepperpot; the `{fixed}` shape's weight is the sum of their x | x, t, e, c | monuments and statues |
| `monumentFixed:figure` | whole hill-figure names: the Long Man, Troy Town; the `{fixed}` shape's weight is the sum of their x | x, t | monuments and statues |
| `monumentQual` | monument qualifiers: Old, Leaning, Weeping | x, t, e, c | monuments and statues |
| `monumentEvent` | events monuments commemorate: Victory, Jubilee, Great Fire | x, t, e, th | monuments and statues |
| `monumentFallen` | those a memorial remembers: Fallen, Drowned, Miners | x, t, e, th | monuments and statues |
| `monumentVirtue` | virtues a garden temple is dedicated to: Concord, Friendship | x | monuments and statues |
| `statueMaterial` | statue materials: Stone, Bronze, Marble | x, t, e | monuments and statues |
| `stoneFolk` | what a stone circle is called: Maidens, Sisters, Pipers | x, t, e, c | monuments and statues |
| `figureColour` | hill-figure colours: White, Red, Black | x, t | monuments and statues |
| `figureBeast` | hill-figure beasts: Horse, Stag, Dragon | x | monuments and statues |
| `junctionWord` | words for the junctions around a monument: Roundabout, Circus, Corner | x, e, th | monuments and statues; streets and districts |
| `steampunkMonument` | steampunk monuments: Clockwork Colossus, Great Orrery | x, e, h | monuments and statues |
| `sfMonumentWord` | sci-fi monument words: Monument, Stone, Marker | x | monuments and statues |
| `sfRelic` | sci-fi relics: Old Lander, First Rover | x | monuments and statues |
| `holyWellPrefix` | holy well names: Lady, Saint {holy} | x, c | buildings and landmarks |
| `steampunkLandmark` | steampunk landmarks: Aether Spire, Clockwork Tower | e, h | buildings and landmarks |
| `sciFiLandmark` | sci-fi landmarks: Arcology, Sky Elevator | e | buildings and landmarks |
| `eastVirtue` | East Asian virtue names: Clear Brightness, Listening Pines | c | buildings and landmarks |
| `castleBird` | Japanese castle birds: Egret, Heron | c | buildings and landmarks |
| `indianPalaceWord` | Indian palace words: Mirrors, Peacock | c | buildings and landmarks |
| `oasisNoun` | Arabic and Persian palace words: Fountains, Nightingales | c | buildings and landmarks |
| `warObject` | war causes: Salt Wells, Broken Oath, Stolen Bride | t | events and eras |
| `warAnimal` | light war animals: Goose War | t | events and eras |
| `battleSite` | battle sites: Ford, Bridge, Moor | x | events and eras |
| `rebelGarment` | rising garments: Ribbon, Cockade | – | events and eras |
| `disaster` | disasters: Fire, Plague, Locusts | x, c | events and eras |
| `collapseNoun` | collapses: Fall, Sundering, Drowning | t | events and eras |
| `crisisNoun` | crises: Troubles, Interregnum, Anarchy | t | events and eras |
| `migrationNoun` | migrations: Long Walk, Exodus, Landing | t | events and eras |
| `eraNoun` | era nouns (WR §9.2 pools, steam age, modern and sci-fi) | x, e, h | events and eras |
| `metalAge` | metal ages: Silver, Lead, Steel | t, e | events and eras |
| `eastEraWord` | East Asian era names: Great Peace, Bright Rule | x, c | events and eras |
| `cycleElement` | the five elements of the year cycle | c | events and eras |
| `cycleAnimal` | the twelve animals of the year cycle | c | events and eras |
| `yearThing` | years named for a thing: Comet, Two Moons | c | events and eras |
| `sunOrdinal` | Aztec and Maya sun ordinals: Sixth (Fifth ×0.3) | x, c | events and eras |
| `chronicleSeason` | seasons: Harvest, Midwinter | – | events and eras |
| `eventFixed:war` | whole war names: Gate Wars, Brothers' War; the fixed shape's weight is the brief's | t, e, c | events and eras |
| `eventFixed:battle` | whole battle names (empty: for packs); the fixed shape's weight is the brief's | t, e, c | events and eras |
| `eventFixed:rebellion` | whole rebellion names (empty: for packs); the fixed shape's weight is the brief's | t, e, c | events and eras |
| `eventFixed:treaty` | whole treaty names (empty: for packs); the fixed shape's weight is the brief's | t, e, c | events and eras |
| `eventFixed:crisis` | whole crisis names (empty: for packs); the fixed shape's weight is the brief's | t, e, c | events and eras |
| `eventFixed:migration` | whole migration names: First Contact; the fixed shape's weight is the brief's | t, e, c | events and eras |
| `eventFixed:disaster` | whole disaster names: Quarantine Years; the fixed shape's weight is the brief's | t, e, c | events and eras |
| `eventFixed:collapse` | whole collapse names: Collapse, Long Night; the fixed shape's weight is the brief's | t, e, c | events and eras |
| `eventFixed:era` | whole era names: New Fire; the fixed shape's weight is the brief's | t, e, c | events and eras |
| `divineFigure` | divine figures by gender: Lord, Lady, One | x, t, g | deities and sacred places |
| `divineQuality` | divine qualities: Hidden, Laughing, Undying | x, t, h | deities and sacred places |
| `divineVerb` | “Who …” verbs: Remembers, Keeps the Flame | x, t | deities and sacred places |
| `bodyNumber` | body numbers: Thousand, Many | x | deities and sacred places |
| `bodyPart` | body parts: Eyed, Headed | x, t | deities and sacred places |
| `divineKin` | divine kin by gender: Father, Mother, Kin | x, g | deities and sacred places |
| `pantheonNoun` | pantheon nouns: Gods, Host, Choir | x | deities and sacred places |
| `pantheonQuality` | pantheon qualities: Old, Bright, Nameless | x | deities and sacred places |
| `sacredLand` | sacred lands: Mountain, Grove, Station Shrine | x, e, c, h | deities and sacred places |
| `sacredQuality` | sacred qualities: Holy, Weeping, Forbidden | x, t | deities and sacred places |
| `oracleWord` | oracle words: Oracle, Pool of Seeing | x, t | deities and sacred places |
| `sacredVirtue` | sacred virtues: Mercy, Forgetting | t | deities and sacred places |
| `cultureDivineAnimal` | divine animals by culture (BT cultureAnimals; general and egyptian their own) | c | deities and sacred places |
| `deityFixed:deity` | whole deity titles (empty: for packs) | t, e, c | deities and sacred places |
| `deityFixed:pantheon` | whole pantheon names: the Twins, the Makers, the Elder Kin | t, e, c | deities and sacred places |
| `deityFixed:place` | whole sacred places (empty: for packs) | t, e, c | deities and sacred places |
| `seaColour` | colour seas: Black, White, Red, Golden; Wine-Dark for Greek-Byzantine | x, t, e, cultureExtra | seas and lakes, coasts and islands, sea charts, rivers and inland waters |
| `seaQuality` | qualities of a sea: Great, Narrow, Inner, Restless, Frozen | x, t, bt | seas and lakes, sea charts |
| `oceanQuality` | qualities of an ocean: Great, Outer, Encircling, Silent | x, t, e | seas and lakes |
| `oceanOf` | "Ocean of ‹…›": Storms, Darkness, Mists, the World | x, t, bt | seas and lakes |
| `seaCreature` | sea creatures and birds: Seal, Whale, Gull, Puffin, Walrus | x, t, pl, bt | seas and lakes, coasts and islands, sea charts |
| `lakeCreature` | lake creatures and birds: Swan, Heron, Pike, Crocodile | x, t, e, pl, bt | seas and lakes, rivers and inland waters |
| `shoreShape` | body shapes a headland resembles: Horn, Hook, Nose, Tongue | x | coasts and islands |
| `lakeShape` | shapes a lake resembles: Moon, Crescent, Eye; Lute and Fan for Japanese, Ear for Chinese and Korean | x, cultureExtra | seas and lakes, rivers and inland waters |
| `explorerMood` | explorers' moods: Plenty, Hope, Disappointment, Desolation, Farewell | x, t | seas and lakes, coasts and islands, rivers and inland waters, farmland and countryside, hills and valleys |
| `coastGoods` | goods a coast is named for: Gold, Ivory, Pepper, Pearl, Coral | x, bt | coasts and islands |
| `grimCoast` | grim coast words: Skeleton, Wreckers', Widow's, Drowned (all grim) | x, t, bt | coasts and islands |
| `endWord` | "‹…› End": Land's, World's, Earth's | x | coasts and islands |
| `stackGroup` | groups of sea stacks: Needles, Maidens, Sisters, Teeth | x, t | coasts and islands, sea charts |
| `coveFolk` | people a cove is named for: Smugglers, Fishermen, Pirates, Monks | x, t | coasts and islands |
| `folkUncanny` | folk-supernatural possessives: Devil's, Giant's, Witch's, Mermaid's | x, t | seas and lakes, coasts and islands, sea charts, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories |
| `devilFeature` | what the Devil owns: Rock, Bellows, Frying Pan, Punchbowl | x, t | coasts and islands |
| `narrowsWord` | "The ‹…› Narrows": Iron, Stone, Long, Crooked, Twin | x, t | seas and lakes |
| `gateWord` | "‹…› Gate": Golden, Iron, Narrow, Western | x | seas and lakes |
| `fordBeast` | beasts of "‹…› Ford" (Bosporus): Ox, Cow, Horse, Goat | x | seas and lakes |
| `bayQuality` | qualities of a bay or cove: Long, Broad, Sandy, Hidden, Shell | x | seas and lakes, coasts and islands |
| `islandQuality` | qualities of an island: Long, Flat, Green, Steep, Holy | x, t, c | coasts and islands |
| `shoreQuality` | qualities of a shore or sand: Long, Black, Golden, Shingle, Steep | x | coasts and islands |
| `lakeQuality` | qualities of a lake: Long, Still, Deep, Hidden, Salt | x, t, bt | seas and lakes, rivers and inland waters |
| `lakeFuse` | first halves of fused lake words: Grass- and Reed- (Grassmere, Reedwater) | – | seas and lakes, rivers and inland waters |
| `boatWord` | fishing boats banks are named for: Dogger, Buss, Cog, Smack, Trawler | e, rt | sea charts |
| `pitWord` | "‹…› Pit": Silver, Sole, Herring, Ling, Cod | x | sea charts |
| `depthNumber` | depth-number banks: Fourteens, Forties, Eighteens | x | sea charts |
| `lengthAdj` | "The ‹…› Fourteens": Broad, Long, Narrow, Great, Outer | x | sea charts |
| `gatTrade` | trades a gat is named for: Fisherman's, Pilot's, Smuggler's | x, t | sea charts |
| `swallowWord` | whirlpool words: Swallower, Grinder, Churn, Cauldron, Boil | x, t | sea charts |
| `kinCurrent` | kin words for currents (Japanese): Parent, Mother, Child | x, c | sea charts |
| `seaKenning` | kennings for the sea (Anglo-Saxon and Norse): Whale Road, Swan Road, Gannet's Bath | x, t, c | seas and lakes |
| `mariaWord` | lunar maria words: Tranquillity, Serenity, Storms, Dreams, Decay | x, t | seas and lakes, rivers and inland waters |
| `seaMonster` | sea monsters: Kraken, Leviathan, Serpent; Merrow and Selkie for Celtic and Norse | x, cultureExtra | seas and lakes, sea charts |
| `cosmoSubstance` | the seven Puranic oceans' substances (Indian): Milk, Salt, Wine, Ghee | x, c | seas and lakes |
| `euphemism` | euphemisms for a sea (Greek-Byzantine): Hospitable, Kindly, Gentle | x, t, c | seas and lakes |
| `hyperColour` | hyperspace colours: Black, Grey, Silver, Amber, Brass | x, t | hyperspace charts |
| `hyperAdj` | hyperspace qualities: Blind, Silent, Broken, False, Ghost | x, t | hyperspace charts |
| `hyperPhysical` | what hyperspace hazards are made of: Gravity, Phase, Time, Echo, Mirror | x, t | hyperspace charts |
| `weatherAdj` | weather adjectives: Howling, Wailing, Grinding, Singing | x, t | hyperspace charts |
| `depthBand` | hyperspace depth bands, named as the Forties are: Forties to Seventies | x | hyperspace charts |
| `watersFixed:seas` | whole sea and lake names (empty: for packs) | – | seas and lakes |
| `watersFixed:coasts` | whole coast and island names (empty: for packs) | – | coasts and islands |
| `watersFixed:charts` | whole chart-feature names (empty: for packs) | – | sea charts |
| `watersFixed:hyperspace` | whole hyperspace-feature names (empty: for packs) | – | hyperspace charts |
| `coinMetal` | metals for coins: Gold, Silver, Copper…, with the fantastic and near-future metals; `v` gives the tier | x, e, c, h, v | money and coins |
| `coinWord` | coin nouns: Penny, Crown, Noble, Mark…; `v` gives the tiers each fits | x, e, c, v | money and coins |
| `coinEmblem` | what a coin bears: Lion, Rose, Cross, Dragon…, with the fantastic and steampunk emblems (the culture's animals from bynames join at ×1) | x, e, c, h | money and coins |
| `coinFraction` | Half, Quarter, Double, Third; `ts` says which way they move the tier | x, e, ts | money and coins |
| `coinShapeWord` | coin shapes: Round, Square, Oval, Ring, Cup | c, e | money and coins |
| `earlyMoney` | the forms of early money: Ingot, Bar, Ring, Wire, Rod (the shapes pick which ones) | – | money and coins |
| `goodsMoney` | goods money named whole: Cake of Salt, Salt Bar, Head of Cattle (the shapes pick which ones) | – | money and coins |
| `paperWord` | Note, Bill, Bond, Certificate, Draft… | x, e | money and coins |
| `tokenWord` | Token, Scrip, Check, Chit, Ticket, Credit | x, e | money and coins |
| `unitWord` | the last word of a currency: Standard, Mark, Crown, Credit… | x, e | money and coins |
| `moneyNickname` | everyday words for coins: Rounds, Bits, Chips, Shells, Beans… | x, c | money and coins |
| `sfMoney` | Credit, Unit, Chit, Token… for near-future and interstellar money | x, e | money and coins |
| `moneyFixed:coin` | whole coin names: the culture names (Little Flower, Groat…) and the fixed rows (fantastic, steampunk, near future, interstellar) | x, t, e, c, h, v, loan, fx | money and coins |
| `moneyFixed:early` | whole early and shaped money names: Hacksilver, Spade, Silver Shoe… | x, e, c, v, loan, fx | money and coins |
| `moneyFixed:goods` | whole goods money names: Cowrie, Cacao Bean, Tea Brick, Salt Bar… | x, t, e, c, h, v, loan, fx | money and coins |
| `moneyFixed:paper` | whole paper and credit names: Flying Money, Tally, Bill of Exchange… | x, t, e, c, h, v, loan, fx | money and coins |
| `moneyFixed:scrip` | whole scrip and token names: Pit Token, Hop Token, Siege Piece… | x, t, e, c, h, v, fx | money and coins |
| `moneyFixed:currency` | whole currency names, printed without a leading "the": Pound, Wrought Silver… | x, e, c, loan, fx | money and coins |
| `moneyFixed:nickname` | whole nicknames: Bob, Quid, Owls, Sorrel… | x, t, e, c, v, fx | money and coins |
| `seasonWord` | words for the year's seasons, each tagged `s` with the seasons it fits: Sowing, Hay, Harvest, Frost, Thaw, Rain, Flood… | x, t, c, s | calendars and festivals |
| `workWord` | the farming-year subset of the season words: Ploughing, Lambing, Shearing, Reaping…; tagged `wk` and `s` | x, s | calendars and festivals |
| `dayWork` | what a day is for: Market, Wash, Rest, Fast, Moot, Assembly… | x, t, c, e | calendars and festivals |
| `dayElement` | the five elements of an East Asian week: Fire, Water, Wood, Metal, Earth | c | calendars and festivals |
| `skyFigure` | people in the sky: Hunter, Weaver, Ploughman, Twins… | x, t | sky lore, stars and space |
| `skyObject` | things in the sky: Plough, Wain, Loom, Fishhook, Fire Drill… | x, c | sky lore, stars and space |
| `skyBodyPart` | parts of a star picture: Eye, Tail, Horn, Heart… | x, t | sky lore |
| `skyQuality` | qualities of a light: Pale, Red, Slow, Swift, Bright… | x, t | sky lore, stars and space |
| `skyKin` | kin of the sky: Sister, Brother, Mother, Bride… | x, t | sky lore |
| `skyRiver` | the Milky Way's road words: River, Road, Path, Way, Seam… | x, t | sky lore |
| `skyHeaven` | what the Milky Way leads to: Heaven, the Sky, the Night, Souls… | x, t, c | sky lore |
| `festNoun` | what a festival honours: Lanterns, Bonfires, Ancestors, Kites… | x, t | calendars and festivals |
| `festBlessing` | what is blessed: the Boats, the Ploughs, the Herds… | x | calendars and festivals |
| `extraDays` | words for the days outside the months: Empty, Nameless, Lost, Idle… | x, t | calendars and festivals |
| `thingObject` | the object word of each kind: Sword, Blade, Crown, Annals, Gazette…; `k` gives the kind | x, e, c, h, t, k | arms and armour, treasures and regalia, books and writings |
| `deedTarget` | what a blade cleaves: Leg, Helm, Bone, Oak…; fantastic targets Troll, Dragon, Wyrm | x, h, k, c | arms and armour |
| `deedVerb` | Biter, Cutter, Splitter, Breaker…; `k` gives the kinds each fits | x, t, k | arms and armour |
| `thingAgent` | what a thing does, as a name: Answerer, Thunderer, Watcher… | x, t, k | arms and armour |
| `thingMood` | a temper as a name: Joyous, Wrath, Faithful… | x, t | arms and armour |
| `kenningFirst` | the first half of a kenning: Battle, War, Storm, Raven… | x, t | arms and armour |
| `kenningSecond` | the second half, by kind: Flame, Snake, Board, Boar… | x, k | arms and armour |
| `thingBodyPart` | Tooth, Fang, Claw, Wing, Eye…; `k` gives the kinds | x, t, k | arms and armour, treasures and regalia |
| `thingQuality` | Long, Black, Old, Broken, Lucky… | x, t | all three |
| `thingVirtue` | Mercy, Justice, Honour, Oaths… | x, t | all three |
| `lightPlace` | River, Lake, Crown, Eye, Moon, Star… (of Light) | x | treasures and regalia |
| `thingSound` | Calling, Ringing, Roaring, Singing… | x, t | treasures and regalia |
| `thingFate` | Kings, Fate, Oaths, Crowning… | x, t | treasures and regalia |
| `thingPlenty` | Plenty, Rebirth, Wisdom, Feasting… | x, t | treasures and regalia |
| `thingFlower` | Rose, Lily, Plum, Peony, Thistle… | x, c | treasures and regalia |
| `thingGiven` | homely given names for guns and bells; `g` gives the gender | x, g | arms and armour, treasures and regalia |
| `thingTemper` | Mad, Lazy, Fat, Brown, Old, Big, Long (men's names only) | x, t, g | arms and armour |
| `thingDomain` | Storms, Fire, Frost, the Sea, Tides… | x, t | treasures and regalia, books and writings |
| `scholarGroup` | Masters, Monks, Scholars, Clerks… | x | books and writings |
| `bookSubject` | Princes, Kings, Herbs, Beasts, Ladies, Fools… | x, t | books and writings |
| `bookPlace` | Meadows, Mines, Gardens, Rivers, Seas, Fountains | x | books and writings |
| `bookTreasure` | Gold, Gems, Pearls, Silver, Coral, Musk, Amber | x | books and writings |
| `bookOpening` | Hear Me, Long Ago, In the Old Days… | x, t | books and writings |
| `sageWord` | Teacher, Sage, Master, Elder, Seer, Hermit, Pilgrim | x | books and writings |
| `bookSecret` | Night, Ash, Bones, Stars, Keys, Names, Tides… | x, t | books and writings |
| `officeWord` | Exchequer, Treasury, Admiralty, Chancery, Wardrobe… | x | books and writings |
| `moodOf` | explorers' moods that can follow "of": Plenty, Hope, Disappointment, Farewell | x, t | wild lands, hills and valleys |
| `wildColour` | colours: Black, White, Red, Grey, Green | x, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories, stars and space |
| `wildQuality` | plain adjectives: Great, Little, High, Long, Old | x, c, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories, stars and space |
| `wildFuse` | first halves of fused words: Ash- and Raven- (Ashdale, Ravenhurst) | – | wild lands, rivers and inland waters, hills and valleys |
| `wildWeather` | weather and sky: Wind, Storm, Mist, Frost | x, bt, t | wild lands, rivers and inland waters, hills and valleys, lands and territories, stars and space |
| `wildShape` | shapes a feature resembles: Saddle, Anvil, Horn, Needle | x, c, t | wild lands, hills and valleys |
| `rangeBody` | body words of a range: Spine, Backbone, Teeth, Wall | x | wild lands |
| `wildMetal` | metals and stones worked: Silver, Copper, Lead, Coal, Slate | x, bt, c | wild lands, farmland and countryside |
| `hfAdj` | high fantasy's describing words: Runed, Hollow, Dreaming (fantastic only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories, seas and coasts, route names, sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues |
| `hfOwner` | one figure to own a feature: Hedge Wizard, Barrow Lord (fantastic only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories, seas and coasts, route names, sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues |
| `hfFolk` | a people read after “of the”: Fair Folk, Deep Delvers (fantastic only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories, seas and coasts, route names, sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues |
| `hfMark` | a mark of an old deed or power: Rune, Wyrm-Bane (fantastic only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories, seas and coasts, route names, sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues |
| `soAdj` | space opera's describing words: Star-Crowned, Sundered, Unmoored (fantastic only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, stars and space, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore, arms and armour, treasures and regalia, books and writings |
| `soOwner` | one figure to own a feature: Void Prince, Dizzy Pilot (fantastic only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, stars and space, seas and coasts, route names, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore |
| `soFolk` | a people read after “of the”: Star Houses, Lost Legions (fantastic only) | x, h, t | wild lands, rivers and inland waters, hills and valleys, stars and space, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore, arms and armour, treasures and regalia, books and writings |
| `soMark` | a mark of an old deed or power: Gate, Star-Throne, Void-Scar (fantastic only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, stars and space, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore, arms and armour, treasures and regalia, books and writings |
| `sfAdj` | science fiction's describing words: Terraformed, Over-Budget (science fiction only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, stars and space, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore, arms and armour, treasures and regalia, books and writings |
| `sfOwner` | one figure to own a feature: Drill Boss, Canteen Cook (science fiction only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, stars and space, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore |
| `sfFolk` | a people read after “of the”: Ice Miners, Night-Shift Cooks (science fiction only) | x, h, t | deities and sacred places, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore, treasures and regalia, books and writings |
| `sfMark` | a mark of a working world: Relay, Landfall, Kettle (science fiction only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, stars and space, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore, arms and armour, treasures and regalia, books and writings |
| `sfCode` | survey codes and asset tags: KV-17, HX-118 (science fiction only) | x, h | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, stars and space, seas and coasts, route names, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, sky lore, arms and armour, treasures and regalia, books and writings |
| `stAdj` | steampunk's describing words: Riveted, Gilded, Smoke-Choked, Self-Winding (fantastic only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore, arms and armour, treasures and regalia, books and writings |
| `stOwner` | one figure to own a feature: Airship Captain, Tinkering Aunt (fantastic only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories, seas and coasts, route names, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore |
| `stFolk` | a people read after “of the”: Steam Navvies, Clockwork Monks (fantastic only) | x, h, t | wild lands, rivers and inland waters, hills and valleys, lands and territories, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore, arms and armour, treasures and regalia, books and writings |
| `stMark` | a mark of an old deed or power: Piston, Jubilee, Slag, Mainspring (fantastic only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore, arms and armour, treasures and regalia, books and writings |
| `cfAdj` | contemporary fantasy’s describing words: Haunted, Everlit, Grave-Cold, Mirrored (contemporary fantasy only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore, arms and armour, treasures and regalia, books and writings |
| `cfOwner` | one figure to own a feature: Night Porter, Dragon Banker (contemporary fantasy only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories, seas and coasts, route names, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore |
| `cfFolk` | a people read after “of the”: Ghost-Hunters, Elder Covens (contemporary fantasy only) | x, h, t | wild lands, rivers and inland waters, hills and valleys, lands and territories, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore, arms and armour, treasures and regalia, books and writings |
| `cfMark` | a mark of an old deed or power: Hex, Starfall, Coffin (contemporary fantasy only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore, arms and armour, treasures and regalia, books and writings |
| `dpAdj` | dieselpunk’s describing words: Chrome-Plated, Colossal, Bombed-Out, Jitterbugging (dieselpunk only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore, arms and armour, treasures and regalia, books and writings |
| `dpOwner` | one figure to own a feature: Ace Pilot, Bootlegger (dieselpunk only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories, seas and coasts, route names, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore |
| `dpFolk` | a people read after “of the”: Welders, Dam-Builders (dieselpunk only) | x, h, t | wild lands, rivers and inland waters, hills and valleys, lands and territories, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore, arms and armour, treasures and regalia, books and writings |
| `dpMark` | a mark of an old deed or power: Girder, Searchlight, Shrapnel, Jukebox (dieselpunk only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore, arms and armour, treasures and regalia, books and writings |
| `cpAdj` | cyberpunk’s describing words: Neon-Lit, Penthouse, Repossessed, Glitchy (cyberpunk only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, arms and armour, treasures and regalia, books and writings |
| `cpOwner` | one figure to own a feature: Data Broker, Noodle Cook (cyberpunk only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, seas and coasts, route names, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals |
| `cpFolk` | a people read after “of the”: Hackers, Bankrupt Clones (cyberpunk only) | x, h, t | wild lands, rivers and inland waters, hills and valleys, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, arms and armour, treasures and regalia, books and writings |
| `cpMark` | a mark of an old deed or power: Firewall, Boardroom, Malware, Persona (cyberpunk only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, arms and armour, treasures and regalia, books and writings |
| `paAdj` | the post-apocalyptic world’s describing words: Salvaged, Rebuilt, Plague-Marked, Duct-Taped (the post-apocalyptic world only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore, arms and armour, treasures and regalia, books and writings |
| `paOwner` | one figure to own a feature: Water-Seller, Goat Baron (the post-apocalyptic world only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories, seas and coasts, route names, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore |
| `paFolk` | a people read after “of the”: Seed-Keepers, Bunker Children (the post-apocalyptic world only) | x, h, t | wild lands, rivers and inland waters, hills and valleys, lands and territories, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore, arms and armour, treasures and regalia, books and writings |
| `paMark` | a mark of an old deed or power: Scrap, Dam, Fallout, Tin-Can (the post-apocalyptic world only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories, seas and coasts, route names, deities and sacred places, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, events and eras, money and coins, calendars and festivals, sky lore, arms and armour, treasures and regalia, books and writings |
| `mythBeast` | fantastic beasts: Dragon, Wyrm, Griffin, Giant, Troll (fantastic only) | x, h, t | wild lands, rivers and inland waters, farmland and countryside, hills and valleys, lands and territories, stars and space |
| `mythFuse` | fantastic first halves: Elf-, Fey-, Troll-, Dwarf- (fantastic only) | x, h | wild lands |
| `leapWho` | whose leap: Maiden's, Lover's, Giant's, Hart's | x, e, t | wild lands, rivers and inland waters |
| `iceWord` | ice features: River, Stair, Tongue, Wall | – | wild lands |
| `mtWork` | mountain trades: Shepherds', Drovers', Miners', Pilgrims' | x, e, t | wild lands |
| `mtRiverWord` | mountain river words: Swift, Rush, Roar, Tumble | x | wild lands |
| `mtRiverAdj` | mountain river adjectives: Roaring, Rushing, Tumbling | x | wild lands, rivers and inland waters |
| `mtBeast` | mountain creatures: Eagle, Raven, Goat, Ptarmigan, Ibex | x, bt, c, t | wild lands |
| `fstQuality` | forest adjectives: Dark, Deep, Green, Old | x, t | wild lands |
| `fstNoun` | what a forest holds: Shadows, Whispers, Thorns | t | wild lands |
| `fstOwner` | forest owners: King's, Queen's, Bishop's, Earl's | x, e | wild lands |
| `fstWork` | forest trades: Charcoal Burners', Woodcutters', Foresters' | x, t | wild lands |
| `fstKeeper` | forest officers: Keeper's, Verderer's, Ranger's | x | wild lands |
| `fstFlora` | forest plants: Bluebell, Primrose, Bracken, Fern | x, bt, c | wild lands |
| `fstFestival` | festivals: Midsummer, May, Harvest, Beltane | x, c, t | wild lands |
| `fstSprite` | forest sprites: Fairy, Pixie, Elf, Goblin, Puck | x, t | wild lands, rivers and inland waters |
| `fstRiverWord` | forest river words: Shade, Leaf, Hush, Moss | x | wild lands |
| `fstPond` | pond kinds: Hammer, Mill, Furnace, Fish, Dew | x, e | wild lands, rivers and inland waters |
| `treeFunc` | what a named tree or stone was for: Gospel, Hanging, Moot, Boundary, Wishing | x, c, e, t | wild lands |
| `fstBeast` | forest creatures: Deer, Boar, Wolf, Fox, Owl | x, bt, c, t | wild lands |
| `wildTree` | trees: Oak, Ash, Beech, Elm, Pine (biome-tagged) | x, bt, c | wild lands, rivers and inland waters |
| `dsrQuality` | desert adjectives: Empty, Great, Burning, Red, Thirsty | x, t | wild lands |
| `dsrStuff` | what a desert is: Sand, Stones, Gravel, Salt | x, t | wild lands |
| `dsrStone` | desert ground: Flint, Gravel, Pebble, Stone | t | wild lands |
| `dsrOasisWord` | oasis words: Palm, Date, Green, Twin, Lone | x, t | wild lands |
| `dsrGoods` | caravan goods: Salt, Gold, Incense, Spice | x | wild lands |
| `dsrDays` | days' journey: Forty, Ten, Seven, Twenty | x | wild lands |
| `dsrWork` | desert trades: Caravan, Pilgrims', Salt Traders' | x, t | wild lands |
| `dsrBeast` | desert creatures: Camel, Jackal, Scorpion, Gazelle | x, bt, c, t | wild lands |
| `mrQuality` | moor adjectives: Bleak, Black, Wild, High | x, t | wild lands |
| `mrFlora` | moorland plants: Heather, Gorse, Bracken, Bilberry | x, bt | wild lands, hills and valleys |
| `mrWork` | moorland trades: Peat Cutters', Shepherds', Miners' | x, t | wild lands |
| `mrBeast` | moorland creatures: Grouse, Curlew, Lapwing, Merlin | x, pl, t | wild lands, hills and valleys |
| `wetQuality` | wetland adjectives: Black, Still, Wide, Sour | x, t | wild lands |
| `wetNoun` | what a wetland holds: Mists, Reeds, Whispers, Lights | t | wild lands |
| `wetFlora` | wetland plants: Reed, Rush, Sedge, Willow, Cypress | x, bt | wild lands, rivers and inland waters |
| `evRiver` | words that evoke the river, for the shapes written for the extras link ("‹word› ‹noun›") | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evHill` | words that evoke the hill, for the shapes written for the extras link ("‹word› ‹noun›") | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evMoor` | words that evoke the moor, for the shapes written for the extras link ("‹word› ‹noun›") | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evWetland` | words that evoke the wetland, for the shapes written for the extras link ("‹word› ‹noun›") | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evGrassland` | words that evoke the grassland, for the shapes written for the extras link ("‹word› ‹noun›") | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evDesert` | words that evoke the desert, for the shapes written for the extras link ("‹word› ‹noun›") | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evMountain` | words that evoke the mountain, for the shapes written for the extras link ("‹word› ‹noun›") | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evCoast` | words that evoke the coast, for the shapes written for the extras link ("‹word› ‹noun›") | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evFarmland` | words that evoke the farmland, for the shapes written for the extras link ("‹word› ‹noun›") | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evRiverCompound` | compounds that evoke the river ("Beckhead", "Woodend"), for the shapes written for the extras link | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evHillCompound` | compounds that evoke the hill ("Beckhead", "Woodend"), for the shapes written for the extras link | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evMoorCompound` | compounds that evoke the moor ("Beckhead", "Woodend"), for the shapes written for the extras link | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evWetlandCompound` | compounds that evoke the wetland ("Beckhead", "Woodend"), for the shapes written for the extras link | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evGrasslandCompound` | compounds that evoke the grassland ("Beckhead", "Woodend"), for the shapes written for the extras link | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evDesertCompound` | compounds that evoke the desert ("Beckhead", "Woodend"), for the shapes written for the extras link | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evMountainCompound` | compounds that evoke the mountain ("Beckhead", "Woodend"), for the shapes written for the extras link | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evCoastCompound` | compounds that evoke the coast ("Beckhead", "Woodend"), for the shapes written for the extras link | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evFarmlandCompound` | compounds that evoke the farmland ("Beckhead", "Woodend"), for the shapes written for the extras link | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evTown` | words that evoke the town, for the shapes written for the extras link ("‹word› ‹noun›", "‹noun› of the ‹word›") | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evTownCompound` | compounds that evoke the town ("Beckhead", "Woodend"), for the shapes written for the extras link | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evForest` | words that evoke the forest (trees), for the shapes written for the extras link ("‹word› ‹noun›", "‹noun› of the ‹word›") | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `evSea` | words that evoke the open sea, for the shapes written for the extras link ("‹word› ‹noun›", "‹noun› of the ‹word›") | x, setting | seas and coasts |
| `evRiverTown` | standing river features for the urban shapes by river (Ford, Bridge, Weir, Mill, Quay …; §37.3), eight of fourteen plain words for each culture | x, setting, c | streets and districts, inns and taverns, buildings and landmarks, monuments and statues |
| `evRiverTownHeight` | the river words that "above" and "below" take in the urban shapes (Weir, Bridge, Mill, Ford, Ferry, Quay, Wharf, Steps; §38.3) | x, setting, c | streets and districts, inns and taverns, buildings and landmarks, monuments and statues |
| `evRiverTownCompound` | their compounds ("Fordside", "Brookhead") | x, setting, c | streets and districts, inns and taverns, buildings and landmarks, monuments and statues |
| `evHillTown` | the hill words of the urban shapes by hill: the hill pool without the words a town reads otherwise (Bank, Law, Shoulder, Swell, Round, Terrace, Hump; §41) | x, setting, c | streets and districts, inns and taverns, buildings and landmarks, monuments and statues |
| `evMountainNear` | the mountain features the urban shapes take after a preposition ("Cairn by the Crag", not "by the Eagle"; §42) | x, setting, c | streets and districts, inns and taverns, buildings and landmarks, monuments and statues |
| `evCoastNear` | the coast features the urban shapes take after a preposition ("Cairn by the Crag", not "by the Eagle"; §42) | x, setting, c | streets and districts, inns and taverns, buildings and landmarks, monuments and statues |
| `evFarmlandNear` | the farmland features the urban shapes take after a preposition ("Cairn by the Crag", not "by the Eagle"; §42) | x, setting, c | streets and districts, inns and taverns, buildings and landmarks, monuments and statues |
| `evSeaCompound` | compounds that evoke the open sea ("Wavecrest", "Tideline"), for the shapes written for the extras link | x, setting | seas and coasts |
| `evForestCompound` | compounds that evoke the forest (trees) ("Beckhead", "Woodend"), for the shapes written for the extras link | x, setting | wild lands, rivers and inland waters, hills and valleys, lands and territories, farmland and countryside, seas and coasts |
| `wetWork` | wetland trades: Reed Cutters', Eelers', Fowlers' | x, t | wild lands |
| `wetBeast` | wetland creatures: Heron, Bittern, Crane, Eel, Frog | x, bt, e, pl, t | wild lands |
| `drainFeet` | widths of a drain: Forty, Twenty, Sixteen, Hundred | x | wild lands |
| `grsQuality` | grassland adjectives: Wide, Open, Green, Golden | x, bt, t | wild lands, farmland and countryside |
| `grsFlora` | grassland plants: Grass, Clover, Cowslip, Poppy | x, bt | wild lands, farmland and countryside, hills and valleys, lands and territories |
| `grsWork` | grassland trades: Drovers', Shepherds', Herders' | x | wild lands, farmland and countryside |
| `grsBeast` | grassland creatures: Horse, Hare, Lark, Bison | x, bt, pl | wild lands, farmland and countryside, lands and territories |
| `nMountainPass` | a culture's own words for a mountain pass (Nick, Gap, Saddle, Neck: brief 8 §30.3; four to six for each culture, plain English; every other culture takes a fallback list; tagged `c` with their culture; counted) | x, c | mountains |
| `nMountainPeak` | a culture's own peak nouns for mountains (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | mountains |
| `nMountainRidge` | a culture's own ridge nouns for mountains (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | mountains |
| `nMountainRange` | a culture's own range nouns for mountains (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | mountains |
| `nWoodForest` | a culture's own forest nouns for forests (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | forests |
| `nWoodGrove` | a culture's own grove nouns for forests (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | forests |
| `nWoodClearing` | a culture's own clearing nouns for forests (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | forests |
| `nMoorMoor` | a culture's own moor nouns for moors (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | moors |
| `nMoorHill` | a culture's own hill nouns for moors (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | moors |
| `nMoorStone` | a culture's own stone nouns for moors (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | moors |
| `nWetMarsh` | a culture's own marsh nouns for wetlands (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | wetlands |
| `nWetBog` | a culture's own bog nouns for wetlands (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | wetlands |
| `nWetIsle` | a culture's own isle nouns for wetlands (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | wetlands |
| `nGrassPlain` | a culture's own plain nouns for grasslands (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | grasslands |
| `nGrassDown` | a culture's own down nouns for grasslands (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | grasslands |
| `nGrassVale` | a culture's own vale nouns for grasslands (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | grasslands |
| `nLandsCountry` | a culture's own country nouns for lands and territories (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | lands and territories |
| `nLandsShire` | a culture's own shire nouns for lands and territories (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | lands and territories |
| `nLandsParish` | a culture's own parish nouns for lands and territories (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | lands and territories |
| `nFarmField` | a culture's own field nouns for farmland and countryside (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | farmland and countryside |
| `nFarmFarm` | a culture's own farm nouns for farmland and countryside (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | farmland and countryside |
| `nFarmEnclosure` | a culture's own enclosure nouns for farmland and countryside (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | farmland and countryside |
| `nHillHill` | a culture's own hill nouns for hills and valleys (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | hills and valleys |
| `nHillValley` | a culture's own valley nouns for hills and valleys (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | hills and valleys |
| `nHillRidge` | a culture's own ridge nouns for hills and valleys (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | hills and valleys |
| `nRiverStream` | a culture's own stream nouns for rivers and inland waters (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | rivers and inland waters |
| `nRiverLake` | a culture's own lake nouns for rivers and inland waters (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | rivers and inland waters |
| `nRiverFalls` | a culture's own falls nouns for rivers and inland waters (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | rivers and inland waters |
| `nDesertDesert` | a culture's own desert nouns for deserts (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | deserts |
| `nDesertDune` | a culture's own dune nouns for deserts (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | deserts |
| `nDesertRock` | a culture's own rock nouns for deserts (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | deserts |
| `nSeaBay` | a culture's own bay nouns for seas and lakes (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | seas and lakes |
| `nSeaInlet` | a culture's own inlet nouns for seas and lakes (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | seas and lakes |
| `nSeaStrait` | a culture's own strait nouns for seas and lakes (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | seas and lakes |
| `nCoastHeadland` | a culture's own headland nouns for coasts and islands (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | coasts and islands |
| `nCoastCove` | a culture's own cove nouns for coasts and islands (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | coasts and islands |
| `nCoastIsland` | a culture's own island nouns for coasts and islands (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | coasts and islands |
| `nChartBank` | a culture's own bank nouns for sea charts (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | sea charts |
| `nChartReef` | a culture's own reef nouns for sea charts (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | sea charts |
| `nChartChannel` | a culture's own channel nouns for sea charts (batch 5a; tagged `c` with their culture; counted) | x, e, t, c, h | sea charts |
| `nRouteRoad` | a culture's own road route nouns (batch 5a; tagged `c`; counted) | x, e, t, c, h | route names |
| `nRouteTrade` | a culture's own trade route nouns (batch 5a; tagged `c`; counted) | x, e, t, c, h | route names |
| `nRoutePilgrim` | a culture's own pilgrim route nouns (batch 5a; tagged `c`; counted) | x, e, t, c, h | route names |
| `nSacredWater` | a culture's own sacred place nouns: water (springs, wells, pools) (batch 5a; tagged `c`; counted) | x, e, t, c, h | sacred places |
| `nSacredStone` | a culture's own sacred place nouns: stone and ground (stones, hills, barrows) (batch 5a; tagged `c`; counted) | x, e, t, c, h | sacred places |
| `nSacredBuilt` | a culture's own sacred place nouns: built places (chapels, shrines, temples) (batch 5a; tagged `c`; counted) | x, e, t, c, h | sacred places |
| `nLandB` | land-use and material words (Slate, Peat, Shieling) (batch 5a; tagged `c`; read by wild lands, lands and territories, farmland and countryside, hills and valleys, rivers and inland waters, shared by the group and not counted towards a signature cell, §11.1) | x, e, t, c, h | – |
| `nLandC` | lore words of the land (fantastic only) (batch 5a; tagged `c`; read by wild lands, lands and territories, farmland and countryside, hills and valleys, rivers and inland waters, shared by the group and not counted towards a signature cell, §11.1) | x, e, t, c, h | – |
| `nLandD` | words of the land by era (Hillfort, Quarry) (batch 5a; tagged `c`; read by wild lands, lands and territories, farmland and countryside, hills and valleys, rivers and inland waters, shared by the group and not counted towards a signature cell, §11.1) | x, e, t, c, h | – |
| `nLandDOld` | the older eras' words of the land, for "Old {D}" from the steam age on (batch 5a; tagged `c`; read by wild lands, lands and territories, farmland and countryside, hills and valleys, rivers and inland waters, shared by the group and not counted towards a signature cell, §11.1) | x, e, t, c, h | – |
| `nWaterB` | water-use words (Herring, Slate) (batch 5a; tagged `c`; read by seas and coasts, rivers and inland waters, shared by the group and not counted towards a signature cell, §11.1) | x, e, t, c, h | – |
| `nWaterC` | lore words of the water (fantastic only) (batch 5a; tagged `c`; read by seas and coasts, rivers and inland waters, shared by the group and not counted towards a signature cell, §11.1) | x, e, t, c, h | – |
| `nWaterD` | words of the water by era (batch 5a; tagged `c`; read by seas and coasts, rivers and inland waters, shared by the group and not counted towards a signature cell, §11.1) | x, e, t, c, h | – |
| `nWaterDOld` | the older eras' words of the water, for "Old {D}" (batch 5a; tagged `c`; read by seas and coasts, rivers and inland waters, shared by the group and not counted towards a signature cell, §11.1) | x, e, t, c, h | – |
| `nRouteB` | goods and users of a route (batch 5a; tagged `c`; read by route names, shared by the group and not counted towards a signature cell, §11.1) | x, e, t, c, h | – |
| `nRouteC` | lore words of a route (fantastic only) (batch 5a; tagged `c`; read by route names, shared by the group and not counted towards a signature cell, §11.1) | x, e, t, c, h | – |
| `nRouteD` | route words by era (Turnpike, Branch Line) (batch 5a; tagged `c`; read by route names, shared by the group and not counted towards a signature cell, §11.1) | x, e, t, c, h | – |
| `nRouteDOld` | the older eras' route words, for "Old {D}" (batch 5a; tagged `c`; read by route names, shared by the group and not counted towards a signature cell, §11.1) | x, e, t, c, h | – |
| `nSacredB` | qualifiers of a sacred place (batch 5a; tagged `c`; read by sacred places, shared by the group and not counted towards a signature cell, §11.1) | x, e, t, c, h | – |
| `nSacredC` | lore words of a sacred place (fantastic only) (batch 5a; tagged `c`; read by sacred places, shared by the group and not counted towards a signature cell, §11.1) | x, e, t, c, h | – |
| `nSacredD` | sacred place words by era (batch 5a; tagged `c`; read by sacred places, shared by the group and not counted towards a signature cell, §11.1) | x, e, t, c, h | – |
| `nSacredDOld` | the older eras' sacred place words, for "Old {D}" (batch 5a; tagged `c`; read by sacred places, shared by the group and not counted towards a signature cell, §11.1) | x, e, t, c, h | – |
| `nbStreetStreet` | a culture's own streets nouns for streets and districts (batch 5b; tagged `c` with their cultures; counted) | x, e, t, c, h | streets and districts |
| `nbStreetSquare` | a culture's own squares nouns for streets and districts (batch 5b; tagged `c` with their cultures; counted) | x, e, t, c, h | streets and districts |
| `nbStreetDistrict` | a culture's own districts nouns for streets and districts (batch 5b; tagged `c` with their cultures; counted) | x, e, t, c, h | streets and districts |
| `nbStreetRegion` | region words for streets and districts: six per region (batch 5b; tagged `c` and `r`; drawn only for the cultures that read the region; counted) | x, e, t, c, h | streets and districts |
| `nbInnInn` | a culture's own inn nouns for inns and taverns (batch 5b; tagged `c` with their cultures; counted) | x, e, t, c, h | inns and taverns |
| `nbInnTavern` | a culture's own tavern nouns for inns and taverns (batch 5b; tagged `c` with their cultures; counted) | x, e, t, c, h | inns and taverns |
| `nbInnWayhouse` | a culture's own wayhouse nouns for inns and taverns (batch 5b; tagged `c` with their cultures; counted) | x, e, t, c, h | inns and taverns |
| `nbInnRegion` | region words for inns and taverns: six per region (batch 5b; tagged `c` and `r`; drawn only for the cultures that read the region; counted) | x, e, t, c, h | inns and taverns |
| `nbBuildDefence` | a culture's own defence nouns for buildings and landmarks (batch 5b; tagged `c` with their cultures; counted) | x, e, t, c, h | buildings and landmarks |
| `nbBuildFaith` | a culture's own faith nouns for buildings and landmarks (batch 5b; tagged `c` with their cultures; counted) | x, e, t, c, h | buildings and landmarks |
| `nbBuildCivic` | a culture's own civic nouns for buildings and landmarks (batch 5b; tagged `c` with their cultures; counted) | x, e, t, c, h | buildings and landmarks |
| `nbBuildRegion` | region words for buildings and landmarks: six per region (batch 5b; tagged `c` and `r`; drawn only for the cultures that read the region; counted) | x, e, t, c, h | buildings and landmarks |
| `nbMonStone` | a culture's own stone nouns for monuments and statues (batch 5b; tagged `c` with their cultures; counted) | x, e, t, c, h | monuments and statues |
| `nbMonCross` | a culture's own cross nouns for monuments and statues (batch 5b; tagged `c` with their cultures; counted) | x, e, t, c, h | monuments and statues |
| `nbMonMemorial` | a culture's own memorial nouns for monuments and statues (batch 5b; tagged `c` with their cultures; counted) | x, e, t, c, h | monuments and statues |
| `nbMonRegion` | region words for monuments and statues: six per region (batch 5b; tagged `c` and `r`; drawn only for the cultures that read the region; counted) | x, e, t, c, h | monuments and statues |

## The lens and the coverage report

The tags above (`c`, `e`, `t`, `h`, `r`) are read against one shared definition, the **lens**, in `src/data/lens.json` (through `src/lens.ts`): the cultures (core, second and local tiers, each `live` or `planned`), the regions, the seven eras with the land band, the styles, the tones, the targets, and a `modules` map saying how each module's own cultures, eras and settings read in lens terms. The tables keep their own keys; the lens maps them.

`npm run coverage` measures every module's tables against the lens and writes `docs/coverage.md` and `docs/coverage.json`: signature words and shapes per culture, era-restricted entries, styles, tones, regions, shapes open to every culture per kind, thin pools, the cultures each module doesn't offer, and totals. Each module has a small adapter beside its engine (`src/<module>/coverage.ts`) that reads the tables and never runs a generator; the shared pools above are counted in every module that reads them. Targets are the numbers under `targets` in `lens.json`. Pools exempt from the minimum are listed under `poolExemptions`: `forPacks` for those left empty for a user's own packs, and `closed` for sets that are complete by nature.

`tests/coverage.test.ts` is a ratchet over the report's numbers, kept in `tests/fixtures/coverage-baseline.json`. No cell may fall below its baseline value, and a cell that has met its target must keep meeting it; cells under target don't fail the test. When a table change deliberately lowers a number (an entry removed or retagged), re-record the baseline with `CAPTURE_COVERAGE_BASELINE=1 npm test` and say so in the commit message.

### The one sentence and `npm run offers`

Every family A and B module places the same culture, era, world and region links, built by one function (`src/lensView.ts`) from `lens.json` and the generated `src/data/lens-offers.json`. A choice is offered only if choosing it changes that module's names. `npm run offers` finds that by running every engine (seeds 1, 42 and 2024, every kind, every culture it offers) and writes, per module, the runs of eras that never differ, the worlds on offer in each run, and which of the Welsh, Scottish and Cornish views differ from Celtic with no region. It takes about a quarter of a minute. `tests/lensOffers.test.ts` regenerates the file in memory and fails if the committed one is stale.

**Any brief that adds or retags tables must run `npm run offers` and commit the result.** That is how the menus grow: a new era, world or regional view appears in a module's sentence as soon as its tables give the engine something to tell apart. Never edit `lens-offers.json` by hand.

### The place modules, where and class

Place names are five focused modules, each built on the wild lands engine and its own source file (`scripts/tables/source/places.json`, built into the tables of `src/data/tables/`): lands and territories, farmland and countryside, hills and valleys, rivers and inland waters, and stars and space. (The old native place names, exploration and expansion modules have left the line-up; their engines, tables and saved presets stay, and the coverage report no longer measures them.)

- **Where:** every focused place module, each wild lands module and the first three seas and coasts modules has a three-way link: home country, newly explored country, settled lands (on home, newly explored and settled shores for the seas; newly explored and settled space for stars and space). The wild lands and waters tables carry a `settled` column beside `new`.
- **Sources:** a kind may borrow names from a retired engine through `src/places/sources.ts`, with the shares under `sourceShares` in `lens.json`: native British shapes at home (40%), colonial part 2 in newly explored country (50%) and part 2a in settled lands (60%). A borrowed entry counts in the report for the module that borrows it, as a shared pool does.
- **Class:** every kind carries `natural`, `managed` or `constructed`. The class link narrows the kind menu and shows only where a module has kinds in at least two classes; `npm run offers` records which classes each module offers.

## Shared tables (brief 4)

`src/data/lexicon.json` merges the colour, metal, number, ordinal, virtue, weather, season and direction lists of the modules (see `docs/lexicon-merge.md`); `src/data/creatures.json` holds mythic creatures per culture by habitat. Neither is read by a module yet, so no pool's output has changed.
