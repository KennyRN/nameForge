# Style tables, batch 7a-1: sorting the fantastic words

Written by `scripts/style7a/sort.mjs`. **The style tags are not in the data yet:** `src/data/` still says `h: true`; they go in with the shared style layer. The retagging below is in the data.

3921 entries are tagged `h: true` (2058 rows below, one for each word or pattern with its tags). An entry may count for more than one style. How they were sorted, first rule that fits:

1. Entries for the steam age only, and brass, aether and clockwork words: steampunk.
2. Entries for the near future and interstellar eras only: space opera.
3. Hauntings, witchcraft and the occult: high fantasy and contemporary fantasy.
4. Everything else: high fantasy.

## Counts by style

| Style | Entries |
|---|---|
| high-fantasy | 3819 |
| contemporary-fantasy | 471 |
| steampunk | 98 |
| space-opera | 3 |

## Counts by module

| Module or list | high-fantasy | contemporary-fantasy | steampunk | space-opera |
|---|---|---|---|---|
| building-names: eraShapes | 0 | 0 | 3 | 0 |
| coastsIslands | 40 | 0 | 0 | 0 |
| deity-names: domains | 0 | 0 | 1 | 0 |
| deity-names: shapes | 0 | 0 | 5 | 0 |
| desertNames | 12 | 0 | 0 | 0 |
| event-names: steampunk | 0 | 0 | 6 | 0 |
| farmland | 40 | 0 | 0 | 0 |
| forestNames | 40 | 0 | 0 | 0 |
| grasslandNames | 40 | 0 | 0 | 0 |
| hillsValleys | 40 | 0 | 0 | 0 |
| inn-names: eraShapes | 0 | 0 | 6 | 0 |
| inn-names: fantastic | 6 | 0 | 0 | 0 |
| lands | 40 | 0 | 0 | 0 |
| money-names: shapes | 2 | 0 | 5 | 0 |
| monument-names: eraShapes | 9 | 0 | 3 | 0 |
| moorNames | 39 | 0 | 0 | 0 |
| mountainNames | 40 | 0 | 0 | 0 |
| named-things: kindSet | 2 | 0 | 0 | 0 |
| named-things: shapes | 7 | 3 | 3 | 0 |
| north5a: deities/styles | 40 | 0 | 0 | 0 |
| north5a: nChartBank | 40 | 2 | 0 | 0 |
| north5a: nChartChannel | 33 | 11 | 0 | 0 |
| north5a: nChartReef | 46 | 2 | 0 | 0 |
| north5a: nCoastCove | 42 | 1 | 0 | 0 |
| north5a: nCoastHeadland | 37 | 2 | 0 | 0 |
| north5a: nCoastIsland | 39 | 9 | 0 | 0 |
| north5a: nDesertDesert | 16 | 1 | 0 | 0 |
| north5a: nDesertDune | 22 | 1 | 0 | 0 |
| north5a: nDesertRock | 16 | 1 | 0 | 0 |
| north5a: nFarmEnclosure | 35 | 1 | 0 | 0 |
| north5a: nFarmFarm | 39 | 0 | 0 | 0 |
| north5a: nFarmField | 44 | 3 | 0 | 0 |
| north5a: nGrassDown | 35 | 1 | 0 | 0 |
| north5a: nGrassPlain | 54 | 7 | 0 | 0 |
| north5a: nGrassVale | 30 | 0 | 0 | 0 |
| north5a: nHillHill | 48 | 2 | 0 | 0 |
| north5a: nHillRidge | 34 | 0 | 0 | 0 |
| north5a: nHillValley | 36 | 0 | 0 | 0 |
| north5a: nLandC | 225 | 29 | 0 | 0 |
| north5a: nLandD | 0 | 1 | 0 | 0 |
| north5a: nLandsCountry | 39 | 0 | 0 | 0 |
| north5a: nLandsParish | 36 | 21 | 0 | 0 |
| north5a: nLandsShire | 44 | 6 | 0 | 0 |
| north5a: nMoorHill | 37 | 1 | 0 | 0 |
| north5a: nMoorMoor | 44 | 18 | 0 | 0 |
| north5a: nMoorStone | 34 | 2 | 0 | 0 |
| north5a: nMountainPeak | 49 | 2 | 0 | 0 |
| north5a: nMountainRange | 33 | 0 | 0 | 0 |
| north5a: nMountainRidge | 35 | 1 | 0 | 0 |
| north5a: nRiverFalls | 34 | 0 | 0 | 0 |
| north5a: nRiverLake | 50 | 4 | 0 | 0 |
| north5a: nRiverStream | 35 | 5 | 0 | 0 |
| north5a: nRouteC | 211 | 81 | 0 | 0 |
| north5a: nRoutePilgrim | 62 | 2 | 0 | 0 |
| north5a: nRouteRoad | 83 | 26 | 0 | 0 |
| north5a: nRouteTrade | 37 | 3 | 0 | 0 |
| north5a: nSacredBuilt | 40 | 1 | 0 | 0 |
| north5a: nSacredC | 184 | 36 | 0 | 0 |
| north5a: nSacredStone | 38 | 0 | 0 | 0 |
| north5a: nSacredWater | 40 | 3 | 0 | 0 |
| north5a: nSeaBay | 44 | 2 | 0 | 0 |
| north5a: nSeaInlet | 38 | 0 | 0 | 0 |
| north5a: nSeaStrait | 36 | 12 | 0 | 0 |
| north5a: nWaterC | 228 | 41 | 1 | 0 |
| north5a: nWetBog | 37 | 1 | 0 | 0 |
| north5a: nWetIsle | 38 | 0 | 0 | 0 |
| north5a: nWetMarsh | 43 | 4 | 0 | 0 |
| north5a: nWoodClearing | 33 | 3 | 0 | 0 |
| north5a: nWoodForest | 37 | 2 | 0 | 0 |
| north5a: nWoodGrove | 49 | 6 | 0 | 0 |
| north5a: routes/cultureShapes | 40 | 0 | 0 | 0 |
| north5b: nbBuildCivic | 13 | 1 | 0 | 0 |
| north5b: nbBuildDefence | 63 | 8 | 0 | 0 |
| north5b: nbBuildFaith | 34 | 5 | 0 | 0 |
| north5b: nbInnInn | 53 | 10 | 0 | 0 |
| north5b: nbInnTavern | 28 | 3 | 0 | 0 |
| north5b: nbInnWayhouse | 36 | 13 | 0 | 0 |
| north5b: nbMonCross | 34 | 2 | 0 | 0 |
| north5b: nbMonMemorial | 49 | 17 | 0 | 0 |
| north5b: nbMonStone | 36 | 0 | 0 | 0 |
| north5b: nbStreetDistrict | 31 | 15 | 0 | 0 |
| north5b: nbStreetSquare | 32 | 17 | 0 | 0 |
| north5b: nbStreetStreet | 54 | 9 | 0 | 0 |
| places: shapes/farmland | 6 | 0 | 0 | 0 |
| places: shapes/hillsValleys | 6 | 0 | 0 | 0 |
| places: shapes/lands | 6 | 0 | 0 | 0 |
| places: shapes/riversInland | 5 | 0 | 0 | 0 |
| places: shapes/starsSpace | 5 | 0 | 0 | 0 |
| riversInland | 40 | 0 | 0 | 0 |
| route-names: shapes/pilgrim | 3 | 1 | 0 | 3 |
| route-names: shapes/rail | 0 | 0 | 7 | 0 |
| route-names: shapes/road | 5 | 1 | 0 | 0 |
| seaCharts | 40 | 0 | 0 | 0 |
| seasLakes | 40 | 0 | 0 | 0 |
| settlement-vocab: coinEmblem | 6 | 0 | 4 | 0 |
| settlement-vocab: coinMetal | 5 | 0 | 0 | 0 |
| settlement-vocab: compSteampunk | 0 | 0 | 7 | 0 |
| settlement-vocab: deedTarget | 6 | 1 | 0 | 0 |
| settlement-vocab: divineQuality | 2 | 0 | 0 | 0 |
| settlement-vocab: eraNoun | 0 | 0 | 1 | 0 |
| settlement-vocab: innItem | 3 | 2 | 0 | 0 |
| settlement-vocab: innPerson | 6 | 0 | 0 | 0 |
| settlement-vocab: moneyFixed:coin | 10 | 1 | 2 | 0 |
| settlement-vocab: moneyFixed:goods | 4 | 0 | 0 | 0 |
| settlement-vocab: moneyFixed:paper | 0 | 0 | 2 | 0 |
| settlement-vocab: moneyFixed:scrip | 0 | 0 | 1 | 0 |
| settlement-vocab: mythBeast | 9 | 0 | 0 | 0 |
| settlement-vocab: mythFuse | 7 | 1 | 0 | 0 |
| settlement-vocab: sacredLand | 2 | 0 | 0 | 0 |
| settlement-vocab: squareFixed | 0 | 0 | 2 | 0 |
| settlement-vocab: steampunkLandmark | 0 | 0 | 9 | 0 |
| settlement-vocab: steampunkMonument | 0 | 0 | 6 | 0 |
| settlement-vocab: streetSteampunk | 0 | 0 | 10 | 0 |
| settlement-vocab: streetTrades | 0 | 0 | 2 | 0 |
| street-names: steampunkDistricts | 0 | 0 | 9 | 0 |
| street-names: streets | 0 | 0 | 1 | 0 |
| time-sky: shapes | 5 | 4 | 2 | 0 |
| waters: shapes/coastsIslands | 1 | 0 | 0 | 0 |
| waters: shapes/seaCharts | 2 | 0 | 0 | 0 |
| waters: shapes/seasLakes | 2 | 0 | 0 | 0 |
| wetlandNames | 40 | 0 | 0 | 0 |
| wilds: shapes/desertNames | 5 | 0 | 0 | 0 |
| wilds: shapes/forestNames | 7 | 0 | 0 | 0 |
| wilds: shapes/grasslandNames | 4 | 0 | 0 | 0 |
| wilds: shapes/moorNames | 3 | 0 | 0 | 0 |
| wilds: shapes/mountainNames | 13 | 0 | 0 | 0 |
| wilds: shapes/wetlandNames | 2 | 0 | 0 | 0 |

## The retagging (the owner's decisions)

The first sorting was unsure of 529 rows. Each is in one of three groups. Ordinary words and real names are set in `scripts/style7a/retag.mjs`. Words tagged by mistake came mostly from one rule, in the 5a noun lists and the 5b lists of streets, inns, buildings and monuments: the ninth word of a list was made fantastic by its place. In the 5b lists a word is now fantastic only with its own mark (`Elf Walk!`).

### Ordinary kinds of thing, now realistic (85), with their eras

| Word | Eras |
|---|---|
| Assembly House | AN-EM |
| Atlantic | all eras |
| Bar Strait | all eras |
| Bone Tower | MD-EM |
| Cave Square | AN-MD |
| Cave Temple | AN-MD |
| Cocoa Board House | MO |
| Coffee Exchange | ST-MO |
| Collector's Residence | EM-MO |
| Comet | all eras |
| Cork Vale | all eras |
| Corsair's Road | MD-ST |
| Council House | MD-IS |
| Drummers' | MD-ST |
| Dungeon | MD-EM |
| Etruscan | all eras |
| Etruscan Plain | all eras |
| Fair Field | all eras |
| Fig Field | all eras |
| Ford House | MD-MO |
| Forest | all eras |
| Gallic Plain | all eras |
| Governor's Mansion | EM-ST |
| Governor's Office | EM-MO |
| Grove Rest | MD-MO |
| Hanging Tree Fort | AN-MD |
| Hearth Hall | AN-MD |
| Heroes' Plain | all eras |
| Heron Marsh | all eras |
| Hippo Bay | all eras |
| Hippo Point | all eras |
| Hog's Back | all eras |
| Horse Stone | all eras |
| Iron Tower | MD-EM |
| Lantern Tower | MD-EM |
| Latin Plain | all eras |
| Lonesome Road Halt | ST-MO |
| Maelstrom Channel | all eras |
| Maelstrom Strait | all eras |
| Magistracy | MD-EM |
| Magistrate's Office | MD-MO |
| Market Hall | MD-IS |
| Mayor's Parlour | ST-IS |
| Mead Tavern | MD-EM |
| Mine Offices | ST-MO |
| Mist Moor | all eras |
| Mistletoe Grove | all eras |
| Moorish Alley | MD-MO |
| Moorish Chapel | MD-IS |
| Moorish Emirate | MD-EM |
| Moorish Field | all eras |
| Moorish Fountain | MD-IS |
| Moorish Plain | all eras |
| Moorish Tavern | MD-IS |
| Moorish Tower | MD-ST |
| Moorish Vale | all eras |
| Mound | all eras |
| Mountain Square | all eras |
| Mountain Temple | AN-MD |
| Museum of Antiquities | ST-IS |
| Navigator's Stone | all eras |
| Oubliette | MD-EM |
| Overseas Province | EM-ST |
| Palace of the Caliph | MD-EM |
| Palace of the Shah | MD-ST |
| Palisade | AN-MD |
| Robber Knight's | MD-EM |
| Saint's Shrine | MD-IS |
| Smugglers' Road | MD-MO |
| Smugglers' Track | MD-MO |
| Snow Pass Halt | MD-MO |
| Spring Mound | all eras |
| Spring Quarter | all eras |
| Spring Shrine | all eras |
| Spring Tavern | MD-MO |
| Summit Cairn | all eras |
| Tiled Fountain | MD-IS |
| Tomb Quarter | MD-MO |
| Totem Post | all eras |
| Wassail House | MD-EM |
| Whirlpool Channel | all eras |
| Wind Valley | all eras |
| Windmill Plain | MD-IS |
| Wreckers' | MD-ST |
| Wreckers' Reef | MD-ST |

### Real famous names, removed and added to the real-names list (1)

- Etruscan League

### Folklore, myth and invention, still fantastic (396)

| Word or pattern | Tags |
|---|---|
| {creature:poss} Cairn | high-fantasy |
| {element}-{edge} | high-fantasy |
| {fanTarget}-Bane | high-fantasy |
| {fixed} | high-fantasy, steampunk |
| {fstSprite} Glade | high-fantasy |
| {heraldicBeast:poss} Road | high-fantasy |
| {mythBeast:poss} Back | high-fantasy |
| {mythBeast:poss} Barrow | high-fantasy |
| {mythBeast:poss} Bones | high-fantasy |
| {mythBeast:poss} Gate | high-fantasy |
| {mythBeast:poss} Lair | high-fantasy |
| {mythBeast:poss} Tooth | high-fantasy |
| {mythBeast} Belt | high-fantasy |
| {mythBeast} Brook | high-fantasy |
| {mythBeast} Country | high-fantasy |
| {mythBeast} Falls | high-fantasy |
| {mythBeast} Farm | high-fantasy |
| {mythBeast} Field | high-fantasy |
| {mythBeast} Fold | high-fantasy |
| {mythBeast} Gorge | high-fantasy |
| {mythBeast} Green | high-fantasy |
| {mythBeast} Heath | high-fantasy |
| {mythBeast} Hill | high-fantasy |
| {mythBeast} Hollow | high-fantasy |
| {mythBeast} Lake | high-fantasy |
| {mythBeast} Land | high-fantasy |
| {mythBeast} Manor | high-fantasy |
| {mythBeast} March | high-fantasy |
| {mythBeast} Marsh | high-fantasy |
| {mythBeast} Moor | high-fantasy |
| {mythBeast} Nebula | high-fantasy |
| {mythBeast} Pass | high-fantasy |
| {mythBeast} Peak | high-fantasy |
| {mythBeast} Plain | high-fantasy |
| {mythBeast} Plains | high-fantasy |
| {mythBeast} Pool | high-fantasy |
| {mythBeast} Province | high-fantasy |
| {mythBeast} Quarry | high-fantasy |
| {mythBeast} Ravine | high-fantasy |
| {mythBeast} Reach | high-fantasy |
| {mythBeast} Ridge | high-fantasy |
| {mythBeast} Rock | high-fantasy |
| {mythBeast} Shire | high-fantasy |
| {mythBeast} Spring | high-fantasy |
| {mythBeast} Star | high-fantasy |
| {mythBeast} Stone | high-fantasy |
| {mythBeast} Swamp | high-fantasy |
| {mythBeast} Terraces | high-fantasy |
| {mythBeast} Vale | high-fantasy |
| {mythBeast} World | high-fantasy |
| {mythFuse} Grove | high-fantasy |
| {mythFuse} Road | high-fantasy |
| {mythFuse}hold | high-fantasy |
| {mythFuse}home | high-fantasy |
| {mythFuse}wood | high-fantasy |
| {nLandC} {nDesertDune} | high-fantasy |
| {nLandC} {nFarmFarm} | high-fantasy |
| {nLandC} {nGrassDown} | high-fantasy |
| {nLandC} {nHillValley} | high-fantasy |
| {nLandC} {nLandD} | high-fantasy |
| {nLandC} {nLandsShire} | high-fantasy |
| {nLandC} {nMoorHill} | high-fantasy |
| {nLandC} {nMountainRidge} | high-fantasy |
| {nLandC} {nRiverLake} | high-fantasy |
| {nLandC} {nWetBog} | high-fantasy |
| {nLandC} {nWoodGrove} | high-fantasy |
| {nRouteC} {nRouteRoad} | high-fantasy |
| {nSacredC} {nSacredD} | high-fantasy |
| {nSacredC} {nSacredWater} | high-fantasy |
| {nWaterC} {nChartReef} | high-fantasy |
| {nWaterC} {nCoastCove} | high-fantasy |
| {nWaterC} {nSeaInlet} | high-fantasy |
| {nWaterC} {nWaterD} | high-fantasy |
| {seaMonster} Bay | high-fantasy |
| {seaMonster} Reef | high-fantasy |
| {seaMonster} Sea | high-fantasy |
| {town} Hold | high-fantasy |
| {town} Riders' Hall | high-fantasy |
| {wildMetal} Hold | high-fantasy |
| Ancestor | high-fantasy |
| Ancestor Lands | high-fantasy |
| Ancestor Pen | high-fantasy |
| Ancestor Quarter | high-fantasy |
| Ancestor Shrine | high-fantasy |
| Ancestors' | high-fantasy |
| Antlered | high-fantasy |
| Ark Guardian | high-fantasy |
| Barrow Dead Mound | high-fantasy |
| Barrow Dead's | high-fantasy |
| Barrow Dead's Howe | high-fantasy |
| Barrow of the {figure} | high-fantasy |
| Bat Lord | high-fantasy |
| Bat Lord Farm | high-fantasy |
| Bat Lord Forest | high-fantasy |
| Bat Lord Hill | high-fantasy |
| Bat Lord Inlet | high-fantasy |
| Bat Lord Island | high-fantasy |
| Bat Lord Isle | high-fantasy |
| Bat Lord Path | high-fantasy |
| Bat Lord Province | high-fantasy |
| Bat Lord Road | high-fantasy |
| Bat Lord Rock | high-fantasy |
| Bat Lord Spur | high-fantasy |
| Bat Lord Stone | high-fantasy |
| Bat Lord Track | high-fantasy |
| Bat Lord's | high-fantasy |
| Bell Under the Sea | high-fantasy |
| Bell Under the Sea Reef | high-fantasy |
| Blue Men | high-fantasy |
| Blue Men's Loch | high-fantasy |
| Blue Men's Reef | high-fantasy |
| Blue Men's Sound | high-fantasy |
| Blue Ox | high-fantasy |
| Blue Wolf | high-fantasy |
| Blue Wolf Statue | high-fantasy |
| Blue Wolf Tavern | high-fantasy |
| Bog Man's Bog | high-fantasy |
| Buried | high-fantasy |
| Buried City | high-fantasy |
| Cailleach's Path | high-fantasy |
| Cailleach's Seat | high-fantasy |
| Cailleach's Stone | high-fantasy |
| Cave Crocodile |  |
| City of {wildMetal} | high-fantasy |
| Cloud Palace | high-fantasy |
| Colossus of {deity} | high-fantasy |
| Condor Lord | high-fantasy |
| Dancing Stone | high-fantasy |
| Dead Men's | high-fantasy |
| Death Worm | high-fantasy |
| Death Worm Rock | high-fantasy |
| Devil's Stone | high-fantasy |
| Emperor Under the Mountain's Realm | high-fantasy |
| Fin Folk | high-fantasy |
| Fionn's | high-fantasy |
| Fire | high-fantasy |
| Fire Dance Court | high-fantasy |
| Flying Dutchman's | high-fantasy |
| Fox Clearing |  |
| Fox Headland |  |
| Fox Hill |  |
| Fox Lake |  |
| Fox Lands |  |
| Fox Marsh |  |
| Fox Pasture |  |
| Fox Path |  |
| Fox Reef |  |
| Fox Ridge |  |
| Fox Road |  |
| Fox Rock |  |
| Fox Track |  |
| Fox's |  |
| Glimmer | high-fantasy |
| Grey Wolf | high-fantasy |
| grimoire | high-fantasy |
| Hall of the {tree:pl} | high-fantasy |
| Halls of {town} | high-fantasy |
| Hobgoblin Green | high-fantasy |
| Hounds' |  |
| Hyena Amba |  |
| Hyena Clearing |  |
| Hyena Dune |  |
| Hyena Field |  |
| Hyena Moor |  |
| Hyena Plain |  |
| Hyena Ridge |  |
| Hyena's |  |
| Jackal Grove |  |
| Jackal Pen |  |
| Jackal Ridge |  |
| Jackal Valley |  |
| Jackal's |  |
| Jaguar |  |
| Lady of the Lake's Isle | high-fantasy |
| Lady's Lake | high-fantasy |
| Lake of the Dead | high-fantasy |
| Lamp Cove | high-fantasy |
| Lantern Bog | high-fantasy |
| Lantern Flat | high-fantasy |
| Lantern Floodplain | high-fantasy |
| Lightning | high-fantasy |
| Lightning Bird | high-fantasy |
| Lightning Bird Statue | high-fantasy |
| Lightning Desert | high-fantasy |
| Lightning Halt | high-fantasy |
| Lightning Hill | high-fantasy |
| Lightning Ridge | high-fantasy |
| Lion of the Hills |  |
| Lion's |  |
| Little People | high-fantasy |
| Little People Farm | high-fantasy |
| Little People Forest | high-fantasy |
| Little People Inlet | high-fantasy |
| Little People Island | high-fantasy |
| Little People Isle | high-fantasy |
| Little People Path | high-fantasy |
| Little People Province | high-fantasy |
| Little People Road | high-fantasy |
| Little People Spur | high-fantasy |
| Little People Stone | high-fantasy |
| Little People Track | high-fantasy |
| Little People's | high-fantasy |
| Lost | high-fantasy |
| Masked | high-fantasy |
| mirror | high-fantasy |
| Moon | high-fantasy |
| Moon Quarter | high-fantasy |
| Moon-Dark Eve / Eclipse Feast | high-fantasy |
| Moorish | high-fantasy |
| Moorish Treasure | high-fantasy |
| Mother's | high-fantasy |
| Mother's Acre | high-fantasy |
| Mother's Grove | high-fantasy |
| Mother's Meadow | high-fantasy |
| Mother's Path | high-fantasy |
| Mother's Stone | high-fantasy |
| Mother's Stream | high-fantasy |
| Nicor | high-fantasy |
| Paul Bunyan Statue | high-fantasy |
| Pillars Strait | high-fantasy |
| Plain of Delight | high-fantasy |
| Puma |  |
| Puma Farm |  |
| Puma Forest |  |
| Puma Hill |  |
| Puma Inlet |  |
| Puma Island |  |
| Puma Isle |  |
| Puma Path |  |
| Puma Province |  |
| Puma Road |  |
| Puma Spur |  |
| Puma Stone |  |
| Puma Track |  |
| Quetzal Bay |  |
| Quetzal Bog |  |
| Quetzal Channel |  |
| Quetzal Cove |  |
| Quetzal Falls |  |
| Quetzal Field |  |
| Quetzal King | high-fantasy |
| Quetzal Moor |  |
| Quetzal Path |  |
| Quetzal Range |  |
| Quetzal Road |  |
| Quetzal Spring |  |
| Quetzal Track |  |
| Quetzal Vale |  |
| Quetzal Valley |  |
| Rainmaker's Hut | high-fantasy |
| Raven |  |
| Raven's Road |  |
| Ring of {thingDomain} / Crown of {thingDomain} / the {thingDomain} Stone | high-fantasy |
| Road of the {number} Gods | high-fantasy |
| Salmon of Knowledge Fall | high-fantasy |
| Scarab |  |
| Scarab Clearing |  |
| Scarab Dune |  |
| Scarab Field |  |
| Scarab Isle |  |
| Scarab King | high-fantasy |
| Scarab Range |  |
| Scarab Stone |  |
| Scarab Valley |  |
| Sea Horse Channel |  |
| Sea Horse Inlet |  |
| Sea Horse Reef |  |
| Sea Horse Sound |  |
| Sea Palace | high-fantasy |
| Sea Wife | high-fantasy |
| Sea Wife's Reef | high-fantasy |
| Sea Wife's Strait | high-fantasy |
| Shades | high-fantasy |
| Shades' | high-fantasy |
| Shades' Alley | high-fantasy |
| Shades' Mountains | high-fantasy |
| Shades' Province | high-fantasy |
| Shades' Tower | high-fantasy |
| Skeleton Desert | high-fantasy |
| Sky | high-fantasy |
| Sky Father's Peak | high-fantasy |
| Sky Palace | high-fantasy |
| Sky Shrine | high-fantasy |
| Sky Square | high-fantasy |
| Sky Well | high-fantasy |
| Sky's | high-fantasy |
| Snow Woman | high-fantasy |
| Spider Clearing |  |
| Spider Dune |  |
| Spider Field |  |
| Spider Pasture |  |
| Spider Ridge |  |
| Spider's Hill |  |
| Spunkie's Moss | high-fantasy |
| Staff of {thingDomain} / Orb of {thingDomain} | high-fantasy |
| Star Path | high-fantasy |
| Star Path Halt | high-fantasy |
| Starborn | high-fantasy |
| Starlit Pilgrim Path | high-fantasy |
| Statue of {deity} | high-fantasy |
| Tall-Tale | high-fantasy |
| Tall-Tale Desert | high-fantasy |
| Tall-Tale Farm | high-fantasy |
| Tall-Tale Forest | high-fantasy |
| Tall-Tale Hill | high-fantasy |
| Tall-Tale Inlet | high-fantasy |
| Tall-Tale Island | high-fantasy |
| Tall-Tale Isle | high-fantasy |
| Tall-Tale Path | high-fantasy |
| Tall-Tale Province | high-fantasy |
| Tall-Tale Road | high-fantasy |
| Tall-Tale Spur | high-fantasy |
| Tall-Tale Stone | high-fantasy |
| Tall-Tale Track | high-fantasy |
| the {heraldicBeast:poss} Hoard | high-fantasy |
| The {mythBeast:poss} Waste | high-fantasy |
| The {mythBeast} Mountains | high-fantasy |
| The {mythFuse} Tree | high-fantasy |
| the {quality} Obelisk | high-fantasy |
| The {seaMonster:poss} Deep | high-fantasy |
| The Deep Halls of {town} | high-fantasy |
| the Petrified {creature} | high-fantasy |
| the Prancing {heraldicBeast} | high-fantasy |
| the Stone Knight | high-fantasy |
| Thunder Falls | high-fantasy |
| Thunder Range | high-fantasy |
| Thunder Ridge | high-fantasy |
| Thunder Valley | high-fantasy |
| Tiger's |  |
| Twin Hunter | high-fantasy |
| Twin Hunter Clearing | high-fantasy |
| Twin Hunter Headland | high-fantasy |
| Twin Hunter Hill | high-fantasy |
| Twin Hunter Lake | high-fantasy |
| Twin Hunter Lands | high-fantasy |
| Twin Hunter Marsh | high-fantasy |
| Twin Hunter Pasture | high-fantasy |
| Twin Hunter Path | high-fantasy |
| Twin Hunter Reef | high-fantasy |
| Twin Hunter Ridge | high-fantasy |
| Twin Hunter Road | high-fantasy |
| Twin Hunter Track | high-fantasy |
| Twin Hunter's | high-fantasy |
| Undying | high-fantasy |
| War Band Hills | high-fantasy |
| Water Jaguar | high-fantasy |
| Water Mother | high-fantasy |
| Water Mother Lake | high-fantasy |
| Water Mother Range | high-fantasy |
| Water Mother Ridge | high-fantasy |
| Water Mother Spring | high-fantasy |
| Water Mother Statue | high-fantasy |
| Water Mother's | high-fantasy |
| Water Mother's Marsh | high-fantasy |
| Water Mother's Shrine | high-fantasy |
| Water Palace | high-fantasy |
| Water Puma | high-fantasy |
| Water Sprite | high-fantasy |
| Water Sprite's Inlet | high-fantasy |
| Water Sprite's Marsh | high-fantasy |
| Water Sprite's Strand | high-fantasy |
| Wave Pillar | high-fantasy |
| Well of the Seven Heads | high-fantasy |
| Well of the Water Sprites | high-fantasy |
| Well of Wisdom | high-fantasy |
| Whale Rider | high-fantasy |
| Whispering Stone | high-fantasy |
| White Cattle Meadow |  |
| Wild Man | high-fantasy |
| Wild Man's Grove | high-fantasy |
| Wind | high-fantasy |
| Wind Horse | high-fantasy |
| Wind Horse Camp | high-fantasy |
| Wind Horse Desert | high-fantasy |
| Wind Horse Palace | high-fantasy |
| Wind Horse Pole | high-fantasy |
| Winged | high-fantasy |
| Winged Horse | high-fantasy |
| Wolf Clearing |  |
| Wolf Desert |  |
| Wolf Field |  |
| Wolf Forest |  |
| Wolf Grove |  |
| Wolf Lands |  |
| Wolf Moor |  |
| Wolf Mountain |  |
| Wolf Peak |  |
| Wolf Pen |  |
| Wolf Plain |  |
| Wolf Range |  |
| Wolf Realm |  |
| Wolf Ridge |  |
| Wolf Steppe |  |
| Wolf Stone |  |
| Wolf Stream |  |
| Wolf's |  |

### Real animals, now ordinary in streets, inns, buildings and monuments (53), with their eras

Only mythic beings and animals named as spirits or gods stay fantastic (Blue Wolf, Fox Spirit, Lightning Bird, Wind Horse, Great Serpent).

| Word | Eras |
|---|---|
| Bat Quarter | all eras |
| Boar Post | all eras |
| Boar Track | all eras |
| Condor Pillar | all eras |
| Condor Warriors' Hall | AN-EM |
| Condor Way | all eras |
| Condor's Rest | MD-IS |
| Eagle Pillar | all eras |
| Eagle Quarter | all eras |
| Eagle Warriors' Hall | AN-EM |
| Fox Inn | MD-IS |
| Fox Lane | all eras |
| Fox Square | all eras |
| Fox Tavern | MD-IS |
| Fox's Inn | MD-IS |
| Hyena Lane | all eras |
| Hyena Statue | all eras |
| Hyena's Halt | MD-IS |
| Jackal Statue | all eras |
| Jackal Tower | AN-EM |
| Jaguar Square | all eras |
| Jaguar Statue | all eras |
| Jaguar Warriors' Hall | AN-EM |
| Jaguar Way | all eras |
| Jaguar's Rest | MD-IS |
| Lion Tower | AN-EM |
| Monkey Tavern | MD-IS |
| Puma Quarter | all eras |
| Puma Statue | all eras |
| Quetzal Pillar | all eras |
| Quetzal's Rest | MD-IS |
| Scarab Pillar | all eras |
| Scarab Square | all eras |
| Scarab Tavern | MD-IS |
| Serpent Stone | all eras |
| Serpent Tower | AN-EM |
| Shark Tavern | MD-IS |
| Shark Warriors' Hall | AN-EM |
| Spider Pole | all eras |
| Spider's Tavern | MD-IS |
| Tiger Lane | all eras |
| Tiger Quarter | all eras |
| Tiger Statue | all eras |
| Tiger Tower | AN-EM |
| Tiger's Inn | MD-IS |
| Turtle Rest | MD-IS |
| Turtle Statue | all eras |
| Wolf Lane | all eras |
| Wolf Quarter | all eras |
| Wolf Square | all eras |
| Wolf Statue | all eras |
| Wolf Tower | AN-EM |
| Wolf's Wine House | MD-IS |

### Real animals, now ordinary in the landscape, sea, route and sacred-place lists

A plain animal, alone or with a landscape word, and the real warrior orders. A name that makes the animal a spirit, ruler, parent or mythic being stays fantastic. All take every era, but the warrior orders' names, which take the ancient to early modern eras.

Cave Crocodile, Fox Clearing, Fox Headland, Fox Hill, Fox Lake, Fox Lands, Fox Marsh, Fox Pasture, Fox Path, Fox Reef, Fox Ridge, Fox Road, Fox Rock, Fox Track, Fox's, Hounds', Hyena Amba, Hyena Clearing, Hyena Dune, Hyena Field, Hyena Moor, Hyena Plain, Hyena Ridge, Hyena's, Jackal Grove, Jackal Pen, Jackal Ridge, Jackal Valley, Jackal's, Jaguar, Lion of the Hills, Lion's, Puma, Puma Farm, Puma Forest, Puma Hill, Puma Inlet, Puma Island, Puma Isle, Puma Path, Puma Province, Puma Road, Puma Spur, Puma Stone, Puma Track, Quetzal Bay, Quetzal Bog, Quetzal Channel, Quetzal Cove, Quetzal Falls, Quetzal Field, Quetzal Moor, Quetzal Path, Quetzal Range, Quetzal Road, Quetzal Spring, Quetzal Track, Quetzal Vale, Quetzal Valley, Raven, Raven's Road, Scarab, Scarab Clearing, Scarab Dune, Scarab Field, Scarab Isle, Scarab Range, Scarab Stone, Scarab Valley, Sea Horse Channel, Sea Horse Inlet, Sea Horse Reef, Sea Horse Sound, Spider Clearing, Spider Dune, Spider Field, Spider Pasture, Spider Ridge, Spider's Hill, Tiger's, White Cattle Meadow, Wolf Clearing, Wolf Desert, Wolf Field, Wolf Forest, Wolf Grove, Wolf Lands, Wolf Moor, Wolf Mountain, Wolf Peak, Wolf Pen, Wolf Plain, Wolf Range, Wolf Realm, Wolf Ridge, Wolf Steppe, Wolf Stone, Wolf Stream, Wolf's.

### New folklore words, for review

Added where the retagging left a culture with fewer than three fantastic words in a module it had three or more in. All are plain English or words the tables already use: no loanword was added, so none was looked up.

| Culture | List | New words |
|---|---|---|
| american | nbBuildDefence | Jackalope Gate |
| american | nbInnInn | Giant Lumberjack Lodge |
| andean | nbBuildDefence | Talking Condor Tower, Golden Llama Tower |
| andean | nbInnInn | Golden Llama Rest, Stone Giant Lodge |
| andean | nbMonMemorial | Talking Condor Statue, Golden Llama Statue |
| andean | nbStreetStreet | Golden Llama Way, Stone Giant Walk, Talking Condor Walk |
| arabic | nRouteRoad | Roc Path |
| arabic | nbBuildDefence | Roc Tower |
| arabic-persian | nRouteRoad | Simurgh Road |
| aztec | nChartReef | Mountain Dwarf Reef, Hill Giant Reef |
| aztec | nCoastCove | Mountain Dwarf Beach, Hill Giant Beach |
| aztec | nFarmField | Water Dog Field |
| aztec | nGrassPlain | Hill Giant Lea, Weeping Woman Flat |
| aztec | nHillHill | Water Dog Knoll, Mountain Dwarf Knoll |
| aztec | nLandsShire | Mountain Dwarf Territory |
| aztec | nMoorMoor | Mountain Dwarf Moor |
| aztec | nMountainPeak | Mountain Dwarf Crag, Hill Giant Crag |
| aztec | nRiverLake | Water Dog Water, Mountain Dwarf Water |
| aztec | nSacredWater | Water Dog Well |
| aztec | nSeaBay | Mountain Dwarf Bay |
| aztec | nWetMarsh | Water Dog Fen, Mountain Dwarf Fen |
| aztec | nWoodGrove | Weeping Woman Copse |
| aztec | nbBuildDefence | Weeping Woman Tower |
| aztec | nbInnInn | Water Dog Rest |
| aztec | nbMonMemorial | Weeping Woman Statue, Water Dog Statue |
| aztec | nbStreetStreet | Water Dog Way, Mountain Dwarf Way |
| bantu | nDesertDune | Water Python Sands |
| bantu | nFarmField | Forest Ogre Field |
| bantu | nGrassPlain | Giant Lea |
| bantu | nMoorMoor | Cloud Serpent Moor |
| bantu | nRiverLake | Forest Ogre Water |
| bantu | nRouteRoad | Water Python Path |
| bantu | nSacredWater | Forest Ogre Well |
| bantu | nSeaBay | Cloud Serpent Inlet |
| bantu | nWoodGrove | Water Python Copse |
| bantu | nbBuildDefence | Water Python Tower, Forest Ogre Tower |
| bantu | nbMonMemorial | Water Python Statue |
| byzantine | nRouteRoad | Griffin Road |
| byzantine | nbBuildDefence | Griffin Gate, Phoenix Gate |
| celtic | nMoorMoor | Banshee Waste |
| celtic | nWoodGrove | Fairy Spinney |
| celtic | nbBuildDefence | Kelpie Tower, Fairy Tower, Banshee Gate |
| celtic | nbInnInn | Banshee Lodge, Kelpie Lodge, Fairy Lodge |
| celtic | nbMonMemorial | Kelpie Statue, Fairy Statue, Banshee Tablet |
| celtic | nbStreetStreet | Fairy Way, Banshee Walk, Kelpie Walk |
| chinese | nChartReef | Jade Rabbit Rock |
| chinese | nCoastCove | Jade Rabbit Creek |
| chinese | nDesertDune | Immortal Sands |
| chinese | nGrassPlain | Dragon King Flat |
| chinese | nHillHill | Mountain Ghost Knoll |
| chinese | nLandsShire | Jade Rabbit Domain |
| chinese | nMountainPeak | Jade Rabbit Tor |
| chinese | nRiverLake | Mountain Ghost Water |
| chinese | nWetMarsh | Mountain Ghost Fen |
| chinese | nWoodGrove | Immortal Copse |
| chinese | nbBuildDefence | Immortal Tower |
| chinese | nbInnInn | Jade Rabbit Lodge, Dragon King Lodge |
| chinese | nbStreetStreet | Jade Rabbit Walk |
| cornish | nChartReef | Giant Ledge |
| dutch | nRouteRoad | Water Wolf Path |
| dutch | nbBuildDefence | Water Wolf Tower |
| egyptian | nDesertDune | Ghoul Sands |
| egyptian | nFarmField | Sphinx Acre, Griffin Acre |
| egyptian | nGrassPlain | Phoenix Flat |
| egyptian | nHillHill | Sphinx Down, Griffin Down |
| egyptian | nMoorMoor | Griffin Heath |
| egyptian | nMountainPeak | Griffin Tor, Phoenix Tor |
| egyptian | nRiverLake | Sphinx Tarn |
| egyptian | nWetMarsh | Sphinx Mere |
| egyptian | nWoodGrove | Ghoul Copse, Sphinx Spinney |
| egyptian | nbBuildDefence | Sphinx Gate, Griffin Gate |
| egyptian | nbInnInn | Griffin Lodge |
| egyptian | nbMonMemorial | Sphinx Memorial, Griffin Memorial |
| egyptian | nbStreetStreet | Griffin Walk, Phoenix Walk |
| ethiopian | nCoastCove | Forest Giant Beach |
| ethiopian | nDesertDune | Serpent King Waste |
| ethiopian | nFarmField | Forest Giant Acre |
| ethiopian | nGrassPlain | Ghost Flat |
| ethiopian | nHillHill | Forest Giant Down |
| ethiopian | nMoorMoor | Dragon Heath |
| ethiopian | nMountainPeak | Dragon Tor |
| ethiopian | nRiverLake | Forest Giant Tarn |
| ethiopian | nRouteRoad | Forest Giant Road |
| ethiopian | nWoodGrove | Serpent King Spinney |
| ethiopian | nbBuildDefence | Forest Giant Gate, Dragon Gate |
| ethiopian | nbInnInn | Dragon Lodge |
| ethiopian | nbMonMemorial | Forest Giant Memorial |
| ethiopian | nbStreetStreet | Dragon Walk |
| french | nGrassPlain | Dragon Plain |
| french | nRouteRoad | Dragon Path |
| french | nbBuildDefence | Fairy Tower |
| greek | nGrassPlain | Satyr Plain |
| greek | nRouteRoad | Nymph Path |
| greek | nbBuildDefence | Nymph Tower |
| greek-byzantine | nGrassPlain | Griffin Flat |
| greek-byzantine | nRouteRoad | Griffin Road |
| iberian | nFarmField | Moorish Maiden Meadow |
| iberian | nGrassPlain | Moorish Maiden Lea, Werewolf Lea |
| iberian | nLandsShire | Moorish Maiden Lordship |
| iberian | nRouteRoad | Giant Path |
| iberian | nSacredWater | Werewolf Spring |
| indian | nbBuildDefence | Rakshasa Gate |
| irish | nChartReef | Pooka Ledge, Pooka Reef |
| irish | nSeaBay | Pooka Basin, Pooka Bay |
| italian | nGrassPlain | Werewolf Lea |
| italian | nLandsShire | Werewolf Lordship |
| italian | nRouteRoad | Witch Path |
| italian | nbBuildDefence | Witch Tower |
| japanese | nbBuildDefence | Water Goblin Gate |
| japanese | nbInnInn | Mountain Goblin Lodge |
| japanese | nbStreetStreet | Mountain Goblin Walk |
| korean | nbBuildDefence | Nine-Tailed Fox Tower, Goblin Gate |
| korean | nbInnInn | Dragon Rest |
| korean | nbMonMemorial | Nine-Tailed Fox Statue, Goblin Memorial |
| korean | nbStreetStreet | Dragon Way, Goblin Walk |
| maya | nChartReef | Stone Giant Reef |
| maya | nCoastCove | Stone Giant Beach |
| maya | nFarmField | Forest Dwarf Field |
| maya | nGrassPlain | Cave Lord Lea |
| maya | nHillHill | Forest Dwarf Knoll |
| maya | nMoorMoor | Stone Giant Moor |
| maya | nMountainPeak | Stone Giant Crag |
| maya | nRiverLake | Forest Dwarf Water |
| maya | nSacredWater | Forest Dwarf Well |
| maya | nSeaBay | Stone Giant Bay |
| maya | nWetMarsh | Forest Dwarf Fen |
| maya | nbBuildDefence | Cave Lord Fort, Forest Dwarf Tower |
| maya | nbInnInn | Forest Dwarf Rest, Stone Giant Rest |
| maya | nbMonMemorial | Cave Lord Tablet, Forest Dwarf Statue |
| maya | nbStreetStreet | Forest Dwarf Way, Stone Giant Way, Cave Lord Way |
| mongol | nFarmField | Iron Ogre Field, Desert Ghost Field |
| mongol | nGrassPlain | Iron Ogre Plain, Many-Headed Giant Flat |
| mongol | nHillHill | Iron Ogre Knoll |
| mongol | nLandsShire | Desert Ghost Territory |
| mongol | nMoorMoor | Desert Ghost Moor, Many-Headed Giant Heath |
| mongol | nMountainPeak | Desert Ghost Crag, Many-Headed Giant Tor |
| mongol | nRiverLake | Iron Ogre Water |
| mongol | nRouteRoad | Wind Horse Path |
| mongol | nWoodGrove | Wind Horse Copse |
| mongol | nbBuildDefence | Wind Horse Tower |
| mongol | nbStreetStreet | Iron Ogre Way, Many-Headed Giant Walk |
| norse | nChartReef | Kraken Rock |
| norse | nRouteRoad | Giant Road |
| norse | nSeaBay | Kraken Inlet |
| persian | nRouteRoad | Demon Path |
| persian | nbBuildDefence | Simurgh Gate |
| polynesian | nbBuildDefence | Little People's Gate |
| polynesian | nbInnInn | Giant Octopus Inn, Talking Shark Inn |
| polynesian | nbMonMemorial | Little People's Memorial |
| portuguese | nFarmField | Moorish Maiden Field |
| portuguese | nGrassPlain | Moorish Maiden Flat, Mermaid Flat |
| portuguese | nLandsShire | Moorish Maiden Territory |
| portuguese | nRouteRoad | Werewolf Road |
| portuguese | nSacredWater | Mermaid Well |
| portuguese | nSeaBay | Werewolf Bay |
| portuguese | nWetMarsh | Mermaid Fen |
| portuguese | nbBuildDefence | Werewolf Gate, Moorish Maiden Fort |
| portuguese | nbMonMemorial | Werewolf Memorial |
| roman | nGrassPlain | Griffin Plain |
| roman | nRouteRoad | Faun Path |
| roman | nbBuildDefence | Faun Tower |
| scandinavian | nChartReef | Water Horse Rock |
| scandinavian | nRouteRoad | Water Horse Way |
| scandinavian | nSeaBay | Troll Inlet |
| scandinavian | nbInnInn | Water Horse Rest |
| scottish | nChartReef | Blue Men Ledge |
| slavic | nRouteRoad | Wood Sprite Path |
| slavic | nbBuildDefence | Wood Sprite Tower |
| spanish | nFarmField | Werewolf Meadow |
| spanish | nGrassPlain | Werewolf Lea, Moorish Maiden Lea |
| spanish | nLandsShire | Werewolf Lordship |
| spanish | nRouteRoad | Giant Path |
| spanish | nSacredWater | Moorish Maiden Spring |
| spanish | nbBuildDefence | Giant Tower, Werewolf Gate, Moorish Maiden Gate |
| spanish | nbInnInn | Werewolf Lodge |
| spanish | nbStreetStreet | Werewolf Walk |
| steppe | nDesertDune | Many-Headed Giant Waste |
| steppe | nFarmField | Many-Headed Giant Acre, Winged Horse Meadow |
| steppe | nGrassPlain | Many-Headed Giant Plain, Winged Horse Lea |
| steppe | nHillHill | Winged Horse Hill |
| steppe | nLandsShire | Many-Headed Giant Domain |
| steppe | nMoorMoor | Winged Horse Waste, Wind Horse Waste |
| steppe | nMountainPeak | Wind Horse Peak, Many-Headed Giant Peak |
| steppe | nRiverLake | Winged Horse Lake, Wind Horse Lake |
| steppe | nRouteRoad | Winged Horse Path |
| steppe | nWetMarsh | Winged Horse Marsh |
| steppe | nWoodGrove | Many-Headed Giant Spinney, Winged Horse Grove |
| turkic | nDesertDune | Many-Headed Giant Sands |
| turkic | nFarmField | Phoenix Field, Water Fairy Field |
| turkic | nGrassPlain | Winged Horse Flat, Many-Headed Giant Flat |
| turkic | nHillHill | Phoenix Knoll |
| turkic | nLandsShire | Water Fairy Territory |
| turkic | nMoorMoor | Water Fairy Moor, Winged Horse Heath |
| turkic | nMountainPeak | Water Fairy Crag, Winged Horse Tor |
| turkic | nRiverLake | Phoenix Water, Water Fairy Water |
| turkic | nRouteRoad | Many-Headed Giant Path |
| turkic | nWetMarsh | Phoenix Fen |
| turkic | nWoodGrove | Many-Headed Giant Copse, Phoenix Copse |
| turkic | nbBuildDefence | Many-Headed Giant Tower, Phoenix Tower |
| turkic | nbInnInn | Phoenix Rest |
| turkic | nbMonMemorial | Many-Headed Giant Statue |
| turkic | nbStreetStreet | Phoenix Way, Winged Horse Walk |
| welsh | nFarmField | Water Monster Acre |
| welsh | nGrassPlain | Water Monster Plain |
| west-african | nDesertDune | Forest Dwarf Sands |
| west-african | nFarmField | Forest Dwarf Field |
| west-african | nGrassPlain | Forest Dwarf Flat |
| west-african | nHillHill | Water Mother Down |
| west-african | nMoorMoor | Water Mother Heath |
| west-african | nMountainPeak | Spider Trickster Tor |
| west-african | nRiverLake | Water Mother Tarn |
| west-african | nRouteRoad | Spider Trickster Way |
| west-african | nWoodGrove | Forest Dwarf Copse |
| west-african | nbBuildDefence | Spider Trickster Fort, Forest Dwarf Fort |
| west-african | nbInnInn | Forest Dwarf Inn |
| west-african | nbMonMemorial | Spider Trickster Tablet |

**Italian lands:** Principality (ordinary, medieval to the steam age) takes the place of the removed Etruscan League. It is an English word, so no look-up was needed.

## Every row

| Word or pattern | Tags | Entries | Files |
|---|---|---|---|
| {creature:poss} Cairn | high-fantasy | 1 | monument-names |
| {directionAdj} Airship Road | steampunk | 1 | route-names |
| {element}-{edge} | high-fantasy | 1 | named-things |
| {fanTarget}-Bane | high-fantasy | 1 | named-things |
| {figure} of the Great Engine | steampunk | 1 | deity-names |
| {fixed} | high-fantasy | 2 | money-names |
| {fixed} | steampunk | 3 | money-names |
| {fstSprite} Glade | high-fantasy | 1 | wilds |
| {gearWord}-{coinWord} | steampunk | 1 | money-names |
| {goods} Panic of {year} | steampunk | 1 | event-names |
| {heraldicBeast:poss} Road | high-fantasy | 1 | route-names |
| {mythBeast:poss} Back | high-fantasy | 1 | wilds |
| {mythBeast:poss} Barrow | high-fantasy | 1 | wilds |
| {mythBeast:poss} Bones | high-fantasy | 1 | wilds |
| {mythBeast:poss} Gate | high-fantasy | 1 | wilds |
| {mythBeast:poss} Lair | high-fantasy | 1 | wilds |
| {mythBeast:poss} Tooth | high-fantasy | 1 | wilds |
| {mythBeast} Belt | high-fantasy | 1 | places |
| {mythBeast} Brook | high-fantasy | 1 | places |
| {mythBeast} Country | high-fantasy | 1 | places |
| {mythBeast} Falls | high-fantasy | 1 | places |
| {mythBeast} Farm | high-fantasy | 1 | places |
| {mythBeast} Field | high-fantasy | 1 | places |
| {mythBeast} Fold | high-fantasy | 1 | places |
| {mythBeast} Gorge | high-fantasy | 1 | wilds |
| {mythBeast} Green | high-fantasy | 1 | places |
| {mythBeast} Heath | high-fantasy | 1 | wilds |
| {mythBeast} Hill | high-fantasy | 1 | places |
| {mythBeast} Hollow | high-fantasy | 1 | places |
| {mythBeast} Lake | high-fantasy | 2 | places, wilds |
| {mythBeast} Land | high-fantasy | 1 | places |
| {mythBeast} Manor | high-fantasy | 1 | places |
| {mythBeast} March | high-fantasy | 1 | places |
| {mythBeast} Marsh | high-fantasy | 1 | wilds |
| {mythBeast} Moor | high-fantasy | 1 | wilds |
| {mythBeast} Nebula | high-fantasy | 1 | places |
| {mythBeast} Pass | high-fantasy | 1 | wilds |
| {mythBeast} Peak | high-fantasy | 1 | wilds |
| {mythBeast} Plain | high-fantasy | 1 | wilds |
| {mythBeast} Plains | high-fantasy | 1 | wilds |
| {mythBeast} Pool | high-fantasy | 1 | places |
| {mythBeast} Province | high-fantasy | 1 | places |
| {mythBeast} Quarry | high-fantasy | 1 | places |
| {mythBeast} Ravine | high-fantasy | 1 | places |
| {mythBeast} Reach | high-fantasy | 1 | places |
| {mythBeast} Ridge | high-fantasy | 1 | places |
| {mythBeast} Rock | high-fantasy | 1 | wilds |
| {mythBeast} Shire | high-fantasy | 1 | places |
| {mythBeast} Spring | high-fantasy | 1 | places |
| {mythBeast} Star | high-fantasy | 1 | places |
| {mythBeast} Stone | high-fantasy | 2 | places, wilds |
| {mythBeast} Swamp | high-fantasy | 1 | wilds |
| {mythBeast} Terraces | high-fantasy | 1 | places |
| {mythBeast} Vale | high-fantasy | 1 | places |
| {mythBeast} World | high-fantasy | 1 | places |
| {mythFuse} Grove | high-fantasy | 1 | wilds |
| {mythFuse} Road | high-fantasy | 1 | wilds |
| {mythFuse}hold | high-fantasy | 1 | wilds |
| {mythFuse}home | high-fantasy | 1 | wilds |
| {mythFuse}wood | high-fantasy | 1 | wilds |
| {nLandC} {nDesertDune} | high-fantasy | 12 | north5a |
| {nLandC} {nFarmFarm} | high-fantasy | 35 | north5a |
| {nLandC} {nGrassDown} | high-fantasy | 35 | north5a |
| {nLandC} {nHillValley} | high-fantasy | 35 | north5a |
| {nLandC} {nLandD} | high-fantasy | 45 | north5a |
| {nLandC} {nLandsShire} | high-fantasy | 35 | north5a |
| {nLandC} {nMoorHill} | high-fantasy | 34 | north5a |
| {nLandC} {nMountainRidge} | high-fantasy | 35 | north5a |
| {nLandC} {nRiverLake} | high-fantasy | 35 | north5a |
| {nLandC} {nWetBog} | high-fantasy | 35 | north5a |
| {nLandC} {nWoodGrove} | high-fantasy | 35 | north5a |
| {nRouteC} {nRouteRoad} | high-fantasy | 40 | north5a |
| {nSacredC} {nSacredD} | high-fantasy | 5 | north5a |
| {nSacredC} {nSacredWater} | high-fantasy | 35 | north5a |
| {nWaterC} {nChartReef} | high-fantasy | 35 | north5a |
| {nWaterC} {nCoastCove} | high-fantasy | 35 | north5a |
| {nWaterC} {nSeaInlet} | high-fantasy | 35 | north5a |
| {nWaterC} {nWaterD} | high-fantasy | 15 | north5a |
| {place} Exhibition of {year} | steampunk | 1 | event-names |
| {seaMonster} Bay | high-fantasy | 1 | waters |
| {seaMonster} Reef | high-fantasy | 1 | waters |
| {seaMonster} Sea | high-fantasy | 1 | waters |
| {steampunkLandmark} | steampunk | 1 | building-names |
| {steampunkMonument} | steampunk | 1 | monument-names |
| {streetSteampunk} | steampunk | 1 | street-names |
| {surname} {steampunkLandmark} | steampunk | 1 | building-names |
| {surname} {steampunkMonument} | steampunk | 1 | monument-names |
| {town} {steampunkLandmark} | steampunk | 1 | building-names |
| {town} {steampunkMonument} | steampunk | 1 | monument-names |
| {town} Hold | high-fantasy | 1 | wilds |
| {town} Overhead | steampunk | 1 | route-names |
| {town} Riders' Hall | high-fantasy | 1 | wilds |
| {town} Skyway | steampunk | 1 | route-names |
| {wildMetal} Hold | high-fantasy | 1 | wilds |
| Aether | steampunk | 1 | settlement-vocab |
| Aether Crash | steampunk | 1 | event-names |
| Aether Exchange | steampunk | 1 | settlement-vocab |
| Aether Lane {numberWord} | steampunk | 1 | route-names |
| Aether Note | steampunk | 1 | settlement-vocab |
| Aether Obelisk | steampunk | 1 | settlement-vocab |
| Aether Spire | steampunk | 1 | settlement-vocab |
| Aether Terrace | steampunk | 1 | settlement-vocab |
| Aether Works | steampunk | 2 | settlement-vocab, street-names |
| Aethersmiths | steampunk | 1 | settlement-vocab |
| Afrit | high-fantasy | 2 | north5a |
| Afrit Falls | high-fantasy | 2 | north5a |
| Afrit Pen | high-fantasy | 2 | north5a |
| Afrit Ridge | high-fantasy | 2 | north5a |
| Afrit Rock | high-fantasy | 2 | north5a |
| Afrit Stone | high-fantasy | 6 | north5a, north5b |
| Afrit Wadi | high-fantasy | 2 | north5a |
| Afrit's Halt | high-fantasy | 2 | north5b |
| Afrit's Ridge | high-fantasy | 2 | north5a |
| Airship | steampunk | 1 | settlement-vocab |
| Airship Docks | steampunk | 1 | street-names |
| Airship Mast | steampunk | 2 | settlement-vocab |
| Airship Scrip | steampunk | 1 | settlement-vocab |
| Alpine Fairy Meadow | high-fantasy | 1 | north5a |
| Ancestor | high-fantasy | 1 | north5a |
| Ancestor Lands | high-fantasy | 2 | north5a |
| Ancestor Pen | high-fantasy | 1 | north5a |
| Ancestor Quarter | high-fantasy | 1 | north5b |
| Ancestor Shrine | high-fantasy | 1 | north5b |
| Ancestors' | high-fantasy | 2 | north5a |
| Antlered | high-fantasy | 1 | north5a |
| Apsara | high-fantasy | 1 | north5a |
| Apsara Desert | high-fantasy | 1 | north5a |
| Apsara Farm | high-fantasy | 1 | north5a |
| Apsara Forest | high-fantasy | 1 | north5a |
| Apsara Hill | high-fantasy | 1 | north5a |
| Apsara Inlet | high-fantasy | 1 | north5a |
| Apsara Island | high-fantasy | 1 | north5a |
| Apsara Isle | high-fantasy | 1 | north5a |
| Apsara Path | high-fantasy | 1 | north5a |
| Apsara Province | high-fantasy | 1 | north5a |
| Apsara Road | high-fantasy | 1 | north5a |
| Apsara Spur | high-fantasy | 1 | north5a |
| Apsara Stone | high-fantasy | 1 | north5a |
| Apsara Track | high-fantasy | 1 | north5a |
| Ark Guardian | high-fantasy | 1 | north5a |
| Banshee | high-fantasy, contemporary-fantasy | 1 | north5a |
| Banshee Gate | high-fantasy, contemporary-fantasy | 1 | north5b |
| Banshee Inn | high-fantasy, contemporary-fantasy | 1 | north5b |
| Banshee Lane | high-fantasy, contemporary-fantasy | 1 | north5b |
| Banshee Lodge | high-fantasy, contemporary-fantasy | 1 | north5b |
| Banshee Memorial | high-fantasy, contemporary-fantasy | 1 | north5b |
| Banshee Quarter | high-fantasy, contemporary-fantasy | 1 | north5b |
| Banshee Tablet | high-fantasy, contemporary-fantasy | 1 | north5b |
| Banshee Tower | high-fantasy, contemporary-fantasy | 1 | north5b |
| Banshee Walk | high-fantasy, contemporary-fantasy | 1 | north5b |
| Banshee Waste | high-fantasy, contemporary-fantasy | 1 | north5a |
| Banshee's | high-fantasy, contemporary-fantasy | 2 | north5a |
| Barrow Dead Mound | high-fantasy | 1 | north5b |
| Barrow Dead's | high-fantasy | 2 | north5a |
| Barrow Dead's Howe | high-fantasy | 1 | north5a |
| Barrow Ghost | high-fantasy, contemporary-fantasy | 1 | north5a |
| Barrow of the {figure} | high-fantasy | 1 | monument-names |
| Basilisk | high-fantasy | 2 | settlement-vocab |
| Bat Lord | high-fantasy | 1 | north5a |
| Bat Lord Farm | high-fantasy | 1 | north5a |
| Bat Lord Forest | high-fantasy | 1 | north5a |
| Bat Lord Hill | high-fantasy | 1 | north5a |
| Bat Lord Inlet | high-fantasy | 1 | north5a |
| Bat Lord Island | high-fantasy | 1 | north5a |
| Bat Lord Isle | high-fantasy | 1 | north5a |
| Bat Lord Path | high-fantasy | 1 | north5a |
| Bat Lord Province | high-fantasy | 1 | north5a |
| Bat Lord Road | high-fantasy | 1 | north5a |
| Bat Lord Rock | high-fantasy | 1 | north5a |
| Bat Lord Spur | high-fantasy | 1 | north5a |
| Bat Lord Stone | high-fantasy | 1 | north5a |
| Bat Lord Track | high-fantasy | 1 | north5a |
| Bat Lord's | high-fantasy | 1 | north5a |
| Bell Under the Sea | high-fantasy | 1 | north5a |
| Bell Under the Sea Reef | high-fantasy | 1 | north5a |
| Black Dog | high-fantasy, contemporary-fantasy | 2 | north5a |
| Black Dog Moor | high-fantasy, contemporary-fantasy | 1 | north5a |
| Black Dog's | high-fantasy, contemporary-fantasy | 1 | north5a |
| Black Shuck | high-fantasy, contemporary-fantasy | 1 | north5a |
| Black Shuck Head | high-fantasy, contemporary-fantasy | 1 | north5a |
| Blue Men | high-fantasy | 1 | north5a |
| Blue Men Ledge | high-fantasy | 1 | north5a |
| Blue Men's Loch | high-fantasy | 1 | north5a |
| Blue Men's Reef | high-fantasy | 1 | north5a |
| Blue Men's Sound | high-fantasy | 1 | north5a |
| Blue Ox | high-fantasy | 1 | north5a |
| Blue Wolf | high-fantasy | 1 | north5a |
| Blue Wolf Statue | high-fantasy | 1 | north5b |
| Blue Wolf Tavern | high-fantasy | 1 | north5b |
| Bog Goddess's Bog | high-fantasy | 1 | north5a |
| Bog Man's Bog | high-fantasy | 1 | north5a |
| Bog Spirit's Bog | high-fantasy | 1 | north5a |
| Bog Troll's Bog | high-fantasy | 2 | north5a |
| Boggart | high-fantasy, contemporary-fantasy | 1 | north5a |
| Boggart Bog | high-fantasy, contemporary-fantasy | 1 | north5a |
| Boiler Yard | steampunk | 1 | settlement-vocab |
| Brass {emblem} | steampunk | 1 | money-names |
| Brass Line | steampunk | 1 | route-names |
| Brass Observatory | steampunk | 1 | settlement-vocab |
| Brass Parade | steampunk | 1 | settlement-vocab |
| Brass Quarter | steampunk | 1 | street-names |
| Brass Revolution | steampunk | 1 | event-names |
| Brass Titan | steampunk | 1 | settlement-vocab |
| Brownie | high-fantasy | 1 | north5a |
| Brownie Farm | high-fantasy | 3 | north5a |
| Brownie Tavern | high-fantasy | 1 | north5b |
| Brownie Tower | high-fantasy | 1 | north5b |
| Brownie's | high-fantasy | 1 | north5a |
| Brownie's Field | high-fantasy | 1 | north5a |
| Brownie's Glade | high-fantasy | 1 | north5a |
| Brownie's Shieling | high-fantasy | 1 | north5a |
| Brownie's Yard | high-fantasy | 1 | north5a |
| Buried | high-fantasy | 13 | north5a |
| Buried City | high-fantasy | 1 | north5a |
| Cailleach's Path | high-fantasy | 1 | north5a |
| Cailleach's Seat | high-fantasy | 1 | north5a |
| Cailleach's Stone | high-fantasy | 1 | north5a |
| Cave Lord Fort | high-fantasy | 1 | north5b |
| Cave Lord Lea | high-fantasy | 1 | north5a |
| Cave Lord Tablet | high-fantasy | 1 | north5b |
| Cave Lord Way | high-fantasy | 1 | north5b |
| Cenote Serpent | high-fantasy | 1 | north5a |
| Centaur | high-fantasy | 2 | north5a |
| Centaur's Ring | high-fantasy | 2 | north5a |
| Centaurs' | high-fantasy | 1 | north5a |
| Chalk Giant's Down | high-fantasy | 1 | north5a |
| Christmas Goblin | high-fantasy | 1 | north5a |
| City of {wildMetal} | high-fantasy | 1 | wilds |
| Clock Tower | steampunk | 1 | settlement-vocab |
| Clockmakers' Row | steampunk | 1 | street-names |
| Clockwork Colossus | steampunk | 1 | settlement-vocab |
| Clockwork Crown | steampunk | 1 | settlement-vocab |
| Clockwork Tower | steampunk | 1 | settlement-vocab |
| Cloud Palace | high-fantasy | 1 | north5b |
| Cloud Serpent Inlet | high-fantasy | 1 | north5a |
| Cloud Serpent Moor | high-fantasy | 1 | north5a |
| Cog | steampunk | 1 | settlement-vocab |
| Cog Alley | steampunk | 1 | settlement-vocab |
| Colossus of {deity} | high-fantasy | 1 | monument-names |
| Combe of the Piskies | high-fantasy | 1 | north5a |
| Condor Lord | high-fantasy | 1 | north5a |
| Crossroads Haunt | high-fantasy, contemporary-fantasy | 13 | north5b |
| Crystal Ball | high-fantasy, contemporary-fantasy | 1 | settlement-vocab |
| Cursed | high-fantasy, contemporary-fantasy | 1 | north5a |
| Cursed Lamp | high-fantasy, contemporary-fantasy | 1 | north5a |
| Cursed Tomb | high-fantasy, contemporary-fantasy | 1 | north5a |
| Dancing Stone | high-fantasy | 1 | north5a |
| Dead Men's | high-fantasy | 1 | north5a |
| Death Worm | high-fantasy | 1 | north5a |
| Death Worm Rock | high-fantasy | 1 | north5a |
| Demon | high-fantasy | 2 | north5a, settlement-vocab |
| Demon Desert | high-fantasy | 1 | north5a |
| Demon Field | high-fantasy | 1 | north5a |
| Demon Lands | high-fantasy | 1 | north5a |
| Demon Moor | high-fantasy | 1 | north5a |
| Demon Path | high-fantasy | 1 | north5a |
| Demon Pen | high-fantasy | 1 | north5a |
| Demon Plain | high-fantasy | 1 | north5a |
| Demon Quarter | high-fantasy | 1 | north5b |
| Demon Range | high-fantasy | 1 | north5a |
| Demon Stone | high-fantasy | 3 | north5a, north5b |
| Demon Stream | high-fantasy | 1 | north5a |
| Demon Tower | high-fantasy | 1 | north5b |
| Demon's | high-fantasy | 2 | north5a |
| Demon's Hill | high-fantasy | 1 | north5a |
| Demon's Isle | high-fantasy | 1 | north5a |
| Demon's Peak | high-fantasy | 1 | north5a |
| Demon's Tea House | high-fantasy | 1 | north5b |
| Desert Ghost Crag | high-fantasy, contemporary-fantasy | 1 | north5a |
| Desert Ghost Field | high-fantasy, contemporary-fantasy | 1 | north5a |
| Desert Ghost Moor | high-fantasy, contemporary-fantasy | 1 | north5a |
| Desert Ghost Territory | high-fantasy, contemporary-fantasy | 1 | north5a |
| Devil's Stone | high-fantasy | 1 | north5a |
| Difference Engine Hall | steampunk | 1 | settlement-vocab |
| Djinn | high-fantasy | 2 | north5a |
| Djinn Alley | high-fantasy | 2 | north5b |
| Djinn Desert | high-fantasy | 2 | north5a |
| Djinn Farm | high-fantasy | 2 | north5a |
| Djinn Grove | high-fantasy | 2 | north5a |
| Djinn Kingdom | high-fantasy | 2 | north5a |
| Djinn Lake | high-fantasy | 2 | north5a |
| Djinn Mountain | high-fantasy | 2 | north5a |
| Djinn Pasture | high-fantasy | 2 | north5a |
| Djinn Pillar | high-fantasy | 2 | north5b |
| Djinn Range | high-fantasy | 2 | north5a |
| Djinn Shrine | high-fantasy | 2 | north5b |
| Djinn Spring | high-fantasy | 2 | north5a |
| Djinn's | high-fantasy | 4 | north5a |
| Djinn's Hill | high-fantasy | 4 | north5a |
| Djinn's Inn | high-fantasy | 2 | north5b |
| Djinn's Isle | high-fantasy | 2 | north5a |
| Dragon | high-fantasy | 14 | north5a, settlement-vocab |
| Dragon Crown | high-fantasy | 1 | settlement-vocab |
| Dragon Gate | high-fantasy | 1 | north5b |
| Dragon Hall | high-fantasy | 1 | north5b |
| Dragon Heath | high-fantasy | 1 | north5a |
| Dragon Inn | high-fantasy | 1 | north5b |
| Dragon King | high-fantasy | 2 | north5a |
| Dragon King Flat | high-fantasy | 1 | north5a |
| Dragon King Lodge | high-fantasy | 1 | north5b |
| Dragon King's | high-fantasy | 1 | north5a |
| Dragon King's Bay | high-fantasy | 1 | north5a |
| Dragon King's Bog | high-fantasy | 1 | north5a |
| Dragon King's Channel | high-fantasy | 1 | north5a |
| Dragon King's Cove | high-fantasy | 1 | north5a |
| Dragon King's Falls | high-fantasy | 1 | north5a |
| Dragon King's Field | high-fantasy | 1 | north5a |
| Dragon King's Moor | high-fantasy | 1 | north5a |
| Dragon King's Path | high-fantasy | 1 | north5a |
| Dragon King's Range | high-fantasy | 1 | north5a |
| Dragon King's Road | high-fantasy | 1 | north5a |
| Dragon King's Spring | high-fantasy | 1 | north5a |
| Dragon King's Track | high-fantasy | 1 | north5a |
| Dragon King's Vale | high-fantasy | 1 | north5a |
| Dragon King's Valley | high-fantasy | 1 | north5a |
| Dragon Lake | high-fantasy | 2 | north5a |
| Dragon Lane | high-fantasy | 2 | north5b |
| Dragon Lodge | high-fantasy | 1 | north5b |
| Dragon Memorial | high-fantasy | 1 | north5b |
| Dragon Moon / Witch Moon / Ghost Moon | high-fantasy, contemporary-fantasy | 1 | time-sky |
| Dragon Path | high-fantasy | 1 | north5a |
| Dragon Plain | high-fantasy | 1 | north5a |
| Dragon Point | high-fantasy | 1 | north5a |
| Dragon Quarter | high-fantasy | 2 | north5b |
| Dragon Rest | high-fantasy | 1 | north5b |
| Dragon Scale | high-fantasy | 1 | settlement-vocab |
| Dragon Statue | high-fantasy | 1 | north5b |
| Dragon Stone | high-fantasy | 1 | north5b |
| Dragon Tor | high-fantasy | 1 | north5a |
| Dragon Tower | high-fantasy | 4 | north5b |
| Dragon Walk | high-fantasy | 1 | north5b |
| Dragon Way | high-fantasy | 1 | north5b |
| Dragon-Gold | high-fantasy | 1 | settlement-vocab |
| Dragon's | high-fantasy | 13 | north5a |
| Dragon's Back | high-fantasy | 22 | north5a |
| Dragon's Falls | high-fantasy | 7 | north5a |
| Dragon's Grove | high-fantasy | 1 | north5a |
| Dragon's Hill | high-fantasy | 1 | north5a |
| Dragon's Road | high-fantasy | 1 | north5a |
| Dragon's Spine | high-fantasy | 1 | north5a |
| Dragon's Weir | high-fantasy | 1 | north5a |
| Drowned | high-fantasy | 23 | north5a |
| Drowned Bell | high-fantasy | 1 | north5a |
| Drowned Bell Head | high-fantasy | 2 | north5a |
| Drowned Camp | high-fantasy | 1 | north5a |
| Drowned Castle | high-fantasy | 1 | north5a |
| Drowned Church | high-fantasy | 2 | north5a |
| Drowned Church Creek | high-fantasy | 1 | north5a |
| Drowned City | high-fantasy | 19 | north5a |
| Drowned City of Ys | high-fantasy | 1 | north5a |
| Drowned Estuary | high-fantasy | 1 | north5a |
| Drowned Hall | high-fantasy | 1 | north5a |
| Drowned Hundred | high-fantasy | 1 | north5a |
| Drowned Inlet | high-fantasy | 19 | north5a |
| Drowned Isle | high-fantasy | 11 | north5a |
| Drowned Kingdom | high-fantasy | 2 | north5a |
| Drowned Kingdom Bay | high-fantasy | 1 | north5a |
| Drowned Land | high-fantasy | 1 | north5a |
| Drowned Land Bank | high-fantasy | 3 | north5a |
| Drowned Land Bay | high-fantasy | 2 | north5a |
| Drowned Land Inlet | high-fantasy | 1 | north5a |
| Drowned Plain | high-fantasy | 1 | north5a |
| Drowned Quarter | high-fantasy | 1 | north5b |
| Drowned Reef | high-fantasy | 21 | north5a |
| Drowned Road | high-fantasy | 1 | north5a |
| Drowned Rock | high-fantasy | 1 | north5a |
| Drowned Sailors' Cross | high-fantasy | 1 | north5b |
| Drowned Temple | high-fantasy | 2 | north5a |
| Drowned Tower | high-fantasy | 1 | north5b |
| Drowned Town | high-fantasy | 4 | north5a |
| Drowned Town Bank | high-fantasy | 1 | north5a |
| Drowned Town Dyke | high-fantasy | 1 | north5a |
| Drowned Valley | high-fantasy | 1 | north5a |
| Drowned Village | high-fantasy | 3 | north5a |
| Druid | high-fantasy | 1 | settlement-vocab |
| Druids' | high-fantasy | 1 | north5a |
| Dwarf | high-fantasy | 2 | north5a, settlement-vocab |
| Dwarf Castle | high-fantasy | 1 | north5b |
| Dwarf-Mark | high-fantasy | 1 | settlement-vocab |
| Elf | high-fantasy | 8 | north5a, settlement-vocab |
| Elf Alley | high-fantasy | 1 | north5b |
| Elf Chapel | high-fantasy | 2 | north5a, north5b |
| Elf Cross | high-fantasy | 1 | north5b |
| Elf Dale | high-fantasy | 1 | north5a |
| Elf Dell | high-fantasy | 1 | north5a |
| Elf Field | high-fantasy | 6 | north5a |
| Elf Glade | high-fantasy | 1 | north5a |
| Elf Grove | high-fantasy | 2 | north5a |
| Elf Head | high-fantasy | 1 | north5a |
| Elf Hills | high-fantasy | 1 | north5a |
| Elf Hollow | high-fantasy | 1 | north5a |
| Elf Inn | high-fantasy | 1 | north5b |
| Elf Lane | high-fantasy | 1 | north5b |
| Elf Meadow | high-fantasy | 3 | north5a |
| Elf Mere | high-fantasy | 1 | north5a |
| Elf Pasture | high-fantasy | 1 | north5a |
| Elf Path | high-fantasy | 2 | north5a |
| Elf Ring | high-fantasy | 2 | north5a |
| Elf Stone | high-fantasy | 3 | north5a, north5b |
| Elf Tavern | high-fantasy | 1 | north5b |
| Elf Vale | high-fantasy | 1 | north5a |
| Elf Walk | high-fantasy | 1 | north5b |
| Elf-Leaf | high-fantasy | 1 | settlement-vocab |
| Elf-Silver | high-fantasy | 1 | settlement-vocab |
| Emperor Under the Mountain's Realm | high-fantasy | 1 | north5a |
| Enchanted | high-fantasy | 24 | north5a |
| Enchanted Church | high-fantasy | 9 | north5a |
| Enchanted Cove | high-fantasy | 11 | north5a |
| Enchanted Farm | high-fantasy | 11 | north5a |
| Enchanted Forest | high-fantasy | 8 | north5a |
| Enchanted Grove | high-fantasy | 2 | north5a |
| Enchanted Inn | high-fantasy | 4 | north5b |
| Enchanted Kingdom | high-fantasy | 1 | north5a |
| Enchanted Lake | high-fantasy | 12 | north5a |
| Enchanted Maid | high-fantasy | 1 | north5a |
| Enchanted Meadow | high-fantasy | 1 | north5a |
| Enchanted Moor | high-fantasy | 2 | north5a |
| Enchanted Mountains | high-fantasy | 6 | north5a |
| Enchanted Pasture | high-fantasy | 10 | north5a |
| Enchanted Shrine | high-fantasy | 7 | north5a |
| Enchanted Temple | high-fantasy | 3 | north5a |
| Enchanted Valley | high-fantasy | 11 | north5a |
| Enchanted Way | high-fantasy | 21 | north5a |
| Enchantress | high-fantasy | 1 | settlement-vocab |
| Engine Bond | steampunk | 1 | settlement-vocab |
| Engine Hall | steampunk | 1 | settlement-vocab |
| Engine Memorial | steampunk | 1 | settlement-vocab |
| Engine Quarter | steampunk | 1 | street-names |
| Engine Riots | steampunk | 1 | event-names |
| Erlking | high-fantasy | 1 | north5a |
| Erlking Hall | high-fantasy | 1 | north5b |
| Erlking Inn | high-fantasy | 1 | north5b |
| Erlking Lane | high-fantasy | 1 | north5b |
| Erlking Statue | high-fantasy | 1 | north5b |
| Erlking's | high-fantasy | 2 | north5a |
| Erlking's Grove | high-fantasy | 1 | north5a |
| Erlking's Road | high-fantasy | 1 | north5a |
| Exhibition Day / Engine Day / Aether Night | steampunk | 1 | time-sky |
| Exhibition Quarter | steampunk | 1 | street-names |
| Exhibition Square | steampunk | 1 | settlement-vocab |
| Fair Folk | high-fantasy | 2 | north5a |
| Fair Folk's Dairy | high-fantasy | 1 | north5a |
| Fair Folk's Marsh | high-fantasy | 1 | north5a |
| Fair Folk's Pasture | high-fantasy | 1 | north5a |
| Fair Folk's Stream | high-fantasy | 1 | north5a |
| Fair Folk's Wood | high-fantasy | 1 | north5a |
| Fairy | high-fantasy | 13 | north5a |
| Fairy Alley | high-fantasy | 1 | north5b |
| Fairy Chapel | high-fantasy | 5 | north5a, north5b |
| Fairy Croft | high-fantasy | 1 | north5a |
| Fairy Cross | high-fantasy | 3 | north5b |
| Fairy Demesne | high-fantasy | 1 | north5a |
| Fairy Field | high-fantasy | 5 | north5a |
| Fairy Fold | high-fantasy | 2 | north5a |
| Fairy Fort | high-fantasy | 1 | north5a |
| Fairy Fort Green | high-fantasy | 1 | north5b |
| Fairy Fort Shrine | high-fantasy | 1 | north5b |
| Fairy Fountain | high-fantasy | 1 | north5a |
| Fairy Gold | high-fantasy | 1 | settlement-vocab |
| Fairy Head | high-fantasy | 1 | north5a |
| Fairy Hill | high-fantasy | 2 | north5a |
| Fairy Hill Rest | high-fantasy | 1 | north5b |
| Fairy Hound's Path | high-fantasy | 1 | north5a |
| Fairy Isle | high-fantasy | 2 | north5a |
| Fairy Kingdom | high-fantasy | 1 | north5a |
| Fairy Kirk | high-fantasy | 1 | north5a |
| Fairy Knowe | high-fantasy | 2 | north5a |
| Fairy Knowe Grove | high-fantasy | 1 | north5a |
| Fairy Land | high-fantasy | 1 | north5a |
| Fairy Lodge | high-fantasy | 1 | north5b |
| Fairy Marsh | high-fantasy | 1 | north5a |
| Fairy Mound | high-fantasy | 1 | north5a |
| Fairy Pasture | high-fantasy | 1 | north5a |
| Fairy Path | high-fantasy | 2 | north5a |
| Fairy Peak | high-fantasy | 1 | north5a |
| Fairy Rest | high-fantasy | 1 | north5b |
| Fairy Ring | high-fantasy | 8 | north5a, north5b |
| Fairy Road | high-fantasy | 3 | north5a |
| Fairy Spinney | high-fantasy | 1 | north5a |
| Fairy Statue | high-fantasy | 1 | north5b |
| Fairy Strath | high-fantasy | 1 | north5a |
| Fairy Tavern | high-fantasy | 1 | north5b |
| Fairy Territory | high-fantasy | 1 | north5a |
| Fairy Thorn Grove | high-fantasy | 1 | north5a |
| Fairy Tower | high-fantasy | 2 | north5b |
| Fairy Vale | high-fantasy | 4 | north5a |
| Fairy Way | high-fantasy | 1 | north5b |
| Fairy Wood | high-fantasy | 1 | north5a |
| Faun Path | high-fantasy | 1 | north5a |
| Faun Tower | high-fantasy | 1 | north5b |
| Faun's Ring | high-fantasy | 1 | north5a |
| Fenrir's Fen | high-fantasy | 1 | north5a |
| Fey | high-fantasy | 1 | settlement-vocab |
| Fey Road | high-fantasy | 1 | route-names |
| Fin Folk | high-fantasy | 1 | north5a |
| Fionn's | high-fantasy | 1 | north5a |
| Fire | high-fantasy | 1 | north5a |
| Fire Dance Court | high-fantasy | 1 | north5b |
| Fire Spirit | high-fantasy | 1 | north5a |
| Floating Island | high-fantasy | 1 | settlement-vocab |
| Flying Dutchman's | high-fantasy | 1 | north5a |
| Forest Dwarf Copse | high-fantasy | 1 | north5a |
| Forest Dwarf Fen | high-fantasy | 1 | north5a |
| Forest Dwarf Field | high-fantasy | 2 | north5a |
| Forest Dwarf Flat | high-fantasy | 1 | north5a |
| Forest Dwarf Fort | high-fantasy | 1 | north5b |
| Forest Dwarf Inn | high-fantasy | 1 | north5b |
| Forest Dwarf Knoll | high-fantasy | 1 | north5a |
| Forest Dwarf Rest | high-fantasy | 1 | north5b |
| Forest Dwarf Sands | high-fantasy | 1 | north5a |
| Forest Dwarf Statue | high-fantasy | 1 | north5b |
| Forest Dwarf Tower | high-fantasy | 1 | north5b |
| Forest Dwarf Water | high-fantasy | 1 | north5a |
| Forest Dwarf Way | high-fantasy | 1 | north5b |
| Forest Dwarf Well | high-fantasy | 1 | north5a |
| Forest Giant Acre | high-fantasy | 1 | north5a |
| Forest Giant Beach | high-fantasy | 1 | north5a |
| Forest Giant Down | high-fantasy | 1 | north5a |
| Forest Giant Gate | high-fantasy | 1 | north5b |
| Forest Giant Memorial | high-fantasy | 1 | north5b |
| Forest Giant Road | high-fantasy | 1 | north5a |
| Forest Giant Tarn | high-fantasy | 1 | north5a |
| Forest Maiden | high-fantasy | 1 | north5a |
| Forest Maiden's | high-fantasy | 2 | north5a |
| Forest Ogre Field | high-fantasy | 1 | north5a |
| Forest Ogre Tower | high-fantasy | 1 | north5b |
| Forest Ogre Water | high-fantasy | 1 | north5a |
| Forest Ogre Well | high-fantasy | 1 | north5a |
| Forest Spirit | high-fantasy | 3 | north5a |
| Forest Spirit's | high-fantasy | 2 | north5a |
| Fox Spirit | high-fantasy | 2 | north5a |
| Fox Spirit Bank | high-fantasy | 1 | north5a |
| Fox Spirit Domain | high-fantasy | 1 | north5a |
| Fox Spirit Enclosure | high-fantasy | 1 | north5a |
| Fox Spirit Grove | high-fantasy | 1 | north5a |
| Fox Spirit Path | high-fantasy | 1 | north5a |
| Fox Spirit Peak | high-fantasy | 1 | north5a |
| Fox Spirit Plain | high-fantasy | 1 | north5a |
| Fox Spirit Road | high-fantasy | 1 | north5a |
| Fox Spirit Shrine | high-fantasy | 2 | north5a, north5b |
| Fox Spirit Statue | high-fantasy | 1 | north5b |
| Fox Spirit Stone | high-fantasy | 1 | north5a |
| Fox Spirit Strait | high-fantasy | 1 | north5a |
| Fox Spirit Stream | high-fantasy | 1 | north5a |
| Fox Spirit Track | high-fantasy | 1 | north5a |
| Frost Giants' Realm | high-fantasy | 2 | north5a |
| Frost Giants' Wall | high-fantasy | 1 | north5a |
| Gaslight Arcade | steampunk | 1 | settlement-vocab |
| Gaslight District | steampunk | 1 | street-names |
| Gasometer | steampunk | 1 | settlement-vocab |
| Gasometer Tower | steampunk | 1 | settlement-vocab |
| Gasworks Lane | steampunk | 1 | settlement-vocab |
| Gear | steampunk | 1 | settlement-vocab |
| Gear Day | steampunk | 1 | time-sky |
| Gearwrights | steampunk | 1 | settlement-vocab |
| Ghost | high-fantasy, contemporary-fantasy | 32 | north5a, settlement-vocab |
| Ghost Bank | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Close | high-fantasy, contemporary-fantasy | 1 | north5b |
| Ghost Domain | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Dune | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Enclosure | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Flat | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Grove | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Hound Moor | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Marker | high-fantasy, contemporary-fantasy | 1 | north5b |
| Ghost Memorial | high-fantasy, contemporary-fantasy | 11 | north5b |
| Ghost Moor | high-fantasy, contemporary-fantasy | 12 | north5a |
| Ghost Path | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Peak | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Plain | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Procession | high-fantasy, contemporary-fantasy | 2 | north5a |
| Ghost Quarter | high-fantasy, contemporary-fantasy | 12 | north5b |
| Ghost Road | high-fantasy, contemporary-fantasy | 24 | north5a, north5b, route-names |
| Ghost Ship | high-fantasy, contemporary-fantasy | 2 | north5a |
| Ghost Ship Channel | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Ship Memorial | high-fantasy, contemporary-fantasy | 1 | north5b |
| Ghost Shrine | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Stone | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Strait | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Stream | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Town Saloon | high-fantasy, contemporary-fantasy | 1 | north5b |
| Ghost Track | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghoul | high-fantasy | 2 | north5a |
| Ghoul Clearing | high-fantasy | 2 | north5a |
| Ghoul Copse | high-fantasy | 1 | north5a |
| Ghoul Desert | high-fantasy | 2 | north5a |
| Ghoul Dune | high-fantasy | 2 | north5a |
| Ghoul Field | high-fantasy | 2 | north5a |
| Ghoul Forest | high-fantasy | 2 | north5a |
| Ghoul Lands | high-fantasy | 2 | north5a |
| Ghoul Plain | high-fantasy | 2 | north5a |
| Ghoul Quarter | high-fantasy | 2 | north5b |
| Ghoul Sands | high-fantasy | 1 | north5a |
| Ghoul Tower | high-fantasy | 2 | north5b |
| Ghoul Valley | high-fantasy | 2 | north5a |
| Ghoul's | high-fantasy | 4 | north5a |
| Ghoul's Cafe | high-fantasy | 2 | north5b |
| Giant | high-fantasy | 22 | north5a, settlement-vocab |
| Giant Lea | high-fantasy | 1 | north5a |
| Giant Ledge | high-fantasy | 1 | north5a |
| Giant Lumberjack Lodge | high-fantasy | 1 | north5b |
| Giant Octopus Inn | high-fantasy | 1 | north5b |
| Giant Path | high-fantasy | 2 | north5a |
| Giant Road | high-fantasy | 1 | north5a |
| Giant Snake | high-fantasy | 1 | north5a |
| Giant Tower | high-fantasy | 1 | north5b |
| Giant's | high-fantasy | 22 | north5a |
| Giant's Altar | high-fantasy | 6 | north5a, north5b |
| Giant's Back | high-fantasy | 8 | north5a |
| Giant's Barrow | high-fantasy | 3 | north5a |
| Giant's Bed | high-fantasy | 1 | north5a |
| Giant's Cairn | high-fantasy | 2 | north5a, north5b |
| Giant's Chair | high-fantasy | 1 | north5a |
| Giant's Cross | high-fantasy | 14 | north5a, north5b |
| Giant's Dune | high-fantasy | 1 | north5a |
| Giant's Fall | high-fantasy | 2 | north5a |
| Giant's Falls | high-fantasy | 1 | north5a |
| Giant's Fold | high-fantasy | 12 | north5a |
| Giant's Gorge | high-fantasy | 1 | north5a |
| Giant's Grave | high-fantasy | 3 | north5a |
| Giant's Green | high-fantasy | 1 | north5b |
| Giant's Halt | high-fantasy | 2 | north5b |
| Giant's Hill | high-fantasy | 30 | north5a |
| Giant's Leap | high-fantasy | 2 | north5a |
| Giant's Peak | high-fantasy | 10 | north5a |
| Giant's Pillar | high-fantasy | 2 | north5b |
| Giant's Quoit | high-fantasy | 1 | north5a |
| Giant's Ridge | high-fantasy | 2 | north5a |
| Giant's Road | high-fantasy | 1 | route-names |
| Giant's Rock | high-fantasy | 3 | north5a |
| Giant's Seat | high-fantasy | 5 | north5a |
| Giant's Stone | high-fantasy | 36 | north5a, north5b |
| Giant's Tower | high-fantasy | 1 | north5b |
| Giants' | high-fantasy | 20 | north5a |
| Giants' Chain | high-fantasy | 1 | north5a |
| Giants' Dunes | high-fantasy | 1 | north5a |
| Giants' Hills | high-fantasy | 1 | north5a |
| Giants' Mountains | high-fantasy | 2 | north5a |
| Giants' Range | high-fantasy | 2 | north5a |
| Giants' Square | high-fantasy | 1 | north5b |
| Glass Arcade | steampunk | 1 | street-names |
| Glass Exhibition Palace | steampunk | 1 | settlement-vocab |
| Glasshouse | steampunk | 1 | settlement-vocab |
| Glen of the Fair Folk | high-fantasy | 2 | north5a |
| Glimmer | high-fantasy | 1 | settlement-vocab |
| Gnome Inn | high-fantasy | 1 | north5b |
| Gnome Lane | high-fantasy | 1 | north5b |
| Gnome Shrine | high-fantasy | 1 | north5b |
| Gnome Statue | high-fantasy | 1 | north5b |
| Gnome's Garden | high-fantasy | 1 | north5a |
| Goblin | high-fantasy | 1 | settlement-vocab |
| Goblin Gate | high-fantasy | 1 | north5b |
| Goblin Memorial | high-fantasy | 1 | north5b |
| Goblin Walk | high-fantasy | 1 | north5b |
| Goblin's | high-fantasy | 2 | north5a |
| Golden Llama Rest | high-fantasy | 1 | north5b |
| Golden Llama Statue | high-fantasy | 1 | north5b |
| Golden Llama Tower | high-fantasy | 1 | north5b |
| Golden Llama Way | high-fantasy | 1 | north5b |
| Great Orrery | steampunk | 1 | settlement-vocab |
| Great Serpent | high-fantasy | 2 | north5a |
| Great Serpent Bank | high-fantasy | 1 | north5a |
| Great Serpent Domain | high-fantasy | 1 | north5a |
| Great Serpent Dune | high-fantasy | 1 | north5a |
| Great Serpent Enclosure | high-fantasy | 1 | north5a |
| Great Serpent Grove | high-fantasy | 1 | north5a |
| Great Serpent Path | high-fantasy | 1 | north5a |
| Great Serpent Peak | high-fantasy | 1 | north5a |
| Great Serpent Plain | high-fantasy | 1 | north5a |
| Great Serpent Road | high-fantasy | 1 | north5a |
| Great Serpent Shrine | high-fantasy | 1 | north5a |
| Great Serpent Stone | high-fantasy | 1 | north5a |
| Great Serpent Strait | high-fantasy | 1 | north5a |
| Great Serpent Stream | high-fantasy | 1 | north5a |
| Great Serpent Tavern | high-fantasy | 1 | north5b |
| Great Serpent Temple | high-fantasy | 1 | north5b |
| Great Serpent Track | high-fantasy | 1 | north5a |
| Great Serpent Way | high-fantasy | 1 | north5b |
| Great Serpent's | high-fantasy | 2 | north5a |
| Green Man | high-fantasy | 1 | north5a |
| Green Man's | high-fantasy | 2 | north5a |
| Green Man's Path | high-fantasy | 1 | north5a |
| Green Man's Wood | high-fantasy | 1 | north5a |
| Grendel-Kin | high-fantasy | 1 | north5a |
| Grey Wolf | high-fantasy | 2 | north5a |
| Griffin | high-fantasy | 1 | settlement-vocab |
| Griffin Acre | high-fantasy | 1 | north5a |
| Griffin Down | high-fantasy | 1 | north5a |
| Griffin Flat | high-fantasy | 1 | north5a |
| Griffin Gate | high-fantasy | 2 | north5b |
| Griffin Heath | high-fantasy | 1 | north5a |
| Griffin Lodge | high-fantasy | 1 | north5b |
| Griffin Memorial | high-fantasy | 1 | north5b |
| Griffin Noble | high-fantasy | 1 | settlement-vocab |
| Griffin Plain | high-fantasy | 1 | north5a |
| Griffin Road | high-fantasy | 2 | north5a |
| Griffin Tor | high-fantasy | 1 | north5a |
| Griffin Walk | high-fantasy | 1 | north5b |
| grimoire | high-fantasy | 1 | named-things |
| Griot's Ghost | high-fantasy, contemporary-fantasy | 1 | north5a |
| Hag | high-fantasy, contemporary-fantasy | 2 | north5a |
| Hag's | high-fantasy, contemporary-fantasy | 1 | north5a |
| Hairy Dwarf | high-fantasy | 1 | north5a |
| Hall of the {tree:pl} | high-fantasy | 1 | wilds |
| Halls of {town} | high-fantasy | 1 | wilds |
| Hanging Stones of the Giants | high-fantasy | 1 | north5a |
| Haunt | high-fantasy, contemporary-fantasy | 1 | north5b |
| Haunted | high-fantasy, contemporary-fantasy | 3 | north5a |
| Haunted Chapel | high-fantasy, contemporary-fantasy | 1 | north5b |
| Haunted Clearing | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Falls | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Green | high-fantasy, contemporary-fantasy | 1 | north5b |
| Haunted Headland | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Hill | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Hotel | high-fantasy, contemporary-fantasy | 1 | north5b |
| Haunted Inn | high-fantasy, contemporary-fantasy | 1 | north5b |
| Haunted Lake | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Lands | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Mansion | high-fantasy, contemporary-fantasy | 1 | north5b |
| Haunted Marsh | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Parish | high-fantasy, contemporary-fantasy | 18 | north5a |
| Haunted Pasture | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Path | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Pool | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Reef | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Ridge | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Road | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Rock | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Square | high-fantasy, contemporary-fantasy | 16 | north5b |
| Haunted Track | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Village | high-fantasy, contemporary-fantasy | 1 | north5a |
| Hellhound | high-fantasy, contemporary-fantasy | 1 | north5a |
| Hellhound's | high-fantasy, contemporary-fantasy | 1 | north5a |
| Hidden | high-fantasy | 3 | north5a |
| Hidden Church | high-fantasy | 2 | north5a, north5b |
| Hidden City | high-fantasy | 2 | north5a |
| Hidden City Clearing | high-fantasy | 1 | north5a |
| Hidden City Headland | high-fantasy | 1 | north5a |
| Hidden City Hill | high-fantasy | 1 | north5a |
| Hidden City Lake | high-fantasy | 1 | north5a |
| Hidden City Lands | high-fantasy | 1 | north5a |
| Hidden City Marsh | high-fantasy | 1 | north5a |
| Hidden City Pasture | high-fantasy | 1 | north5a |
| Hidden City Path | high-fantasy | 1 | north5a |
| Hidden City Reef | high-fantasy | 1 | north5a |
| Hidden City Ridge | high-fantasy | 1 | north5a |
| Hidden City Road | high-fantasy | 1 | north5a |
| Hidden City Track | high-fantasy | 1 | north5a |
| Hidden Combe | high-fantasy | 1 | north5a |
| Hidden Dale | high-fantasy | 2 | north5a |
| Hidden Empire | high-fantasy | 1 | north5a |
| Hidden Island | high-fantasy | 1 | north5a |
| Hidden Island Clearing | high-fantasy | 1 | north5a |
| Hidden Island Headland | high-fantasy | 1 | north5a |
| Hidden Island Hill | high-fantasy | 1 | north5a |
| Hidden Island Lake | high-fantasy | 1 | north5a |
| Hidden Island Lands | high-fantasy | 1 | north5a |
| Hidden Island Marsh | high-fantasy | 1 | north5a |
| Hidden Island Pasture | high-fantasy | 1 | north5a |
| Hidden Island Path | high-fantasy | 1 | north5a |
| Hidden Island Reef | high-fantasy | 1 | north5a |
| Hidden Island Ridge | high-fantasy | 1 | north5a |
| Hidden Island Road | high-fantasy | 1 | north5a |
| Hidden Island Track | high-fantasy | 1 | north5a |
| Hidden Valley | high-fantasy | 3 | north5a |
| Hill Fairy Rest | high-fantasy | 1 | north5b |
| Hill Giant Beach | high-fantasy | 1 | north5a |
| Hill Giant Crag | high-fantasy | 1 | north5a |
| Hill Giant Lea | high-fantasy | 1 | north5a |
| Hill Giant Reef | high-fantasy | 1 | north5a |
| Hill of the Sidhe Folk | high-fantasy | 1 | north5a |
| Hippo Queen | high-fantasy | 2 | north5a |
| Hippo Queen's Channel | high-fantasy | 1 | north5a |
| Hippo Queen's Marsh | high-fantasy | 2 | north5a |
| Hob | high-fantasy | 2 | north5a |
| Hob's | high-fantasy | 2 | north5a |
| Hob's Acre | high-fantasy | 1 | north5a |
| Hob's Close | high-fantasy | 1 | north5a |
| Hob's Cove | high-fantasy | 1 | north5a |
| Hob's Fold | high-fantasy | 1 | north5a |
| Hob's Hollow | high-fantasy | 2 | north5a |
| Hobgoblin Green | high-fantasy | 1 | north5a |
| Hobman | high-fantasy | 1 | north5a |
| Hobman's Isle | high-fantasy | 1 | north5a |
| Horned God | high-fantasy | 1 | north5a |
| Horned God's Back | high-fantasy | 1 | north5a |
| Horned God's Ridge | high-fantasy | 1 | north5a |
| Horned God's Shrine | high-fantasy | 1 | north5a |
| Horned God's Wood | high-fantasy | 1 | north5a |
| Horse Goddess's Down | high-fantasy | 1 | north5a |
| Horse Goddess's Farm | high-fantasy | 1 | north5a |
| Horse Goddess's Road | high-fantasy | 1 | north5a |
| House Goblin | high-fantasy | 1 | north5a |
| Hyena Spirit | high-fantasy | 1 | north5a |
| Ice Phantom | high-fantasy, contemporary-fantasy | 1 | north5a |
| Immortal | high-fantasy | 1 | north5a |
| Immortal Bank | high-fantasy | 1 | north5a |
| Immortal Copse | high-fantasy | 1 | north5a |
| Immortal Domain | high-fantasy | 1 | north5a |
| Immortal Dune | high-fantasy | 1 | north5a |
| Immortal Enclosure | high-fantasy | 1 | north5a |
| Immortal Grove | high-fantasy | 1 | north5a |
| Immortal Path | high-fantasy | 1 | north5a |
| Immortal Peak | high-fantasy | 1 | north5a |
| Immortal Plain | high-fantasy | 1 | north5a |
| Immortal Road | high-fantasy | 1 | north5a |
| Immortal Sands | high-fantasy | 1 | north5a |
| Immortal Shrine | high-fantasy | 1 | north5a |
| Immortal Stone | high-fantasy | 1 | north5a |
| Immortal Strait | high-fantasy | 1 | north5a |
| Immortal Stream | high-fantasy | 1 | north5a |
| Immortal Tower | high-fantasy | 1 | north5b |
| Immortal Track | high-fantasy | 1 | north5a |
| Immortal's | high-fantasy | 1 | north5a |
| Immortal's Halt | high-fantasy | 1 | north5b |
| Immortal's Pillar | high-fantasy | 1 | north5b |
| Immortals' Shrine | high-fantasy | 1 | north5b |
| Imperial Air Road | steampunk | 1 | route-names |
| Iron Giant | high-fantasy | 1 | north5a |
| Iron Ogre Field | high-fantasy | 1 | north5a |
| Iron Ogre Knoll | high-fantasy | 1 | north5a |
| Iron Ogre Plain | high-fantasy | 1 | north5a |
| Iron Ogre Water | high-fantasy | 1 | north5a |
| Iron Ogre Way | high-fantasy | 1 | north5b |
| Isle of the Blessed | high-fantasy | 2 | north5a |
| Isle of the Dead | high-fantasy | 1 | north5a |
| Isle of the Dead Kings | high-fantasy | 1 | north5a |
| Isle of the Drowned Bell | high-fantasy | 1 | north5a |
| Isle of the Ever Young | high-fantasy | 1 | north5a |
| Isle of the Selkies | high-fantasy | 1 | north5a |
| Jackal Spirit | high-fantasy | 1 | north5a |
| Jackalope Gate | high-fantasy | 1 | north5b |
| Jade Maiden | high-fantasy | 1 | north5a |
| Jade Rabbit Creek | high-fantasy | 1 | north5a |
| Jade Rabbit Domain | high-fantasy | 1 | north5a |
| Jade Rabbit Lodge | high-fantasy | 1 | north5b |
| Jade Rabbit Rock | high-fantasy | 1 | north5a |
| Jade Rabbit Tor | high-fantasy | 1 | north5a |
| Jade Rabbit Walk | high-fantasy | 1 | north5b |
| Kelpie | high-fantasy | 2 | north5a |
| Kelpie Hall | high-fantasy | 1 | north5b |
| Kelpie Inn | high-fantasy | 1 | north5b |
| Kelpie Lodge | high-fantasy | 1 | north5b |
| Kelpie Statue | high-fantasy | 1 | north5b |
| Kelpie Stone | high-fantasy | 1 | north5b |
| Kelpie Tower | high-fantasy | 1 | north5b |
| Kelpie Walk | high-fantasy | 1 | north5b |
| Kelpie Wood | high-fantasy | 1 | north5a |
| Kelpie Wynd | high-fantasy | 1 | north5b |
| Kelpie's | high-fantasy | 2 | north5a |
| Kelpie's Burn | high-fantasy | 1 | north5a |
| Kelpie's Leap | high-fantasy | 2 | north5a |
| Kelpie's Marsh | high-fantasy | 1 | north5a |
| Kelpie's Road | high-fantasy | 1 | north5a |
| Kingdom Under the Hill | high-fantasy | 1 | north5a |
| Knocker | high-fantasy | 1 | north5a |
| Knocker Hall | high-fantasy | 1 | north5b |
| Knocker Memorial | high-fantasy | 1 | north5b |
| Knocker Row | high-fantasy | 1 | north5b |
| Knocker Tavern | high-fantasy | 1 | north5b |
| Knockers' | high-fantasy | 2 | north5a |
| Knockers' Farm | high-fantasy | 1 | north5a |
| Knockers' Glade | high-fantasy | 1 | north5a |
| Kobold | high-fantasy | 3 | north5a |
| Kobold Chapel | high-fantasy | 1 | north5a |
| Kobold Cross | high-fantasy | 1 | north5b |
| Kobold Farm | high-fantasy | 1 | north5a |
| Kobold Land | high-fantasy | 1 | north5a |
| Kobold Quarter | high-fantasy | 1 | north5b |
| Kobold Rest | high-fantasy | 1 | north5b |
| Kobold Shrine | high-fantasy | 1 | north5b |
| Kobold Square | high-fantasy | 1 | north5b |
| Kobold's | high-fantasy | 1 | north5a |
| Kobold's Clearing | high-fantasy | 1 | north5a |
| Kobold's Path | high-fantasy | 1 | north5a |
| Kraken | high-fantasy | 3 | north5a, settlement-vocab |
| Kraken Inlet | high-fantasy | 1 | north5a |
| Kraken Rock | high-fantasy | 1 | north5a |
| Kraken's Bank | high-fantasy | 2 | north5a |
| Kraken's Fjord | high-fantasy | 2 | north5a |
| Kylin | high-fantasy | 1 | north5a |
| Kylin Desert | high-fantasy | 1 | north5a |
| Kylin Farm | high-fantasy | 1 | north5a |
| Kylin Forest | high-fantasy | 1 | north5a |
| Kylin Hill | high-fantasy | 1 | north5a |
| Kylin Inlet | high-fantasy | 1 | north5a |
| Kylin Island | high-fantasy | 1 | north5a |
| Kylin Isle | high-fantasy | 1 | north5a |
| Kylin Path | high-fantasy | 1 | north5a |
| Kylin Province | high-fantasy | 1 | north5a |
| Kylin Road | high-fantasy | 1 | north5a |
| Kylin Spur | high-fantasy | 1 | north5a |
| Kylin Stone | high-fantasy | 1 | north5a |
| Kylin Track | high-fantasy | 1 | north5a |
| Lady of the Lake's Isle | high-fantasy | 1 | north5a |
| Lady's Lake | high-fantasy | 1 | north5a |
| Lagoon Queen | high-fantasy | 1 | north5a |
| Lake Dragon | high-fantasy | 1 | north5a |
| Lake Giant | high-fantasy | 3 | north5a |
| Lake Monster | high-fantasy | 2 | north5a |
| Lake of the Dead | high-fantasy | 1 | north5a |
| Lake Serpent | high-fantasy | 3 | north5a |
| Lake Spirit | high-fantasy | 1 | north5a |
| Lamia | high-fantasy | 2 | north5a |
| Lamia's | high-fantasy | 1 | north5a |
| Lamia's Grove | high-fantasy | 1 | north5a |
| Lamia's Marsh | high-fantasy | 1 | north5a |
| Lamia's Shrine | high-fantasy | 1 | north5b |
| Lamia's Tavern | high-fantasy | 1 | north5b |
| Lamp Cove | high-fantasy | 2 | north5a |
| Lamplight Row | steampunk | 1 | settlement-vocab |
| Land of the Dead | high-fantasy | 1 | north5a |
| Land of the Ever Young | high-fantasy | 1 | north5a |
| Land of the Mother | high-fantasy | 1 | north5a |
| Land Under the Hill | high-fantasy | 1 | north5a |
| Lantern Bog | high-fantasy | 17 | north5a |
| Lantern Flat | high-fantasy | 4 | north5a |
| Lantern Floodplain | high-fantasy | 1 | north5a |
| Leprechaun Hall | high-fantasy | 1 | north5b |
| Leprechaun Tavern | high-fantasy | 1 | north5b |
| Leprechaun's Farm | high-fantasy | 1 | north5a |
| Ley Line | contemporary-fantasy | 1 | north5a |
| Lightning | high-fantasy | 1 | north5a |
| Lightning Bird | high-fantasy | 1 | north5a |
| Lightning Bird Statue | high-fantasy | 1 | north5b |
| Lightning Desert | high-fantasy | 1 | north5a |
| Lightning Halt | high-fantasy | 1 | north5b |
| Lightning Hill | high-fantasy | 2 | north5a |
| Lightning Ridge | high-fantasy | 1 | north5a |
| Lightning Spire | steampunk | 1 | settlement-vocab |
| Little People | high-fantasy | 2 | north5a |
| Little People Farm | high-fantasy | 1 | north5a |
| Little People Forest | high-fantasy | 1 | north5a |
| Little People Inlet | high-fantasy | 1 | north5a |
| Little People Island | high-fantasy | 1 | north5a |
| Little People Isle | high-fantasy | 1 | north5a |
| Little People Path | high-fantasy | 1 | north5a |
| Little People Province | high-fantasy | 1 | north5a |
| Little People Road | high-fantasy | 1 | north5a |
| Little People Spur | high-fantasy | 1 | north5a |
| Little People Stone | high-fantasy | 1 | north5a |
| Little People Track | high-fantasy | 1 | north5a |
| Little People's | high-fantasy | 1 | north5a |
| Little People's Gate | high-fantasy | 1 | north5b |
| Little People's Memorial | high-fantasy | 1 | north5b |
| Loch Monster's Loch | high-fantasy | 1 | north5a |
| Lost | high-fantasy | 7 | north5a |
| Lost Caliphate | high-fantasy | 2 | north5a |
| Lost Caravan | high-fantasy | 1 | north5a |
| Lost Caravan Rock | high-fantasy | 1 | north5a |
| Lost Empire | high-fantasy | 3 | north5a |
| Lost Fleet | high-fantasy | 1 | north5a |
| Lost Fleet Square | high-fantasy | 1 | north5b |
| Lost Fleet Tavern | high-fantasy | 1 | north5b |
| Lost Great Khanate | high-fantasy | 1 | north5a |
| Lost Khanate | high-fantasy | 2 | north5a |
| Lost Kingdom | high-fantasy | 12 | north5a |
| Lost Land | high-fantasy | 3 | north5a |
| Lost Llama | high-fantasy | 1 | north5a |
| Lost Mine | high-fantasy | 1 | north5a |
| Lost Plain | high-fantasy | 2 | north5a |
| Lost Province | high-fantasy | 1 | north5a |
| Lost Valley | high-fantasy | 1 | north5a |
| Lumber Giant | high-fantasy | 1 | north5a |
| Lumber Giant Bay | high-fantasy | 1 | north5a |
| Lumber Giant Bog | high-fantasy | 1 | north5a |
| Lumber Giant Channel | high-fantasy | 1 | north5a |
| Lumber Giant Cove | high-fantasy | 1 | north5a |
| Lumber Giant Falls | high-fantasy | 1 | north5a |
| Lumber Giant Field | high-fantasy | 1 | north5a |
| Lumber Giant Moor | high-fantasy | 1 | north5a |
| Lumber Giant Path | high-fantasy | 1 | north5a |
| Lumber Giant Range | high-fantasy | 1 | north5a |
| Lumber Giant Road | high-fantasy | 1 | north5a |
| Lumber Giant Spring | high-fantasy | 1 | north5a |
| Lumber Giant Track | high-fantasy | 1 | north5a |
| Lumber Giant Vale | high-fantasy | 1 | north5a |
| Lumber Giant Valley | high-fantasy | 1 | north5a |
| Lumber Giant's | high-fantasy | 2 | north5a |
| Lyonnesse | high-fantasy | 1 | north5a |
| Lyonnesse Isle | high-fantasy | 1 | north5a |
| Lyonnesse Land | high-fantasy | 1 | north5a |
| Lyonnesse Sound | high-fantasy | 1 | north5a |
| Maiden Ghost | high-fantasy, contemporary-fantasy | 1 | north5a |
| Many-Headed Giant Acre | high-fantasy | 1 | north5a |
| Many-Headed Giant Copse | high-fantasy | 1 | north5a |
| Many-Headed Giant Domain | high-fantasy | 1 | north5a |
| Many-Headed Giant Flat | high-fantasy | 2 | north5a |
| Many-Headed Giant Heath | high-fantasy | 1 | north5a |
| Many-Headed Giant Path | high-fantasy | 1 | north5a |
| Many-Headed Giant Peak | high-fantasy | 1 | north5a |
| Many-Headed Giant Plain | high-fantasy | 1 | north5a |
| Many-Headed Giant Sands | high-fantasy | 1 | north5a |
| Many-Headed Giant Spinney | high-fantasy | 1 | north5a |
| Many-Headed Giant Statue | high-fantasy | 1 | north5b |
| Many-Headed Giant Tor | high-fantasy | 1 | north5a |
| Many-Headed Giant Tower | high-fantasy | 1 | north5b |
| Many-Headed Giant Walk | high-fantasy | 1 | north5b |
| Many-Headed Giant Waste | high-fantasy | 1 | north5a |
| Marid | high-fantasy | 2 | north5a |
| Marid Bank | high-fantasy | 2 | north5a |
| Marid Cape | high-fantasy | 2 | north5a |
| Marid Stream | high-fantasy | 2 | north5a |
| Marid's Bay | high-fantasy | 2 | north5a |
| Marid's Marsh | high-fantasy | 2 | north5a |
| Masked | high-fantasy | 1 | north5a |
| Mermaid | high-fantasy | 9 | north5a |
| Mermaid Bay | high-fantasy | 2 | north5a |
| Mermaid Cape | high-fantasy | 4 | north5a |
| Mermaid Channel | high-fantasy | 2 | north5a |
| Mermaid Chapel | high-fantasy | 1 | north5b |
| Mermaid Fen | high-fantasy | 1 | north5a |
| Mermaid Flat | high-fantasy | 1 | north5a |
| Mermaid Island | high-fantasy | 2 | north5a |
| Mermaid Queen | high-fantasy | 1 | north5a |
| Mermaid Well | high-fantasy | 1 | north5a |
| Mermaid's | high-fantasy | 2 | north5a |
| Mermaid's Alley | high-fantasy | 1 | north5b |
| Mermaid's Bank | high-fantasy | 2 | north5a |
| Mermaid's Bay | high-fantasy | 2 | north5a |
| Mermaid's Channel | high-fantasy | 1 | north5a |
| Mermaid's Cove | high-fantasy | 5 | north5a |
| Mermaid's Creek | high-fantasy | 1 | north5a |
| Mermaid's Headland | high-fantasy | 2 | north5a |
| Mermaid's Inn | high-fantasy | 1 | north5b |
| Mermaid's Reach | high-fantasy | 1 | north5a |
| Mermaid's Strand | high-fantasy | 2 | north5a |
| Mermaid's Stream | high-fantasy | 1 | north5a |
| Merrow | high-fantasy | 1 | north5a |
| mirror | high-fantasy | 1 | named-things |
| Moon | high-fantasy | 1 | settlement-vocab |
| Moon Quarter | high-fantasy | 1 | north5b |
| Moon-Dark Eve / Eclipse Feast | high-fantasy | 1 | time-sky |
| Moonsilver | high-fantasy | 1 | settlement-vocab |
| Moorish | high-fantasy | 4 | north5a |
| Moorish Maiden Field | high-fantasy | 1 | north5a |
| Moorish Maiden Flat | high-fantasy | 1 | north5a |
| Moorish Maiden Fort | high-fantasy | 1 | north5b |
| Moorish Maiden Gate | high-fantasy | 1 | north5b |
| Moorish Maiden Lea | high-fantasy | 2 | north5a |
| Moorish Maiden Lordship | high-fantasy | 1 | north5a |
| Moorish Maiden Meadow | high-fantasy | 1 | north5a |
| Moorish Maiden Spring | high-fantasy | 1 | north5a |
| Moorish Maiden Territory | high-fantasy | 1 | north5a |
| Moorish Queen | high-fantasy | 2 | north5a |
| Moorish Queen's Marsh | high-fantasy | 2 | north5a |
| Moorish Queen's Stream | high-fantasy | 2 | north5a |
| Moorish Treasure | high-fantasy | 2 | north5a |
| Mother Goddess | high-fantasy | 1 | north5a |
| Mother's | high-fantasy | 1 | north5a |
| Mother's Acre | high-fantasy | 1 | north5a |
| Mother's Grove | high-fantasy | 1 | north5a |
| Mother's Meadow | high-fantasy | 1 | north5a |
| Mother's Path | high-fantasy | 1 | north5a |
| Mother's Stone | high-fantasy | 1 | north5a |
| Mother's Stream | high-fantasy | 1 | north5a |
| Mound Spirit | high-fantasy | 1 | north5a |
| Mountain Dwarf Bay | high-fantasy | 1 | north5a |
| Mountain Dwarf Beach | high-fantasy | 1 | north5a |
| Mountain Dwarf Crag | high-fantasy | 1 | north5a |
| Mountain Dwarf Fen | high-fantasy | 1 | north5a |
| Mountain Dwarf Knoll | high-fantasy | 1 | north5a |
| Mountain Dwarf Moor | high-fantasy | 1 | north5a |
| Mountain Dwarf Reef | high-fantasy | 1 | north5a |
| Mountain Dwarf Territory | high-fantasy | 1 | north5a |
| Mountain Dwarf Water | high-fantasy | 1 | north5a |
| Mountain Dwarf Way | high-fantasy | 1 | north5b |
| Mountain Ghost Fen | high-fantasy, contemporary-fantasy | 1 | north5a |
| Mountain Ghost Knoll | high-fantasy, contemporary-fantasy | 1 | north5a |
| Mountain Ghost Water | high-fantasy, contemporary-fantasy | 1 | north5a |
| Mountain Goblin | high-fantasy | 1 | north5a |
| Mountain Goblin Clearing | high-fantasy | 1 | north5a |
| Mountain Goblin Headland | high-fantasy | 1 | north5a |
| Mountain Goblin Hill | high-fantasy | 1 | north5a |
| Mountain Goblin Lake | high-fantasy | 1 | north5a |
| Mountain Goblin Lands | high-fantasy | 1 | north5a |
| Mountain Goblin Lodge | high-fantasy | 1 | north5b |
| Mountain Goblin Marsh | high-fantasy | 1 | north5a |
| Mountain Goblin Pasture | high-fantasy | 1 | north5a |
| Mountain Goblin Path | high-fantasy | 1 | north5a |
| Mountain Goblin Pillar | high-fantasy | 1 | north5b |
| Mountain Goblin Reef | high-fantasy | 1 | north5a |
| Mountain Goblin Ridge | high-fantasy | 1 | north5a |
| Mountain Goblin Road | high-fantasy | 1 | north5a |
| Mountain Goblin Square | high-fantasy | 1 | north5b |
| Mountain Goblin Tavern | high-fantasy | 1 | north5b |
| Mountain Goblin Track | high-fantasy | 1 | north5a |
| Mountain Goblin Walk | high-fantasy | 1 | north5b |
| Mountain Goblin's | high-fantasy | 2 | north5a |
| Mountain Spirit | high-fantasy | 3 | north5a |
| Mountain Spirit Bank | high-fantasy | 1 | north5a |
| Mountain Spirit Domain | high-fantasy | 1 | north5a |
| Mountain Spirit Dune | high-fantasy | 1 | north5a |
| Mountain Spirit Enclosure | high-fantasy | 1 | north5a |
| Mountain Spirit Grove | high-fantasy | 1 | north5a |
| Mountain Spirit Path | high-fantasy | 1 | north5a |
| Mountain Spirit Peak | high-fantasy | 1 | north5a |
| Mountain Spirit Plain | high-fantasy | 1 | north5a |
| Mountain Spirit Road | high-fantasy | 1 | north5a |
| Mountain Spirit Shrine | high-fantasy | 2 | north5a, north5b |
| Mountain Spirit Stone | high-fantasy | 1 | north5a |
| Mountain Spirit Strait | high-fantasy | 1 | north5a |
| Mountain Spirit Stream | high-fantasy | 1 | north5a |
| Mountain Spirit Tavern | high-fantasy | 1 | north5b |
| Mountain Spirit Track | high-fantasy | 1 | north5a |
| Mountain Spirit's | high-fantasy | 2 | north5a |
| Mountain Spirit's Halt | high-fantasy | 1 | north5b |
| Mountain-Spirit Clearing | high-fantasy | 1 | north5a |
| Mountain-Spirit Headland | high-fantasy | 1 | north5a |
| Mountain-Spirit Hill | high-fantasy | 1 | north5a |
| Mountain-Spirit Lake | high-fantasy | 1 | north5a |
| Mountain-Spirit Lands | high-fantasy | 1 | north5a |
| Mountain-Spirit Marsh | high-fantasy | 1 | north5a |
| Mountain-Spirit Pasture | high-fantasy | 1 | north5a |
| Mountain-Spirit Path | high-fantasy | 1 | north5a |
| Mountain-Spirit Reef | high-fantasy | 1 | north5a |
| Mountain-Spirit Ridge | high-fantasy | 1 | north5a |
| Mountain-Spirit Road | high-fantasy | 1 | north5a |
| Mountain-Spirit Track | high-fantasy | 1 | north5a |
| Mummy | high-fantasy, contemporary-fantasy | 1 | north5a |
| Mummy Desert | high-fantasy, contemporary-fantasy | 2 | north5a |
| Mummy Forest | high-fantasy, contemporary-fantasy | 1 | north5a |
| Mummy Lands | high-fantasy, contemporary-fantasy | 1 | north5a |
| Mummy Plain | high-fantasy, contemporary-fantasy | 1 | north5a |
| Mummy's | high-fantasy, contemporary-fantasy | 2 | north5a |
| Mummy's Alley | high-fantasy, contemporary-fantasy | 1 | north5b |
| Mummy's Chapel | high-fantasy, contemporary-fantasy | 1 | north5b |
| Mummy's Rest | high-fantasy, contemporary-fantasy | 1 | north5b |
| Naga | high-fantasy | 1 | north5a |
| Naga Bank | high-fantasy | 1 | north5a |
| Naga Domain | high-fantasy | 1 | north5a |
| Naga Dune | high-fantasy | 1 | north5a |
| Naga Enclosure | high-fantasy | 1 | north5a |
| Naga Grove | high-fantasy | 1 | north5a |
| Naga Path | high-fantasy | 1 | north5a |
| Naga Peak | high-fantasy | 1 | north5a |
| Naga Plain | high-fantasy | 1 | north5a |
| Naga Queen | high-fantasy | 1 | north5a |
| Naga Road | high-fantasy | 1 | north5a |
| Naga Shrine | high-fantasy | 2 | north5a, north5b |
| Naga Statue | high-fantasy | 1 | north5b |
| Naga Stone | high-fantasy | 2 | north5a, north5b |
| Naga Strait | high-fantasy | 1 | north5a |
| Naga Stream | high-fantasy | 1 | north5a |
| Naga Track | high-fantasy | 1 | north5a |
| Naga's | high-fantasy | 2 | north5a |
| Naga's Lane | high-fantasy | 1 | north5b |
| Naga's Tavern | high-fantasy | 1 | north5b |
| Neraidas' Forest | high-fantasy | 1 | north5a |
| Nicor | high-fantasy | 1 | north5a |
| Night of the Fair Folk / Night of the Wild Hunt / Night of Ghosts | high-fantasy, contemporary-fantasy | 1 | time-sky |
| Nile Spirit | high-fantasy | 1 | north5a |
| Nile Spirit Lake | high-fantasy | 1 | north5a |
| Nile Spirit Spring | high-fantasy | 1 | north5a |
| Nine-Tailed Farm | high-fantasy | 1 | north5a |
| Nine-Tailed Forest | high-fantasy | 1 | north5a |
| Nine-Tailed Fox | high-fantasy | 1 | north5a |
| Nine-Tailed Fox Statue | high-fantasy | 1 | north5b |
| Nine-Tailed Fox Tower | high-fantasy | 1 | north5b |
| Nine-Tailed Hill | high-fantasy | 1 | north5a |
| Nine-Tailed Inlet | high-fantasy | 1 | north5a |
| Nine-Tailed Island | high-fantasy | 1 | north5a |
| Nine-Tailed Isle | high-fantasy | 1 | north5a |
| Nine-Tailed Path | high-fantasy | 1 | north5a |
| Nine-Tailed Province | high-fantasy | 1 | north5a |
| Nine-Tailed Road | high-fantasy | 1 | north5a |
| Nine-Tailed Spur | high-fantasy | 1 | north5a |
| Nine-Tailed Stone | high-fantasy | 1 | north5a |
| Nine-Tailed Track | high-fantasy | 1 | north5a |
| Nix's Lake | high-fantasy | 1 | north5a |
| Nixie's Beck | high-fantasy | 2 | north5a |
| Nixie's Brook | high-fantasy | 1 | north5a |
| Nixie's Stream | high-fantasy | 1 | north5a |
| Nixie's Tarn | high-fantasy | 2 | north5a |
| Nymph | high-fantasy | 2 | north5a |
| Nymph Path | high-fantasy | 1 | north5a |
| Nymph Tower | high-fantasy | 1 | north5b |
| Nymph's | high-fantasy | 4 | north5a |
| Nymph's Alley | high-fantasy | 2 | north5b |
| Nymph's Field | high-fantasy | 2 | north5a |
| Nymph's Grove | high-fantasy | 2 | north5a |
| Nymph's Inn | high-fantasy | 2 | north5b |
| Nymph's Marsh | high-fantasy | 2 | north5a |
| Nymph's Shrine | high-fantasy | 2 | north5b |
| Nymph's Stream | high-fantasy | 2 | north5a |
| Nymph's Vale | high-fantasy | 2 | north5a |
| Nymphs' Forest | high-fantasy | 2 | north5a |
| Obsidian | high-fantasy | 1 | north5a |
| Obsidian Farm | high-fantasy | 1 | north5a |
| Obsidian Forest | high-fantasy | 1 | north5a |
| Obsidian Hill | high-fantasy | 1 | north5a |
| Obsidian Inlet | high-fantasy | 1 | north5a |
| Obsidian Island | high-fantasy | 1 | north5a |
| Obsidian Isle | high-fantasy | 1 | north5a |
| Obsidian Lord | high-fantasy | 1 | north5a |
| Obsidian Path | high-fantasy | 1 | north5a |
| Obsidian Province | high-fantasy | 1 | north5a |
| Obsidian Road | high-fantasy | 1 | north5a |
| Obsidian Rock | high-fantasy | 1 | north5a |
| Obsidian Spur | high-fantasy | 1 | north5a |
| Obsidian Stone | high-fantasy | 1 | north5a |
| Obsidian Track | high-fantasy | 1 | north5a |
| Old Gods | high-fantasy | 2 | north5a |
| Old Gods' | high-fantasy | 2 | north5a |
| Old Gods' Grove | high-fantasy | 1 | north5a |
| One-Eyed Giant | high-fantasy | 1 | north5a |
| Oni | high-fantasy | 1 | north5a |
| Oni Bay | high-fantasy | 1 | north5a |
| Oni Bog | high-fantasy | 1 | north5a |
| Oni Channel | high-fantasy | 1 | north5a |
| Oni Cove | high-fantasy | 1 | north5a |
| Oni Falls | high-fantasy | 1 | north5a |
| Oni Field | high-fantasy | 1 | north5a |
| Oni Moor | high-fantasy | 1 | north5a |
| Oni Path | high-fantasy | 1 | north5a |
| Oni Quarter | high-fantasy | 1 | north5b |
| Oni Range | high-fantasy | 1 | north5a |
| Oni Road | high-fantasy | 1 | north5a |
| Oni Spring | high-fantasy | 1 | north5a |
| Oni Tower | high-fantasy | 1 | north5b |
| Oni Track | high-fantasy | 1 | north5a |
| Oni Vale | high-fantasy | 1 | north5a |
| Oni Valley | high-fantasy | 1 | north5a |
| Oni's | high-fantasy | 1 | north5a |
| Orichalc | high-fantasy | 1 | settlement-vocab |
| Orrery Hall | steampunk | 1 | settlement-vocab |
| Otherworld | high-fantasy | 5 | north5a |
| Otherworld Channel | high-fantasy | 1 | north5a |
| Otherworld Glade | high-fantasy | 1 | north5a |
| Otherworld Isle | high-fantasy | 1 | north5a |
| Otherworld Marsh | high-fantasy | 1 | north5a |
| Otherworld Mountains | high-fantasy | 1 | north5a |
| Otherworld Realm | high-fantasy | 1 | north5a |
| Otherworld Road | high-fantasy | 1 | north5a |
| Otherworld Vale | high-fantasy | 1 | north5a |
| Otherworld Valley | high-fantasy | 1 | north5a |
| Parish of the Fair Folk | high-fantasy | 1 | north5a |
| Paul Bunyan Statue | high-fantasy | 1 | north5b |
| Pearl Maiden | high-fantasy | 4 | north5a |
| Pearl Queen | high-fantasy | 2 | north5a |
| Pentacle | high-fantasy, contemporary-fantasy | 1 | settlement-vocab |
| Peri | high-fantasy | 2 | north5a |
| Peri Bank | high-fantasy | 1 | north5a |
| Peri Bay | high-fantasy | 1 | north5a |
| Peri Cape | high-fantasy | 1 | north5a |
| Peri Clearing | high-fantasy | 1 | north5a |
| Peri Farm | high-fantasy | 3 | north5a |
| Peri Forest | high-fantasy | 1 | north5a |
| Peri Fountain | high-fantasy | 2 | north5a |
| Peri Grove | high-fantasy | 2 | north5a |
| Peri Kingdom | high-fantasy | 3 | north5a |
| Peri Lake | high-fantasy | 3 | north5a |
| Peri Lane | high-fantasy | 1 | north5b |
| Peri Pasture | high-fantasy | 3 | north5a |
| Peri Shrine | high-fantasy | 3 | north5b |
| Peri Spring | high-fantasy | 1 | north5a |
| Peri Statue | high-fantasy | 1 | north5b |
| Peri Valley | high-fantasy | 3 | north5a |
| Peri's | high-fantasy | 2 | north5a |
| Peri's Alley | high-fantasy | 2 | north5b |
| Peri's Dune | high-fantasy | 2 | north5a |
| Peri's Hill | high-fantasy | 1 | north5a |
| Peri's Inn | high-fantasy | 1 | north5b |
| Peri's Isle | high-fantasy | 2 | north5a |
| Peri's Khan | high-fantasy | 2 | north5b |
| Peri's Marsh | high-fantasy | 1 | north5a |
| Peri's Rock | high-fantasy | 1 | north5a |
| Phantom | high-fantasy, contemporary-fantasy | 63 | north5a |
| Phantom Barge | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phantom Boat | high-fantasy, contemporary-fantasy | 2 | north5a |
| Phantom Canoe | high-fantasy, contemporary-fantasy | 4 | north5a |
| Phantom Caravel | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phantom Channel | high-fantasy, contemporary-fantasy | 10 | north5a |
| Phantom Coach | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phantom Dhow | high-fantasy, contemporary-fantasy | 3 | north5a |
| Phantom District | high-fantasy, contemporary-fantasy | 1 | north5b |
| Phantom Dromon | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phantom Dugout | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phantom Fleet | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phantom Galleon | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phantom Galley | high-fantasy, contemporary-fantasy | 3 | north5a |
| Phantom Hound | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phantom Island | high-fantasy, contemporary-fantasy | 9 | north5a |
| Phantom Junk | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phantom Narrows | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phantom Ship | high-fantasy, contemporary-fantasy | 5 | north5a |
| Phantom Steamboat | steampunk | 1 | north5a |
| Phantom Strait | high-fantasy, contemporary-fantasy | 9 | north5a |
| Phantom Trireme | high-fantasy, contemporary-fantasy | 2 | north5a |
| Phantom's Alley | high-fantasy, contemporary-fantasy | 1 | north5b |
| Phantom's Inn | high-fantasy, contemporary-fantasy | 1 | north5b |
| Pharaoh's Phantom Realm | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phoenix | high-fantasy | 1 | settlement-vocab |
| Phoenix Copse | high-fantasy | 1 | north5a |
| Phoenix Feather | high-fantasy | 1 | settlement-vocab |
| Phoenix Fen | high-fantasy | 1 | north5a |
| Phoenix Field | high-fantasy | 1 | north5a |
| Phoenix Flat | high-fantasy | 1 | north5a |
| Phoenix Gate | high-fantasy | 1 | north5b |
| Phoenix Knoll | high-fantasy | 1 | north5a |
| Phoenix Rest | high-fantasy | 1 | north5b |
| Phoenix Statue | high-fantasy | 2 | north5b |
| Phoenix Tor | high-fantasy | 1 | north5a |
| Phoenix Tower | high-fantasy | 1 | north5b |
| Phoenix Walk | high-fantasy | 1 | north5b |
| Phoenix Water | high-fantasy | 1 | north5a |
| Phoenix Way | high-fantasy | 1 | north5b |
| Pilgrim Stars | space-opera | 1 | route-names |
| Pillars Strait | high-fantasy | 10 | north5a |
| Pisky | high-fantasy | 3 | north5a |
| Pisky Croft | high-fantasy | 1 | north5a |
| Pisky Cross | high-fantasy | 1 | north5b |
| Pisky Field | high-fantasy | 1 | north5a |
| Pisky Green | high-fantasy | 1 | north5a |
| Pisky Inn | high-fantasy | 1 | north5b |
| Pisky Lane | high-fantasy | 1 | north5b |
| Pisky Pasture | high-fantasy | 1 | north5a |
| Pisky Path | high-fantasy | 1 | north5a |
| Pisky Rest | high-fantasy | 1 | north5b |
| Pisky Shrine | high-fantasy | 1 | north5b |
| Pisky Wood | high-fantasy | 1 | north5a |
| Pisky-led Path | high-fantasy | 1 | north5a |
| Pisky's Brook | high-fantasy | 1 | north5a |
| Pisky's Marsh | high-fantasy | 1 | north5a |
| Piston | steampunk | 1 | settlement-vocab |
| Piston Street | steampunk | 1 | settlement-vocab |
| Pixie Close | high-fantasy | 1 | north5a |
| Plain of Delight | high-fantasy | 1 | north5a |
| Pneumatic Exchange | steampunk | 2 | settlement-vocab |
| Pneumatic Line | steampunk | 1 | route-names |
| Pneumatic Row | steampunk | 1 | settlement-vocab |
| Pooka | high-fantasy | 2 | north5a |
| Pooka Basin | high-fantasy | 1 | north5a |
| Pooka Bay | high-fantasy | 1 | north5a |
| Pooka Ledge | high-fantasy | 1 | north5a |
| Pooka Reef | high-fantasy | 1 | north5a |
| Pooka's | high-fantasy | 1 | north5a |
| Pooka's Glade | high-fantasy | 1 | north5a |
| Pooka's Moor | high-fantasy | 1 | north5a |
| Pooka's Road | high-fantasy | 1 | north5a |
| Pooka's Stream | high-fantasy | 1 | north5a |
| Quetzal King | high-fantasy | 1 | north5a |
| Rain Queen | high-fantasy | 1 | north5a |
| Rainmaker's Hut | high-fantasy | 1 | north5b |
| Rakshasa | high-fantasy | 1 | north5a |
| Rakshasa Bay | high-fantasy | 1 | north5a |
| Rakshasa Bog | high-fantasy | 1 | north5a |
| Rakshasa Channel | high-fantasy | 1 | north5a |
| Rakshasa Cove | high-fantasy | 1 | north5a |
| Rakshasa Falls | high-fantasy | 1 | north5a |
| Rakshasa Field | high-fantasy | 1 | north5a |
| Rakshasa Gate | high-fantasy | 1 | north5b |
| Rakshasa Moor | high-fantasy | 1 | north5a |
| Rakshasa Path | high-fantasy | 1 | north5a |
| Rakshasa Quarter | high-fantasy | 1 | north5b |
| Rakshasa Range | high-fantasy | 1 | north5a |
| Rakshasa Road | high-fantasy | 1 | north5a |
| Rakshasa Spring | high-fantasy | 1 | north5a |
| Rakshasa Tower | high-fantasy | 1 | north5b |
| Rakshasa Track | high-fantasy | 1 | north5a |
| Rakshasa Vale | high-fantasy | 1 | north5a |
| Rakshasa Valley | high-fantasy | 1 | north5a |
| Reed Boat Ghost | high-fantasy, contemporary-fantasy | 1 | north5a |
| Revenant | high-fantasy, contemporary-fantasy | 1 | north5a |
| Revenant's | high-fantasy, contemporary-fantasy | 1 | north5a |
| Revenant's Ring | high-fantasy, contemporary-fantasy | 1 | north5a |
| Revenant's Tavern | high-fantasy, contemporary-fantasy | 1 | north5b |
| Revenant's Tower | high-fantasy, contemporary-fantasy | 1 | north5b |
| Revenants' | high-fantasy, contemporary-fantasy | 1 | north5a |
| Revenants' Realm | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ring of {thingDomain} / Crown of {thingDomain} / the {thingDomain} Stone | high-fantasy | 1 | named-things |
| River Ghost | high-fantasy, contemporary-fantasy | 2 | north5a |
| River Giant | high-fantasy | 1 | north5a |
| River Imp | high-fantasy | 2 | north5a |
| River Imp Farm | high-fantasy | 1 | north5a |
| River Imp Forest | high-fantasy | 1 | north5a |
| River Imp Hill | high-fantasy | 1 | north5a |
| River Imp Inlet | high-fantasy | 1 | north5a |
| River Imp Island | high-fantasy | 1 | north5a |
| River Imp Isle | high-fantasy | 1 | north5a |
| River Imp Path | high-fantasy | 1 | north5a |
| River Imp Province | high-fantasy | 1 | north5a |
| River Imp Road | high-fantasy | 1 | north5a |
| River Imp Spur | high-fantasy | 1 | north5a |
| River Imp Stone | high-fantasy | 2 | north5a, north5b |
| River Imp Track | high-fantasy | 1 | north5a |
| River Imp's Halt | high-fantasy | 1 | north5b |
| River Serpent | high-fantasy | 3 | north5a |
| Road of the {number} Gods | high-fantasy | 1 | route-names |
| Road of the {number} Suns | space-opera | 1 | route-names |
| Road Under the Hill | high-fantasy | 1 | route-names |
| Roc | high-fantasy | 1 | settlement-vocab |
| Roc Path | high-fantasy | 1 | north5a |
| Roc Tower | high-fantasy | 1 | north5b |
| Rose Queen | high-fantasy | 1 | north5a |
| Rune | high-fantasy | 1 | settlement-vocab |
| Rune Coin | high-fantasy | 1 | settlement-vocab |
| Salmon of Knowledge Fall | high-fantasy | 1 | north5a |
| Sand Queen | high-fantasy | 2 | north5a |
| Sand Troll's Dune | high-fantasy | 2 | north5a |
| Satyr Plain | high-fantasy | 1 | north5a |
| Satyr's Tavern | high-fantasy | 2 | north5b |
| Scarab King | high-fantasy | 1 | north5a |
| Sea Demon | high-fantasy | 1 | north5a |
| Sea Djinn | high-fantasy | 2 | north5a |
| Sea Dragon | high-fantasy | 4 | north5a |
| Sea Dragon's Strait | high-fantasy | 1 | north5a |
| Sea Giant | high-fantasy | 14 | north5a |
| Sea God's Bay | high-fantasy | 1 | north5a |
| Sea God's Head | high-fantasy | 1 | north5a |
| Sea God's Reef | high-fantasy | 1 | north5a |
| Sea God's Strait | high-fantasy | 1 | north5a |
| Sea Hag | high-fantasy, contemporary-fantasy | 1 | north5a |
| Sea Hag's Reef | high-fantasy, contemporary-fantasy | 1 | north5a |
| Sea Hag's Strait | high-fantasy, contemporary-fantasy | 1 | north5a |
| Sea Immortal | high-fantasy | 1 | north5a |
| Sea Maiden Island | high-fantasy | 1 | north5a |
| Sea Monster | high-fantasy | 2 | north5a |
| Sea Nymph | high-fantasy | 2 | north5a |
| Sea Oni | high-fantasy | 1 | north5a |
| Sea Palace | high-fantasy | 1 | north5b |
| Sea Peri | high-fantasy | 1 | north5a |
| Sea Rakshasa | high-fantasy | 1 | north5a |
| Sea Serpent | high-fantasy | 17 | north5a |
| Sea Serpent Bay | high-fantasy | 1 | north5a |
| Sea Serpent Bog | high-fantasy | 1 | north5a |
| Sea Serpent Channel | high-fantasy | 1 | north5a |
| Sea Serpent Cove | high-fantasy | 1 | north5a |
| Sea Serpent Falls | high-fantasy | 1 | north5a |
| Sea Serpent Field | high-fantasy | 1 | north5a |
| Sea Serpent Path | high-fantasy | 1 | north5a |
| Sea Serpent Range | high-fantasy | 1 | north5a |
| Sea Serpent Road | high-fantasy | 1 | north5a |
| Sea Serpent Spring | high-fantasy | 1 | north5a |
| Sea Serpent Track | high-fantasy | 1 | north5a |
| Sea Serpent Vale | high-fantasy | 1 | north5a |
| Sea Serpent Valley | high-fantasy | 1 | north5a |
| Sea Serpent's | high-fantasy | 2 | north5a |
| Sea Serpent's Bay | high-fantasy | 2 | north5a |
| Sea Spirit | high-fantasy | 1 | north5a |
| Sea Trickster Goblin | high-fantasy | 1 | north5a |
| Sea Troll | high-fantasy | 2 | north5a |
| Sea Troll's Ness | high-fantasy | 2 | north5a |
| Sea Troll's Reef | high-fantasy | 2 | north5a |
| Sea Wife | high-fantasy | 1 | north5a |
| Sea Wife's Reef | high-fantasy | 1 | north5a |
| Sea Wife's Strait | high-fantasy | 1 | north5a |
| Sea Witch | high-fantasy, contemporary-fantasy | 1 | north5a |
| Sea Wyrm | high-fantasy | 1 | north5a |
| Sea Wyrm's Mouth | high-fantasy | 1 | north5a |
| Selkie | high-fantasy | 3 | north5a |
| Selkie Green | high-fantasy | 1 | north5b |
| Selkie Memorial | high-fantasy | 1 | north5b |
| Selkie Shrine | high-fantasy | 1 | north5b |
| Selkie's | high-fantasy | 1 | north5a |
| Selkie's Bay | high-fantasy | 1 | north5a |
| Selkie's Links | high-fantasy | 1 | north5a |
| Selkie's Mull | high-fantasy | 1 | north5a |
| Serpent King | high-fantasy | 2 | north5a |
| Serpent King Spinney | high-fantasy | 1 | north5a |
| Serpent King Waste | high-fantasy | 1 | north5a |
| Serpent Queen | high-fantasy | 2 | north5a |
| Shades | high-fantasy | 3 | north5a |
| Shades' | high-fantasy | 2 | north5a |
| Shades' Alley | high-fantasy | 1 | north5b |
| Shades' Mountains | high-fantasy | 1 | north5a |
| Shades' Province | high-fantasy | 1 | north5a |
| Shades' Tower | high-fantasy | 1 | north5b |
| Shark Spirit | high-fantasy | 2 | north5a |
| Shark Spirit Bank | high-fantasy | 1 | north5a |
| Shark Spirit Domain | high-fantasy | 1 | north5a |
| Shark Spirit Enclosure | high-fantasy | 1 | north5a |
| Shark Spirit Grove | high-fantasy | 1 | north5a |
| Shark Spirit Path | high-fantasy | 1 | north5a |
| Shark Spirit Peak | high-fantasy | 1 | north5a |
| Shark Spirit Plain | high-fantasy | 1 | north5a |
| Shark Spirit Road | high-fantasy | 1 | north5a |
| Shark Spirit Shrine | high-fantasy | 1 | north5a |
| Shark Spirit Strait | high-fantasy | 1 | north5a |
| Shark Spirit Stream | high-fantasy | 1 | north5a |
| Shark Spirit Track | high-fantasy | 1 | north5a |
| Shark Spirit's | high-fantasy | 2 | north5a |
| Shrine of Elves | high-fantasy | 1 | north5b |
| Shrine of the Spark | steampunk | 1 | deity-names |
| Silver Fish Queen | high-fantasy | 1 | north5a |
| Simurgh | high-fantasy | 1 | north5a |
| Simurgh Falls | high-fantasy | 1 | north5a |
| Simurgh Gate | high-fantasy | 1 | north5b |
| Simurgh Grove | high-fantasy | 1 | north5a |
| Simurgh Pillar | high-fantasy | 1 | north5b |
| Simurgh Ridge | high-fantasy | 1 | north5a |
| Simurgh Road | high-fantasy | 1 | north5a |
| Simurgh Vale | high-fantasy | 1 | north5a |
| Simurgh's Dune | high-fantasy | 1 | north5a |
| Simurgh's Halt | high-fantasy | 1 | north5b |
| Simurgh's Ridge | high-fantasy | 1 | north5a |
| Siren | high-fantasy | 8 | north5a |
| Siren Bank | high-fantasy | 4 | north5a |
| Siren Bay | high-fantasy | 2 | north5a |
| Siren Cape | high-fantasy | 1 | north5a |
| Siren Channel | high-fantasy | 8 | north5a |
| Siren Cove | high-fantasy | 4 | north5a |
| Siren Island | high-fantasy | 8 | north5a |
| Siren's Bank | high-fantasy | 8 | north5a |
| Siren's Bay | high-fantasy | 8 | north5a |
| Siren's Headland | high-fantasy | 8 | north5a |
| Skeleton Desert | high-fantasy | 3 | north5a |
| Sky | high-fantasy | 1 | north5a |
| Sky Father's Peak | high-fantasy | 1 | north5a |
| Sky Palace | high-fantasy | 1 | north5b |
| Sky Shrine | high-fantasy | 1 | north5b |
| Sky Spirit | high-fantasy | 1 | north5a |
| Sky Square | high-fantasy | 1 | north5b |
| Sky Well | high-fantasy | 1 | settlement-vocab |
| Sky's | high-fantasy | 1 | north5a |
| Sleeping General | high-fantasy | 1 | north5a |
| Sleeping Giant | high-fantasy | 2 | north5a |
| Sleeping Giant's Hill | high-fantasy | 1 | north5a |
| Sleeping Hero | high-fantasy | 1 | north5a |
| Sleeping Pharaoh | high-fantasy | 1 | north5a |
| Sleeping Sage | high-fantasy | 1 | north5a |
| Sleeping Samurai | high-fantasy | 1 | north5a |
| Sleeping Scholar | high-fantasy | 1 | north5a |
| Sleeping Volcano | high-fantasy | 1 | north5a |
| Smog End | steampunk | 1 | street-names |
| Smog Lane | steampunk | 1 | settlement-vocab |
| Smog Years | steampunk | 1 | event-names |
| Smugglers' Ghost Cove | high-fantasy, contemporary-fantasy | 1 | north5a |
| Smugglers' Ghost Road | high-fantasy, contemporary-fantasy | 1 | north5a |
| Snow Woman | high-fantasy | 1 | north5a |
| Spell Shard | high-fantasy | 1 | settlement-vocab |
| Sphinx | high-fantasy | 1 | north5a |
| Sphinx Acre | high-fantasy | 1 | north5a |
| Sphinx Down | high-fantasy | 1 | north5a |
| Sphinx Farm | high-fantasy | 1 | north5a |
| Sphinx Gate | high-fantasy | 1 | north5b |
| Sphinx Halt | high-fantasy | 1 | north5b |
| Sphinx Hill | high-fantasy | 2 | north5a |
| Sphinx Memorial | high-fantasy | 1 | north5b |
| Sphinx Mere | high-fantasy | 1 | north5a |
| Sphinx Mountain | high-fantasy | 1 | north5a |
| Sphinx Pasture | high-fantasy | 1 | north5a |
| Sphinx Rock | high-fantasy | 1 | north5a |
| Sphinx Spinney | high-fantasy | 1 | north5a |
| Sphinx Stone | high-fantasy | 2 | north5a, north5b |
| Sphinx Tarn | high-fantasy | 1 | north5a |
| Sphinx's | high-fantasy | 1 | north5a |
| Spider Trickster | high-fantasy | 1 | north5a |
| Spider Trickster Fort | high-fantasy | 1 | north5b |
| Spider Trickster Tablet | high-fantasy | 1 | north5b |
| Spider Trickster Tor | high-fantasy | 1 | north5a |
| Spider Trickster Way | high-fantasy | 1 | north5a |
| Spirit | high-fantasy | 1 | north5a |
| Spirit Arm | high-fantasy | 1 | north5a |
| Spirit Bank | high-fantasy | 3 | north5a |
| Spirit Bay | high-fantasy | 1 | north5a |
| Spirit Clearing | high-fantasy | 2 | north5a |
| Spirit Cove | high-fantasy | 4 | north5a |
| Spirit Desert | high-fantasy | 1 | north5a |
| Spirit Dune | high-fantasy | 2 | north5a |
| Spirit Falls | high-fantasy | 2 | north5a |
| Spirit Farm | high-fantasy | 3 | north5a |
| Spirit Forest | high-fantasy | 3 | north5a |
| Spirit Halt | high-fantasy | 1 | north5b |
| Spirit House | high-fantasy | 1 | north5b |
| Spirit Isle | high-fantasy | 3 | north5a |
| Spirit Kingdom | high-fantasy | 2 | north5a |
| Spirit Lake | high-fantasy | 1 | north5a |
| Spirit Lands | high-fantasy | 1 | north5a |
| Spirit Mountain | high-fantasy | 1 | north5a |
| Spirit Pasture | high-fantasy | 1 | north5a |
| Spirit Path | high-fantasy | 1 | north5b |
| Spirit Plain | high-fantasy | 1 | north5a |
| Spirit Plateau | high-fantasy | 1 | north5a |
| Spirit Pole | high-fantasy | 1 | north5b |
| Spirit Quarter | high-fantasy | 1 | north5b |
| Spirit Ridge | high-fantasy | 1 | north5a |
| Spirit Road | high-fantasy | 1 | route-names |
| Spirit Savanna | high-fantasy | 1 | north5a |
| Spirit Scrub | high-fantasy | 1 | north5a |
| Spirit Spring | high-fantasy | 1 | north5a |
| Spirit Tavern | high-fantasy | 1 | north5b |
| Spirit Trail Halt | high-fantasy | 1 | north5b |
| Spirit Valley | high-fantasy | 3 | north5a |
| Spirit's | high-fantasy | 3 | north5a |
| Spirit's Halt | high-fantasy | 2 | north5b |
| Spirit's Rest | high-fantasy | 1 | north5b |
| Spunkie's Moss | high-fantasy | 1 | north5a |
| Staff of {thingDomain} / Orb of {thingDomain} | high-fantasy | 1 | named-things |
| Star Path | high-fantasy | 1 | north5b |
| Star Path Halt | high-fantasy | 1 | north5b |
| Star-Iron | high-fantasy | 1 | settlement-vocab |
| Starborn | high-fantasy | 1 | settlement-vocab |
| Starlit Pilgrim Path | high-fantasy | 1 | north5a |
| Starlit Way | space-opera | 1 | route-names |
| Statue of {deity} | high-fantasy | 1 | monument-names |
| Steam Sovereign | steampunk | 1 | settlement-vocab |
| steampunk | steampunk | 1 | deity-names |
| Stone Giant Bay | high-fantasy | 1 | north5a |
| Stone Giant Beach | high-fantasy | 1 | north5a |
| Stone Giant Crag | high-fantasy | 1 | north5a |
| Stone Giant Lodge | high-fantasy | 1 | north5b |
| Stone Giant Moor | high-fantasy | 1 | north5a |
| Stone Giant Reef | high-fantasy | 1 | north5a |
| Stone Giant Rest | high-fantasy | 1 | north5b |
| Stone Giant Walk | high-fantasy | 1 | north5b |
| Stone Giant Way | high-fantasy | 1 | north5b |
| Stone Guardian | high-fantasy | 1 | north5a |
| Stone Guardian Bay | high-fantasy | 1 | north5a |
| Stone Guardian Bog | high-fantasy | 1 | north5a |
| Stone Guardian Channel | high-fantasy | 1 | north5a |
| Stone Guardian Cove | high-fantasy | 1 | north5a |
| Stone Guardian Falls | high-fantasy | 1 | north5a |
| Stone Guardian Field | high-fantasy | 1 | north5a |
| Stone Guardian Moor | high-fantasy | 1 | north5a |
| Stone Guardian Path | high-fantasy | 1 | north5a |
| Stone Guardian Range | high-fantasy | 1 | north5a |
| Stone Guardian Road | high-fantasy | 1 | north5a |
| Stone Guardian Spring | high-fantasy | 1 | north5a |
| Stone Guardian Track | high-fantasy | 1 | north5a |
| Stone Guardian Vale | high-fantasy | 1 | north5a |
| Stone Guardian Valley | high-fantasy | 1 | north5a |
| Storm Giant | high-fantasy | 2 | north5a |
| Sun Island Spirit | high-fantasy | 1 | north5a |
| Sunken Bell | high-fantasy | 2 | north5a |
| Sunken Bell Bank | high-fantasy | 1 | north5a |
| Sunken Isle | high-fantasy | 1 | north5a |
| Sunken Isle Bank | high-fantasy | 1 | north5a |
| Sunken Kingdom | high-fantasy | 1 | north5a |
| Sunken Kingdom Bank | high-fantasy | 1 | north5a |
| Sunken Town Bay | high-fantasy | 1 | north5a |
| Sunken Town Isle | high-fantasy | 1 | north5a |
| Talking Condor Statue | high-fantasy | 1 | north5b |
| Talking Condor Tower | high-fantasy | 1 | north5b |
| Talking Condor Walk | high-fantasy | 1 | north5b |
| Talking Shark Inn | high-fantasy | 1 | north5b |
| Tall-Tale | high-fantasy | 1 | north5a |
| Tall-Tale Desert | high-fantasy | 1 | north5a |
| Tall-Tale Farm | high-fantasy | 1 | north5a |
| Tall-Tale Forest | high-fantasy | 1 | north5a |
| Tall-Tale Giant | high-fantasy | 1 | north5a |
| Tall-Tale Hill | high-fantasy | 1 | north5a |
| Tall-Tale Inlet | high-fantasy | 1 | north5a |
| Tall-Tale Island | high-fantasy | 1 | north5a |
| Tall-Tale Isle | high-fantasy | 1 | north5a |
| Tall-Tale Path | high-fantasy | 1 | north5a |
| Tall-Tale Province | high-fantasy | 1 | north5a |
| Tall-Tale Road | high-fantasy | 1 | north5a |
| Tall-Tale Spur | high-fantasy | 1 | north5a |
| Tall-Tale Stone | high-fantasy | 1 | north5a |
| Tall-Tale Track | high-fantasy | 1 | north5a |
| the {colour} Cog | steampunk | 1 | inn-names |
| the {heraldicBeast:poss} Hoard | high-fantasy | 1 | inn-names |
| The {mythBeast:poss} Waste | high-fantasy | 1 | wilds |
| The {mythBeast} Mountains | high-fantasy | 1 | wilds |
| The {mythFuse} Tree | high-fantasy | 1 | wilds |
| the {quality} Obelisk | high-fantasy | 1 | monument-names |
| the {sacredQuality} Engine | steampunk | 1 | deity-names |
| The {seaMonster:poss} Deep | high-fantasy | 1 | waters |
| the Aether and Anchor | steampunk | 1 | inn-names |
| the Brass {beast} / Aether {object} | steampunk | 1 | named-things |
| the Brass {creature} | steampunk | 1 | inn-names |
| the Brass {pantheonNoun} | steampunk | 1 | deity-names |
| the Clockwork {creature} | steampunk | 1 | inn-names |
| the Clockwork {figure} | steampunk | 1 | deity-names |
| the Clockwork {object} | steampunk | 1 | named-things |
| the Copper Kettle and Boiler | steampunk | 1 | inn-names |
| The Deep Halls of {town} | high-fantasy | 1 | wilds |
| the Dragon's {skyBodyPart} / the Wyrm / the Unicorn / the Witch's {skyObject} / the Giant's {skyObject} | high-fantasy, contemporary-fantasy | 1 | time-sky |
| The Drowned Isle of {town} | high-fantasy | 1 | waters |
| the Drowned King | high-fantasy | 1 | monument-names |
| the Drunken Dragon | high-fantasy | 1 | inn-names |
| the Gaslight Rooms | steampunk | 1 | inn-names |
| the Goblin's Rest | high-fantasy | 1 | inn-names |
| the Petrified {creature} | high-fantasy | 1 | monument-names |
| the Prancing {heraldicBeast} | high-fantasy | 1 | inn-names |
| the Sleeping Giant | high-fantasy | 1 | monument-names |
| the Stone Knight | high-fantasy | 1 | monument-names |
| the Troll and Toadstool | high-fantasy | 1 | inn-names |
| the Witch's {object} / the Giant's {object} | high-fantasy, contemporary-fantasy | 3 | named-things |
| the Wizard's {item} | high-fantasy | 1 | inn-names |
| Thunder Falls | high-fantasy | 1 | north5a |
| Thunder Range | high-fantasy | 1 | north5a |
| Thunder Ridge | high-fantasy | 1 | north5a |
| Thunder Valley | high-fantasy | 1 | north5a |
| Titan | high-fantasy | 2 | north5a |
| Titan's | high-fantasy | 2 | north5a |
| Titan's Back | high-fantasy | 4 | north5a |
| Titan's Falls | high-fantasy | 2 | north5a |
| Titan's Fountain | high-fantasy | 2 | north5a |
| Titan's Tower | high-fantasy | 2 | north5b |
| Titans' | high-fantasy | 2 | north5a |
| Titans' Mountains | high-fantasy | 2 | north5a |
| Titans' Realm | high-fantasy | 2 | north5a |
| Transactions of the {town} {society} / Proceedings of the {town} {society} | steampunk | 1 | named-things |
| Treasure Guardian | high-fantasy | 3 | north5a |
| Treasure Guardian Chapel | high-fantasy | 1 | north5a |
| Treasure Guardian Grove | high-fantasy | 1 | north5a |
| Treasure Guardian Moor | high-fantasy | 1 | north5a |
| Treasure Guardian's Bog | high-fantasy | 1 | north5a |
| Treasure Guardian's Road | high-fantasy | 1 | north5a |
| Trickster Goblin | high-fantasy | 1 | north5a |
| Trickster Goblin Bank | high-fantasy | 1 | north5a |
| Trickster Goblin Domain | high-fantasy | 1 | north5a |
| Trickster Goblin Enclosure | high-fantasy | 1 | north5a |
| Trickster Goblin Grove | high-fantasy | 1 | north5a |
| Trickster Goblin Path | high-fantasy | 1 | north5a |
| Trickster Goblin Peak | high-fantasy | 1 | north5a |
| Trickster Goblin Pillar | high-fantasy | 1 | north5b |
| Trickster Goblin Plain | high-fantasy | 1 | north5a |
| Trickster Goblin Road | high-fantasy | 1 | north5a |
| Trickster Goblin Shrine | high-fantasy | 1 | north5a |
| Trickster Goblin Square | high-fantasy | 1 | north5b |
| Trickster Goblin Stone | high-fantasy | 1 | north5a |
| Trickster Goblin Strait | high-fantasy | 1 | north5a |
| Trickster Goblin Stream | high-fantasy | 1 | north5a |
| Trickster Goblin Tavern | high-fantasy | 1 | north5b |
| Trickster Goblin Track | high-fantasy | 1 | north5a |
| Trickster Goblin's | high-fantasy | 2 | north5a |
| Trickster Grove | high-fantasy | 1 | north5a |
| Trickster Pen | high-fantasy | 1 | north5a |
| Trickster Rock | high-fantasy | 1 | north5a |
| Trickster Stone | high-fantasy | 3 | north5a, north5b |
| Trickster Valley | high-fantasy | 1 | north5a |
| Trickster's | high-fantasy | 2 | north5a |
| Trickster's Alley | high-fantasy | 1 | north5b |
| Trickster's Mountain | high-fantasy | 1 | north5a |
| Trickster's Rest | high-fantasy | 1 | north5b |
| Triton | high-fantasy | 1 | north5a |
| Triton's Fountain | high-fantasy | 1 | north5a |
| Triton's Stream | high-fantasy | 1 | north5a |
| Troll | high-fantasy | 8 | north5a, settlement-vocab |
| Troll Castle | high-fantasy | 1 | north5b |
| Troll Cross | high-fantasy | 2 | north5b |
| Troll Fell | high-fantasy | 1 | north5a |
| Troll Fold | high-fantasy | 2 | north5a |
| Troll Forest | high-fantasy | 2 | north5a |
| Troll Fort | high-fantasy | 1 | north5b |
| Troll Green | high-fantasy | 1 | north5b |
| Troll Hall | high-fantasy | 2 | north5b |
| Troll Hills | high-fantasy | 1 | north5a |
| Troll Holm | high-fantasy | 2 | north5a |
| Troll Inlet | high-fantasy | 1 | north5a |
| Troll Land | high-fantasy | 2 | north5a |
| Troll Lodge | high-fantasy | 1 | north5b |
| Troll Moor | high-fantasy | 1 | north5a |
| Troll Mountain | high-fantasy | 1 | north5a |
| Troll Pasture | high-fantasy | 2 | north5a |
| Troll Quarter | high-fantasy | 2 | north5b |
| Troll Rest | high-fantasy | 1 | north5b |
| Troll Road | high-fantasy | 1 | north5a |
| Troll Rock | high-fantasy | 2 | north5a |
| Troll Shrine | high-fantasy | 1 | north5b |
| Troll Skerry | high-fantasy | 2 | north5a |
| Troll Square | high-fantasy | 1 | north5b |
| Troll Stone | high-fantasy | 2 | north5b |
| Troll's | high-fantasy | 2 | north5a |
| Troll's Back | high-fantasy | 2 | north5a |
| Troll's Copper | high-fantasy | 1 | settlement-vocab |
| Troll's Glade | high-fantasy | 1 | north5a |
| Troll's Waste | high-fantasy | 2 | north5a |
| Twin Hunter | high-fantasy | 1 | north5a |
| Twin Hunter Clearing | high-fantasy | 1 | north5a |
| Twin Hunter Headland | high-fantasy | 1 | north5a |
| Twin Hunter Hill | high-fantasy | 1 | north5a |
| Twin Hunter Lake | high-fantasy | 1 | north5a |
| Twin Hunter Lands | high-fantasy | 1 | north5a |
| Twin Hunter Marsh | high-fantasy | 1 | north5a |
| Twin Hunter Pasture | high-fantasy | 1 | north5a |
| Twin Hunter Path | high-fantasy | 1 | north5a |
| Twin Hunter Reef | high-fantasy | 1 | north5a |
| Twin Hunter Ridge | high-fantasy | 1 | north5a |
| Twin Hunter Road | high-fantasy | 1 | north5a |
| Twin Hunter Track | high-fantasy | 1 | north5a |
| Twin Hunter's | high-fantasy | 2 | north5a |
| Underworld | high-fantasy | 3 | north5a |
| Underworld Bank | high-fantasy | 1 | north5a |
| Underworld Canoe | high-fantasy | 1 | north5a |
| Underworld Domain | high-fantasy | 1 | north5a |
| Underworld Dune | high-fantasy | 1 | north5a |
| Underworld Enclosure | high-fantasy | 1 | north5a |
| Underworld Grove | high-fantasy | 1 | north5a |
| Underworld Path | high-fantasy | 1 | north5a |
| Underworld Peak | high-fantasy | 1 | north5a |
| Underworld Plain | high-fantasy | 1 | north5a |
| Underworld Road | high-fantasy | 1 | north5a |
| Underworld Road Halt | high-fantasy | 1 | north5b |
| Underworld Shrine | high-fantasy | 1 | north5a |
| Underworld Stone | high-fantasy | 1 | north5a |
| Underworld Strait | high-fantasy | 1 | north5a |
| Underworld Stream | high-fantasy | 1 | north5a |
| Underworld Track | high-fantasy | 1 | north5a |
| Undying | high-fantasy | 1 | settlement-vocab |
| Unicorn | high-fantasy | 1 | settlement-vocab |
| Unicorn Hair | high-fantasy | 1 | settlement-vocab |
| Valhalla Hall | high-fantasy | 1 | north5b |
| Valkyrie | high-fantasy | 1 | north5a |
| Valkyrie's | high-fantasy | 2 | north5a |
| Valkyrie's Hall | high-fantasy | 1 | north5a |
| Valkyrie's Path | high-fantasy | 1 | north5a |
| Valkyrie's Road | high-fantasy | 1 | north5a |
| Valley of the Elves | high-fantasy | 3 | north5a |
| Vanishing Lake | high-fantasy | 1 | north5a |
| Walking Dead | high-fantasy, contemporary-fantasy | 2 | north5a |
| Walking Dead Lane | high-fantasy, contemporary-fantasy | 1 | north5b |
| Wand | high-fantasy | 1 | settlement-vocab |
| War Band Hills | high-fantasy | 1 | north5a |
| Warrior's Ghost | high-fantasy, contemporary-fantasy | 1 | north5a |
| Warriors' | high-fantasy | 1 | north5a |
| Washerwoman Ghost | high-fantasy, contemporary-fantasy | 1 | north5a |
| Water Bull's Muir | high-fantasy | 1 | north5a |
| Water Dog Fen | high-fantasy | 1 | north5a |
| Water Dog Field | high-fantasy | 1 | north5a |
| Water Dog Knoll | high-fantasy | 1 | north5a |
| Water Dog Rest | high-fantasy | 1 | north5b |
| Water Dog Statue | high-fantasy | 1 | north5b |
| Water Dog Water | high-fantasy | 1 | north5a |
| Water Dog Way | high-fantasy | 1 | north5b |
| Water Dog Well | high-fantasy | 1 | north5a |
| Water Fairy Crag | high-fantasy | 1 | north5a |
| Water Fairy Field | high-fantasy | 1 | north5a |
| Water Fairy Moor | high-fantasy | 1 | north5a |
| Water Fairy Territory | high-fantasy | 1 | north5a |
| Water Fairy Water | high-fantasy | 1 | north5a |
| Water Goblin Gate | high-fantasy | 1 | north5b |
| Water Goddess | high-fantasy | 1 | north5a |
| Water Goddess's Fall | high-fantasy | 1 | north5a |
| Water Goddess's Spring | high-fantasy | 1 | north5a |
| Water Horse | high-fantasy | 3 | north5a |
| Water Horse Channel | high-fantasy | 1 | north5a |
| Water Horse Inlet | high-fantasy | 1 | north5a |
| Water Horse Rest | high-fantasy | 1 | north5b |
| Water Horse Rock | high-fantasy | 1 | north5a |
| Water Horse Way | high-fantasy | 1 | north5a |
| Water Jaguar | high-fantasy | 1 | north5a |
| Water Lily Maiden | high-fantasy | 1 | north5a |
| Water Maiden | high-fantasy | 2 | north5a |
| Water Maiden's | high-fantasy | 1 | north5a |
| Water Maiden's Bank | high-fantasy | 1 | north5a |
| Water Maiden's Bay | high-fantasy | 1 | north5a |
| Water Maiden's Channel | high-fantasy | 1 | north5a |
| Water Maiden's Headland | high-fantasy | 1 | north5a |
| Water Maiden's Marsh | high-fantasy | 1 | north5a |
| Water Maiden's Spring | high-fantasy | 1 | north5a |
| Water Maiden's Stream | high-fantasy | 1 | north5a |
| Water Monster Acre | high-fantasy | 1 | north5a |
| Water Monster Plain | high-fantasy | 1 | north5a |
| Water Mother | high-fantasy | 2 | north5a |
| Water Mother Down | high-fantasy | 1 | north5a |
| Water Mother Heath | high-fantasy | 1 | north5a |
| Water Mother Lake | high-fantasy | 1 | north5a |
| Water Mother Range | high-fantasy | 1 | north5a |
| Water Mother Ridge | high-fantasy | 1 | north5a |
| Water Mother Spring | high-fantasy | 1 | north5a |
| Water Mother Statue | high-fantasy | 1 | north5b |
| Water Mother Tarn | high-fantasy | 1 | north5a |
| Water Mother's | high-fantasy | 1 | north5a |
| Water Mother's Marsh | high-fantasy | 1 | north5a |
| Water Mother's Shrine | high-fantasy | 1 | north5b |
| Water Nymph | high-fantasy | 1 | north5a |
| Water Nymph's | high-fantasy | 2 | north5a |
| Water Nymph's Field | high-fantasy | 1 | north5a |
| Water Nymph's Fountain | high-fantasy | 1 | north5a |
| Water Nymph's Grove | high-fantasy | 1 | north5a |
| Water Nymph's Marsh | high-fantasy | 1 | north5a |
| Water Nymph's Stream | high-fantasy | 1 | north5a |
| Water Nymph's Vale | high-fantasy | 1 | north5a |
| Water Palace | high-fantasy | 1 | north5b |
| Water Puma | high-fantasy | 1 | north5a |
| Water Python Copse | high-fantasy | 1 | north5a |
| Water Python Path | high-fantasy | 1 | north5a |
| Water Python Sands | high-fantasy | 1 | north5a |
| Water Python Statue | high-fantasy | 1 | north5b |
| Water Python Tower | high-fantasy | 1 | north5b |
| Water Spirit | high-fantasy | 5 | north5a |
| Water Spirit Spring | high-fantasy | 1 | north5a |
| Water Spirit Stream | high-fantasy | 1 | north5a |
| Water Spirit Tavern | high-fantasy | 1 | north5b |
| Water Spirit's | high-fantasy | 2 | north5a |
| Water Spirit's Fen | high-fantasy | 1 | north5a |
| Water Spirit's Fountain | high-fantasy | 1 | north5a |
| Water Spirit's Marsh | high-fantasy | 1 | north5a |
| Water Spirit's Swamp | high-fantasy | 1 | north5a |
| Water Sprite | high-fantasy | 4 | north5a |
| Water Sprite's Inlet | high-fantasy | 1 | north5a |
| Water Sprite's Marsh | high-fantasy | 1 | north5a |
| Water Sprite's Strand | high-fantasy | 1 | north5a |
| Water Wight | high-fantasy, contemporary-fantasy | 1 | north5a |
| Water Witch's Pool | high-fantasy, contemporary-fantasy | 1 | north5a |
| Water Wolf Path | high-fantasy | 1 | north5a |
| Water Wolf Tower | high-fantasy | 1 | north5b |
| Wave Giant | high-fantasy | 1 | north5a |
| Wave Maiden | high-fantasy | 1 | north5a |
| Wave Pillar | high-fantasy | 1 | north5b |
| Weeping Woman | high-fantasy, contemporary-fantasy | 2 | north5a |
| Weeping Woman Copse | high-fantasy, contemporary-fantasy | 1 | north5a |
| Weeping Woman Flat | high-fantasy, contemporary-fantasy | 1 | north5a |
| Weeping Woman Statue | high-fantasy, contemporary-fantasy | 1 | north5b |
| Weeping Woman Tower | high-fantasy, contemporary-fantasy | 1 | north5b |
| Weeping Woman's | high-fantasy, contemporary-fantasy | 2 | north5a |
| Well of the Fair Folk | high-fantasy | 2 | north5a |
| Well of the Piskies | high-fantasy | 1 | north5a |
| Well of the Seven Heads | high-fantasy | 1 | north5a |
| Well of the Water Sprites | high-fantasy | 1 | north5a |
| Well of Wisdom | high-fantasy | 3 | north5a |
| Werewolf | high-fantasy, contemporary-fantasy | 3 | north5a |
| Werewolf Bay | high-fantasy, contemporary-fantasy | 1 | north5a |
| Werewolf Gate | high-fantasy, contemporary-fantasy | 2 | north5b |
| Werewolf Lea | high-fantasy, contemporary-fantasy | 3 | north5a |
| Werewolf Lodge | high-fantasy, contemporary-fantasy | 1 | north5b |
| Werewolf Lordship | high-fantasy, contemporary-fantasy | 2 | north5a |
| Werewolf Meadow | high-fantasy, contemporary-fantasy | 1 | north5a |
| Werewolf Memorial | high-fantasy, contemporary-fantasy | 1 | north5b |
| Werewolf Road | high-fantasy, contemporary-fantasy | 1 | north5a |
| Werewolf Spring | high-fantasy, contemporary-fantasy | 1 | north5a |
| Werewolf Walk | high-fantasy, contemporary-fantasy | 1 | north5b |
| Whale Rider | high-fantasy | 1 | north5a |
| Whispering Stone | high-fantasy | 5 | north5b |
| White Lady | high-fantasy, contemporary-fantasy | 2 | north5a |
| White Lady's Grove | high-fantasy, contemporary-fantasy | 2 | north5a |
| White Lady's Stream | high-fantasy, contemporary-fantasy | 2 | north5a |
| Wight's | high-fantasy, contemporary-fantasy | 4 | north5a |
| Wight's Bank | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wight's Barrow | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wight's Bay | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wight's Brook | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wight's Cross | high-fantasy, contemporary-fantasy | 1 | north5b |
| Wight's Farm | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wight's Fen | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wight's Inn | high-fantasy, contemporary-fantasy | 1 | north5b |
| Wight's Memorial | high-fantasy, contemporary-fantasy | 1 | north5b |
| Wight's Moor | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wight's Road | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wight's Shrine | high-fantasy, contemporary-fantasy | 1 | north5b |
| Wight's Well | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wight's Wood | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wild Hunt | high-fantasy | 5 | north5a |
| Wild Hunt Forest | high-fantasy | 1 | north5a |
| Wild Hunt Tavern | high-fantasy | 3 | north5b |
| Wild Hunt's | high-fantasy | 4 | north5a |
| Wild Hunt's Road | high-fantasy | 1 | north5a |
| Wild Man | high-fantasy | 4 | north5a |
| Wild Man's Grove | high-fantasy | 3 | north5a |
| Will-o'-the-Wisp | high-fantasy | 1 | north5a |
| Will-o'-the-Wisp Fen | high-fantasy | 1 | north5a |
| Will-o'-the-Wisp Marsh | high-fantasy | 1 | north5a |
| Will-o'-the-Wisp Mire | high-fantasy | 1 | north5a |
| Will-o'-the-Wisp Moor | high-fantasy | 1 | north5a |
| Wind | high-fantasy | 1 | north5a |
| Wind Horse | high-fantasy | 1 | north5a |
| Wind Horse Camp | high-fantasy | 1 | north5b |
| Wind Horse Copse | high-fantasy | 1 | north5a |
| Wind Horse Desert | high-fantasy | 1 | north5a |
| Wind Horse Lake | high-fantasy | 1 | north5a |
| Wind Horse Palace | high-fantasy | 1 | north5b |
| Wind Horse Path | high-fantasy | 1 | north5a |
| Wind Horse Peak | high-fantasy | 1 | north5a |
| Wind Horse Pole | high-fantasy | 1 | north5b |
| Wind Horse Tower | high-fantasy | 1 | north5b |
| Wind Horse Waste | high-fantasy | 1 | north5a |
| Winged | high-fantasy | 6 | north5a |
| Winged Horse | high-fantasy | 2 | north5a |
| Winged Horse Flat | high-fantasy | 1 | north5a |
| Winged Horse Grove | high-fantasy | 1 | north5a |
| Winged Horse Heath | high-fantasy | 1 | north5a |
| Winged Horse Hill | high-fantasy | 1 | north5a |
| Winged Horse Lake | high-fantasy | 1 | north5a |
| Winged Horse Lea | high-fantasy | 1 | north5a |
| Winged Horse Marsh | high-fantasy | 1 | north5a |
| Winged Horse Meadow | high-fantasy | 1 | north5a |
| Winged Horse Path | high-fantasy | 1 | north5a |
| Winged Horse Tor | high-fantasy | 1 | north5a |
| Winged Horse Walk | high-fantasy | 1 | north5b |
| Winged Horse Waste | high-fantasy | 1 | north5a |
| Witch | high-fantasy, contemporary-fantasy | 3 | north5a, settlement-vocab |
| Witch Month / Dragon Month / Fair Folk Month | high-fantasy, contemporary-fantasy | 1 | time-sky |
| Witch Path | high-fantasy, contemporary-fantasy | 1 | north5a |
| Witch Penny | high-fantasy, contemporary-fantasy | 1 | settlement-vocab |
| Witch Tower | high-fantasy, contemporary-fantasy | 1 | north5b |
| Witch Way | high-fantasy, contemporary-fantasy | 1 | route-names |
| Witch's | high-fantasy, contemporary-fantasy | 4 | north5a |
| Witch's Alley | high-fantasy, contemporary-fantasy | 2 | north5b |
| Witch's Chapel | high-fantasy, contemporary-fantasy | 2 | north5b |
| Witch's Fountain | high-fantasy, contemporary-fantasy | 1 | north5a |
| Witch's Grove | high-fantasy, contemporary-fantasy | 2 | north5a |
| Witch's Inn | high-fantasy, contemporary-fantasy | 1 | north5b |
| Witch's Marsh | high-fantasy, contemporary-fantasy | 1 | north5a |
| Witch's Ring | high-fantasy, contemporary-fantasy | 1 | north5a |
| Witch's Stone | high-fantasy, contemporary-fantasy | 1 | north5a |
| Witch's Stream | high-fantasy, contemporary-fantasy | 1 | north5a |
| Witch's Tavern | high-fantasy, contemporary-fantasy | 1 | north5b |
| Witch's Tower | high-fantasy, contemporary-fantasy | 1 | north5b |
| Wizard | high-fantasy | 2 | settlement-vocab |
| Wizard's Penny | high-fantasy | 1 | settlement-vocab |
| Wolf Mother | high-fantasy | 1 | north5a |
| Wolf Mother's | high-fantasy | 1 | north5a |
| Wood Spirit | high-fantasy | 1 | north5a |
| Wood Spirit's | high-fantasy | 1 | north5a |
| Wood Sprite Path | high-fantasy | 1 | north5a |
| Wood Sprite Tower | high-fantasy | 1 | north5b |
| Wreck Ghost | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wrecker's Ghost | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wyrm | high-fantasy | 5 | north5a, settlement-vocab |
| Wyrm Channel | high-fantasy | 1 | north5a |
| Wyrm Down | high-fantasy | 1 | north5a |
| Wyrm Falls | high-fantasy | 1 | north5a |
| Wyrm Hill | high-fantasy | 1 | north5a |
| Wyrm Isle | high-fantasy | 2 | north5a |
| Wyrm Kingdom | high-fantasy | 1 | north5a |
| Wyrm Ridge | high-fantasy | 1 | north5a |
| Wyrm Strait | high-fantasy | 1 | north5a |
| Wyrm Tower | high-fantasy | 1 | north5b |
| Wyrm's | high-fantasy | 2 | north5a |
| Wyvern | high-fantasy | 2 | settlement-vocab |
| Yaksha | high-fantasy | 1 | north5a |
| Yaksha Clearing | high-fantasy | 1 | north5a |
| Yaksha Headland | high-fantasy | 1 | north5a |
| Yaksha Hill | high-fantasy | 1 | north5a |
| Yaksha Lake | high-fantasy | 1 | north5a |
| Yaksha Lands | high-fantasy | 1 | north5a |
| Yaksha Marsh | high-fantasy | 1 | north5a |
| Yaksha Pasture | high-fantasy | 1 | north5a |
| Yaksha Path | high-fantasy | 1 | north5a |
| Yaksha Pillar | high-fantasy | 1 | north5b |
| Yaksha Reef | high-fantasy | 1 | north5a |
| Yaksha Ridge | high-fantasy | 1 | north5a |
| Yaksha Road | high-fantasy | 1 | north5a |
| Yaksha Rock | high-fantasy | 1 | north5a |
| Yaksha Square | high-fantasy | 1 | north5b |
| Yaksha Track | high-fantasy | 1 | north5a |
| Yaksha's | high-fantasy | 2 | north5a |
| Yaksha's Rest | high-fantasy | 1 | north5b |
| Zar | high-fantasy | 1 | north5a |
| Zar Desert | high-fantasy | 1 | north5a |
| Zar Falls | high-fantasy | 1 | north5a |
| Zar Farm | high-fantasy | 1 | north5a |
| Zar Forest | high-fantasy | 1 | north5a |
| Zar Grove | high-fantasy | 1 | north5a |
| Zar Island | high-fantasy | 1 | north5a |
| Zar Kingdom | high-fantasy | 1 | north5a |
| Zar Lands | high-fantasy | 1 | north5a |
| Zar Pasture | high-fantasy | 1 | north5a |
| Zar Pen | high-fantasy | 1 | north5a |
| Zar Pillar | high-fantasy | 1 | north5b |
| Zar Quarter | high-fantasy | 1 | north5b |
| Zar Range | high-fantasy | 1 | north5a |
| Zar Ridge | high-fantasy | 1 | north5a |
| Zar Rock | high-fantasy | 1 | north5a |
| Zar Spirit | high-fantasy | 1 | north5a |
| Zar Spring | high-fantasy | 1 | north5a |
| Zar Square | high-fantasy | 1 | north5b |
| Zar Stone | high-fantasy | 3 | north5a, north5b |
| Zar Valley | high-fantasy | 2 | north5a |
| Zar's | high-fantasy | 2 | north5a |
| Zar's Hill | high-fantasy | 2 | north5a |
| Zar's House | high-fantasy | 1 | north5b |
| Zar's Isle | high-fantasy | 1 | north5a |
| Zar's Tavern | high-fantasy | 1 | north5b |
