// Batch 7d: the post-apocalyptic world: what stands after the fall. Scrap and salvage, walls and waterholes, warlords, bunker children and jokes painted on oil drums. Read by
// install.mjs; the form is contemporary-fantasy.mjs's. It runs from the modern era to the interstellar, so nothing here says what fell, or when.
export default {
  style: "post-apocalyptic", prefix: "pa", setting: "PA",
  pools: {
    Adj: "Salvaged|Scavenged|Barricaded|Patched-Up|Dust-Blown|Overgrown|Looted|Jury-Rigged;Rebuilt|Unfallen|Hard-Held|Sun-Forged|First-Lit|High-Walled;Ash-Grey|Starved|Poisoned|Raided|Bone-Strewn|Plague-Marked;Duct-Taped|Mostly Safe|Tinned|Hand-Painted|Barely Working|Goat-Pulled;Glowing|Mutated|Silent|Half-Remembered|Still-Ticking|Unlooted",
    Owner: "Scavenger|Water-Seller|Wall Guard|Road Warden|Fuel Trader|Seed-Keeper|Scout|Wagoner;Warlord|Last President|Dam Queen|Wall-Builder|Road King|Fire-Bringer;Raider Chief|Grave-Digger|Cannibal Cook|Plague Nurse|Toll-Taker|One-Eyed Sniper;Tin-Can Cook|Radio Comedian|Goat Baron|Bathtub Brewer|Battery Thief|Last Optimist;Bunker Child|Glow Prophet|Mutant King|Frozen Soldier|Map-Eater|Last Librarian",
    Folk: "Scavengers|Water-Sellers|Wall Guards|Road Wardens|Fuel Traders|Seed-Keepers|Scouts|Survivors;Warlords|Wall-Builders|Road Kings|Dam Queens|Fire-Bringers|First Planters;Raiders|Grave-Diggers|Cannibals|Plague Nurses|Toll-Takers|Starving;Tin-Can Cooks|Goat Barons|Bathtub Brewers|Battery Thieves|Last Optimists|Junkyard Players;Bunker Children|Glow Prophets|Mutants|Frozen Soldiers|Map-Eaters|Quiet Ones",
    Mark: "Rust|Scrap|Dust|Tyre|Barricade|Fuel-Drum|Wreckage|Waterhole;Bonfire|Dam|Watchtower|Convoy|First Harvest|Sunrise;Ash|Bone|Fallout|Skull|Plague|Raider;Tin-Can|Shopping-Trolley|Duct-Tape|Goat|Bathtub|Lost-Sock;Glow|Crater|Mutant|Relic|Geiger|Dead-Channel",
    Word: "Rust|Scrap|Dust|Tyre|Salt|Barrow|Patch|Wreck;Wall|Fire|Sun|Dam|Tower;Ash|Bone|Skull|Plague|Famine;Tin|Goat|Spoon|Sock|Bean;Glow|Crater|Geiger|Echo|Hush",
  },
  land: "The Last N of {town}",
  nouns: {
    road: "Road", motor: "Highway", rail: "Handcart Line", trade: "Caravan Road", trade2: "Salvage Run", pilgrim: "Long Walk", street: "Street", row: "Row", square: "Square", yard: "Scrapyard", quarter: "Quarter", ward: "Camp",
    inn: "Rest", tavern: "Still", eating: "Cookhouse", eating2: "Soup Pot", fort: "Stockade", battery: "Watchtower", house: "Shelter", house2: "Bunker", hall: "Meeting Hall", civic: "Pump-House",
    colossus: "Effigy", stone: "Cairn", column: "Marker", tomb: "Grave", vault: "Bunker", works: "Barricades", years: "Winters", coin: "Washer", bond: "Water Chit", standard: "Bullet Standard",
    court: "Moot", fair: "Swap Meet", shrine: "Shrine", temple: "Temple",
  },
  types: {
    esoteric: "Circle|Keepers|Listeners", arcane: "Tinkers|Relic School|Workshop", holy: "Pilgrims|Mission|Order", unit: "Militia|Wall Guard|Outriders", chivalric: "Road Knights|Order|Wardens", mercenary: "Hired Guns|Convoy Guard|Company",
    thieves: "Looters|Fuel Thieves|Night Hands", assassins: "Throat-Cutters|Long Shots|Quiet Knives", gang: "Raiders|Riders|Mob", craft: "Tinkers|Scrap-Smiths|Menders", merchant: "Caravan|Swap Meet|Traders", chartered: "Water Company|Salvage Company|Fuel Company",
    company: "Scavengers|Wanderers|Crew", expedition: "Expedition|Salvage Run|Search Party", hunters: "Hunters|Trackers|Mutant Hunters", council: "Council|Water Council|Moot", faction: "Holdouts|League|Remnant", secret: "Bunker Circle|Whisper|Hidden Ones",
  },
  land_names: {
    mountainNames: {
      peak: "The Peak of the First Fire|Mount Unfallen;The Peak of the Crashed Airliner|Mount Last Breath;Mount Good Enough|The Peak With the Working Toilet;The Peak That Glows at Dusk|The Summit of the Blinking Mast",
      range: "The Mountains That Stood|The Range of the Wall-Builders;The Ash-Choked Range|The Mountains of the Frozen Convoys;The Range of Escaped Goats|The Too-Steep-to-Raid Mountains;The Range of Sealed Doors|The Mountains That Hum Below",
      ridge: "The Ridge of the Last Stand|Beacon-Fire Ridge;The Ridge of Picked Bones|Sniper's Supper Ridge;The Ridge of Rolling Tyres|Runaway Trolley Ridge;The Ridge of Dead Aerials|The Ridge of Melted Glass",
    },
    forestNames: {
      forest: "The Forest That Took the City Back|The Forest of the New Dawn;The Forest of Hanging Cars|The Leafless Forest;The Forest of Washing Lines|The Wood of Feral Poodles;The Forest of Pale Leaves|The Forest With Street Lamps",
      grove: "The Seed-Keepers' Grove|The Grove of the First Apples;The Grove of Hanged Raiders|The Stump Grove;The Grove of Tinned Peaches|The Hammock Grove;The Grove of Glowing Fruit|The Grove That Grew Overnight",
      clearing: "The Clearing of the First Council|The Beacon Glade;The Clearing of the Burnt Caravan|The Clearing of Small Graves;The Clearing of the Football Truce|The Clearing of the Exploded Still;The Clearing of the Open Hatch|The Glade of Three-Eyed Deer",
    },
    desertNames: {
      desert: "The Desert of the Road Kings|The Desert Where the City Shone;The Desert That Was a Sea|The Thousand-Mile Grave;The Desert of the Empty Swimming Pools|The Desert of One Working Fan;The Desert of Black Glass|The Desert of Ticking Sands",
      dune: "The Dunes of the Buried Towers|The Warlord's Golden Dunes;The Dunes of the Dry Convoy|The Dunes of Teeth;The Surfboard Dunes|The Dunes of a Million Sunglasses;The Dunes That Bury by Night|The Pale Green Dunes",
      rock: "The Rock of the First Broadcast|Holdfast Pillar;The Rock of the Last Bullet|Vulture's Table;The Rock With a Sofa on Top|The Rock Called Bob;The Rock That Ticks|The Shadow-Burned Rock",
    },
    moorNames: {
      moor: "The Moor of the Free Survivors|The Moor of the Great Bonfire;The Moor of the Abandoned Ambulances|The Moor of the Starved Regiment;The Moor of the Runaway Caravan|The Moor of Tactical Sheep;The Moor of the Humming Fence|The Moor of the Long Static",
      hill: "The Hill of the Last Flag|Sunrise Hill;The Hill of Shallow Graves|Raiders' Gallows Hill;The Hill of the Sledging Bathtub|Trolley Race Hill;The Hill With a Lift Shaft|The Hill That Is a Fallen Tower",
      stone: "The Stone of the New Law|The Stone Where They Stopped Running;The Stone of the Lost Count|The Plague-Line Stone;The Stone That Once Had Signal|The Stone of the Shared Lunch;The Stone Warm to the Touch|The Stone With a Hazard Sign",
    },
    wetlandNames: {
      marsh: "The Marsh of the Stilt Kings|The Clean-Water Marsh;The Marsh of Sunken Suburbs|The Leaking Barrel Marsh;The Marsh of the Bathtub Navy|The Frog-Leg Feast Marsh;The Marsh of Luminous Reeds|The Marsh of Two-Headed Herons",
      bog: "The Bog of the Buried Seed Store|The Wall-Builders' Peat;The Bog That Swallowed the Refugees|The Sump of the Old Refinery;The Bog of Left Boots|The Bog of Reasonable Mud;The Bog of Bubbling Batteries|The Bog Where Radios Float",
      isle: "The Isle of the Last Doctor|The Safe Islet;The Isle of the Plague Boat|The Isle of Eaten Dogs;The Isle of the Tin Boat Pirates|The Isle of One Chicken;The Isle on the Roof|The Isle of Wide-Awake Children",
    },
    grasslandNames: {
      plain: "The Plain of the Great Caravan|The Plain of the Hundred Bonfires;The Plain of Rusted Harvesters|The Plain of the Long Hunger;The Plain of Feral Lawnmowers|The Plain of Slow Car Chases;The Plain of Grey Grass|The Plain of Standing Doors",
      down: "The Downs of the Free Herds|The Watchfire Downs;The Downs of the Retreat|The Downs of Empty Tents;The Downs of the Wheelbarrow Race|The Kite-Signal Downs;The Downs of White Dust|The Downs of Buried Sirens",
      meadow: "The Meadow of the First Harvest|The Meadow Where Peace Was Made;The Meadow of the Nine Crosses|The Meadow Sown With Salt;The Meadow of the Dancing Goats|The Meadow of Found Sandwiches;The Meadow of Giant Daisies|The Meadow That Glows for the Dead",
    },
    lands: {
      country: "The Land Held by the Wall|The Country of the New Harvest;The Country of Ashes and Dogs|The Land of the Last Winter;The Land of Tinned Food and Good Company|The Country Nobody Else Wanted;The Land Under the Green Sky|The Country of Quiet Machines",
      shire: "The Dam Queen's District|The District of the First Wells;The Dead Zone District|The District of Burnt Schools;The Free Goat District|The District of Overpriced Water;The District Inside the Crater|The District of Sleeping Bunkers",
      parish: "The Township of the Unfallen|The Village of the First Lamp;The Village of the Boiled Boots|The Emptied Township;Slightly Safer|The Village of the Last Teapot;The Village in the Cooling Tower|The Township That Never Speaks",
    },
    farmland: {
      field: "The Field of the Saved Seed|The Field That Fed the Wall;The Field of Bitter Wheat|The Field Ploughed With Bones;The Field of the Bean Truce|The Scarecrow Army's Field;The Field of Purple Corn|The Field That Clicks",
      enclosure: "The Paddock of the Last Horses|The Warlord's Ox-Pen;The Pen Behind the Razor Wire|The Paddock of Skinny Cows;The Goat Parliament|The Car-Door Paddock;The Paddock of Six-Legged Calves|The Pen of the Thing They Feed",
      farm: "Holdfast Farm|The Farm of the First Bread;The Farm That Paid the Raiders|Hunger's End Farm;Tin-Roof Turnip Farm|The Farm on the Ring-Road Roundabout;The Farm Under the Glass Dome|The Mushroom Bunker Farm",
    },
    hillsValleys: {
      hill: "The Hill of the Rebuilt Tower|Lookout-Fire Hill;The Hill of the Fallen Pylons|The Hill the Raiders Took;The Hill of Roped-Up Bicycles|Two-Sheep Hill;The Hill With a Humming Hatch|The Hill of Glass Rain",
      ridge: "The Ridge of the Water War|The Wall Before the Wall;The Ridge of Burnt-Out Tanks|The Ridge of Spent Cartridges;The Ridge of the Zip-Wire Post|Goat-Wins Ridge;The Ridge of Bent Shadows|The Ridge the Birds Avoid",
      valley: "The Valley of Clean Rain|The Vale of the Free Holds;The Valley of the Bread Queue|The Valley of the Poisoned Wells;The Valley of Car-Horn Music|The Vale of Decent Soup;The Valley of Silent Turbines|The Valley of Sleepers",
    },
    riversInland: {
      stream: "The River of the Dam Queen|The Clean River;The River of Drums and Drowned Cars|The Don't-Drink Water;The River of Rafts and Rubber Ducks|The Laundry Truce Water;The River That Glitters Wrong|The River of Whispering Pipes",
      lake: "The Lake That Saved the Caravan|The Reservoir of the New Law;The Lake of the Drowned Town|The Yellow Lake;The Lake of the Swan-Boat Navy|The Skinny Fishermen's Lake;The Lake in the Crater|The Lake With Lights Still On",
      falls: "The Falls of the Water-Wheel Queen|The Falls of the First Power;The Falls of the Broken Dam|The Refugees' Leap;The Falls of the Weekly Bath|The Falls of the Lost Canoe;The Falls of Warm Rain|The Falls That Ran Backward Once",
    },
    seasLakes: {
      sea: "The Sea of the Raft Cities|The Sea of the New Sails;The Dead Trawler Sea|The Sea of Floating Coffins;The Sea of Unclaimed Yachts|The Sea of Message Bottles;The Sea That Came Inland|The Sea of Pale Whales",
      bay: "The Bay of the Tanker Fortress|The Bay of the First Landing;The Bay of the Beached Liners|The Bay of Bad Fish;The Bay of the Pedal-Boat Pirates|The Bay of Free Lifejackets;The Bay of Drowned Traffic Lights|The Bay of Green Fire",
      inlet: "The Inlet of the Salvage Fleet|The Inlet of the Safe Lamp;The Raiders' Moorings|The Inlet of the Quarantine Flag;The Inlet of the Duct-Taped Boats|The Inlet of the Honest Smuggler;The Inlet of the Open Hatch|The Inlet of Blind Fish",
    },
    coastsIslands: {
      cove: "The Cove of the Last Fleet|The Lighthouse-Keepers' Cove;The Cove of Bleached Bones|The Cove of the Empty Lifeboats;The Cove of the Bathtub Regatta|The Cove of Sunburnt Survivors;The Cove of Melted Pebbles|The Cove That Clicks at Low Tide",
      headland: "The Head of the Relit Lighthouse|Holdfast Head;The Point of the Final Evacuation|Wrecker's Harvest Point;The Point of the Useless Car Park|Ice-Cream Van's Rest;The Head of the Singing Pylons|The Point of the Burnt Shadows",
      island: "The Island That Never Fell|The Island of the Seed Vault;The Island of the Plague Ships|The Island They Rowed Away From;The Island of Tame Rabbits|The Island of the Last Cricket Match;The Island of the Sleeping Reactor|The Island With Its Lights On",
    },
    seaCharts: {
      reef: "The Reef of the Drowned Towers|The Skyscraper Reef;The Reef of the Refugee Fleet|The Hull-Openers;The Shopping Centre Reef|The Reef of a Thousand Fridges;The Reef of Glowing Coral|The Reef of Working Lifts",
      bank: "The Bank of the Treasure Tankers|The Salvage Kings' Sands;The Bank of Burnt Oil|The Lifeboat Shoals;The Bank of the Stuck Ferry|The Sofa Shoals;The Bank That Was a Motorway|The Ticking Sandbar",
      channel: "The Channel of the Raft Kings|The Safe Lamp Passage;The Channel of Sunken Cranes|The Toll-Taker's Narrows;The Channel of Honking Rafts|The Left at the Church Spire Passage;The Channel Over the City|The Passage of the Dead Buoys",
    },
    routeNames: {
      road: "The Road of the Great Return|The Road the Convoy Held;The Road of Burnt-Out Cars|The Bone-Marker Road;The Road of the Shopping-Trolley Racers|The Mostly There Road;The Road Under the Pylons|The Road With No Birds",
      trade: "The Water Caravan Road|The Golden Fuel Run;The Bullet Run|The Black Water Run;The Tinned Beans Run|The Goat and Battery Road;The Relic Run|The Run Through the Glow",
      pilgrim: "The Walk to the First Bonfire|The Way of the Unfallen;The Walk of the Last Winter|The Road to the Burnt Cathedral;The Walk to the Working Jukebox|The Barefoot-by-Accident Way;The Walk to the Sleeping Bunker|The Pilgrimage to the Dead Channel",
      motor: "The Cleared Highway|The Convoy Kings' Motorway;The Ten-Mile Pile-Up|The Raiders' Toll Bridge Road;The Shopping-Trolley Speedway|The Goat-Drawn Motorway;The Motorway Under the Moss|The Glowing Flyover",
      rail: "The First Train Running|The Iron Road of the Rebuilders;The Bone Train Line|The Line of Burnt Carriages;The Pedal-Cart Railway|The Mostly Upright Line;The Train Nobody Drives|The Tunnel of Whispering Rails",
    },
  },
  sacred: "the Cathedral of Car Doors|the Temple of the First Fire|the Chapel of the Unfallen|the Shrine of Clean Water;the Chapel of the Counted Dead|the Shrine of the Last Bullet|the Ash Altar|the Temple of Hung Gas Masks;the Shrine of the Tinned Peach|the Chapel of the Working Kettle|the Temple of the Traffic Cone|the Chapel of Good Boots;the Temple of the Glow|the Shrine of the Unexploded Bomb|the Altar of the Dead Television|the Chapel of the Sealed Door",
  urban: {
    streets: {
      streets: "Wall-Builders' Way|The Street of the First Lamp;Barricade Street|Dead Dog Row;Tin-Roof Street|The Street of Useful Junk;The Street of Shadows on Walls|Geiger Row",
      squares: "The Square of the Great Bonfire|New Law Square;The Square of the Water Queue|The Hanging Lamp-Post Square;Swap-Meet Square|The Square of the Upside-Down Bus;The Square of the Unopened Hatch|The Square of the Melted Clock",
      districts: "The Inner Wall|The Lamplit Quarter;The Quarantine Quarter|The Outside;The Bathtub Brewers' Quarter|Trolleytown;The Glowing Blocks|The Quarter Below the Hatch",
    },
    inns: {
      inn: "the Four Whole Walls|the Unfallen Hotel;the Last Bed Before the Waste|the Sleep With One Eye Open;the Hole in the Roof|the Clean-ish Blanket;the Glowing Pillow|the Room They Never Opened",
      tavern: "the Warlord's Cup|the First Fire;the Last Round|the Skull and Funnel;the Bathtub and Ladle|the Slightly Blinding;the Three-Legged Stranger|the Dead Channel",
      eating: "the First Bread|the Warlord's Table;the Don't Ask What It Is|the Bone Broth;the Hot Tin|the Rat, Probably;the Glowing Mushroom|the Vending Machine That Still Works",
    },
    buildings: {
      defence: "The Wall of Ten Thousand Cars|The Citadel in the Stadium;The Stockade of Skulls|The Tower of the Last Bullet;The Fort Made of Fridges|Fort Probably;The Bunker That Locks From Outside|The Wall That Hums at Night",
      residence: "The Dam Queen's House|The House With Glass in Every Window;The House of the Boarded Family|The Bus Where Nine Froze;The Upside-Down Bus House|The Four-Bathtub Mansion;The House in the Cooling Tower|The Bunker Set for Dinner",
      civic: "The Hall of the New Law|The Library That Was Saved;The Fever House|The Hall of the Missing;The Bureau of Spare Buttons|The Town Hall and Goat Shed;The Museum of Remote Controls|The School of Forgotten Words",
    },
    monuments: {
      statue: "The Scrap-Iron Giant|The Woman Who Built the Wall;The Statue With Its Arms Eaten by Rain|The Mother With the Empty Bowl;The Statue of the Heroic Goat|The Shop Dummy in a Crown;The Statue of Someone Forgotten|The Figure Printed on the Wall",
      stone: "The Cairn of the First Winter|The Marker of the New Year One;The Cairn of Children's Shoes|The Marker of the Plague Line;The Monument to Hot Showers|The Cairn of Empty Tins;The Marker in a Dead Language|The Cairn That Keeps Growing",
      tomb: "The Grave of the Last President|The Road King's Buried Car;The Pit of the First Winter|The Grave Dug Too Shallow;The Tomb With a Spare Tyre|The Grave of a Very Good Dog;The Sealed Reactor Tomb|The Grave With Knocking In It",
    },
  },
  groups: {
    mysticOrders: {
      esoteric: "The Keepers of the First Fire|The Circle of the Unfallen;The Children of the Ash|The Circle of the Final Siren;The Order of the Sacred Tin-Opener|The Believers in Takeaway;The Listeners to the Dead Channel|The Order of the Sealed Hatch",
      arcane: "The Relic Engineers|The School of Saved Books;The Tinkers of Unexploded Things|The Poison-Tasters;The Society for Turning It Off and On|The Experimental Battery Club;The Readers of Dead Screens|The Glow Adepts",
      holy: "The Pilgrims of the New Dawn|The Order of Clean Water;The Brothers of the Mass Grave|The Mission to the Fever Camps;The Order of Shared Soup|The Church of the Next Tin;The Prophets of the Crater|The Order of the Silent Siren",
    },
    martialOrders: {
      unit: "The First Wall Guard|The Dam Queen's Lancers;The Last Hundred|The Rust and Bone Militia;The Saucepan Infantry|The Shopping-Trolley Cavalry;The Bunker Regiment|The Soldiers Who Woke Late",
      chivalric: "The Knights of the Long Convoy|The Order of the Relit Lamp;The Knights of the Empty Tank|The Order of the Last Bullet;The Knights of the Hubcap Shield|The Order of the Spare Tyre;The Knights of the Glow|The Order of the Numbered Hatch",
      mercenary: "The Golden Convoy Guard|The Sunrise Company;The Bone-Paid Company|The Winter Wolves of the Overpass;The Will Fight for Soup Company|The Nearly Loaded Rifles;The Masked Water Guard|The Company From the Crater",
    },
    underworldGroups: {
      thieves: "The Princes of Salvage|The Midnight Fuel Kings;The Grave-Strippers|The Ration Rats;The Sock Bandits|The Sticky-Fingered Tinkers;The Hatch-Openers|The Thieves in Gas Masks",
      assassins: "The Warlord's Shadow|The Long Rifle Sisters;The Well-Poisoners|The Order of the Quiet Winter;The Bad Mushroom Cooks|The Falling Fridge Company;The Pale Visitors|The Ones Who Leave No Dust",
      gang: "The Highway Kings|The Flame-Painted Riders;The Skull Tyre Gang|The Marrow Boys;The Leather Trouser Collective|The Hubcap Hooligans;The Glow-Eyed Mob|The Mannequin Gang",
    },
    tradeGuilds: {
      craft: "The Guild of Wall-Builders|The Master Scrap-Smiths;The Coffin-Board Carpenters|The Bullet Casters' Guild;The Duct-Tape Guild|The Sock-Darners' Union;The Lens-Grinders of the Old World|The Menders of Dead Radios",
      merchant: "The Great Water Caravan|The Sunrise Traders;The Dealers in Dead Men's Boots and Beans|The Ration Hoarders;The Slightly Dented Tin Company|The Swap-You-a-Goat Company;The Sellers of Sealed Boxes|The Relic Market",
      chartered: "The Great Dam Water Company|The First Harvest Company;The Drought Company|The Gravel and Bone Company;The Honest Moonshine Company|The Last Biscuit Company;The Company Still on Its Old Contract|The Glow Salvage Company",
    },
    adventureCompanies: {
      company: "The Road Kings' Companions|The Unfallen Company;The Last of the Ninth Convoy|The Company of Empty Canteens;The Wrong Turn Wanderers|The Company of the Good Dog;The Children From the Bunker|The Walkers in the Glow",
      expedition: "The Great Expedition to the Coast|The Search for the Seed Vault;The Expedition That Ate Its Mules|The Search for the Missing Convoy;The Quest for Coffee|The Search for the Other Boot;The Journey to the Dead Channel|The Expedition Below the City",
      hunters: "The Warlord's Great Hunt|The Highway Stag Hunters;The Raider Hunters|The Hunters of the Hungry Winter;The Rabbit and Radish Hunters|The Feral Poodle Trackers;The Hunters of the Glowing Herd|The Machine Hunters",
    },
    powerFactions: {
      council: "The Council of the New Law|The Assembly of the Unfallen;The Last Water Council|The Quarantine Committee;The Council of Whoever Turned Up|The Committee for Soap;The Council of Bunker Voices|The Moot of the Masked",
      faction: "The League of the Rebuilt Cities|The New Dawn Party;The Burn It Again League|The Hoarders' Front;The Bring Back Biscuits Party|The Four-Day Digging Week League;The Children of the Crater|The Party of the Old Flag",
      secret: "The Keepers of the Last Map|The Heirs of the Old Government;The Poisoners of Wells|The Hand in the Ration Store;The Secret Chocolate Circle|The Bean-Counters;The People Under the Hatch|The Whisper in the Static",
    },
  },
  bynames: {
    epithets: {
      character: "the Unfallen|the Fire-Hearted;the Ash-Eyed|the Starved Twice;the Reliably Lost|the Tinned-Food Gourmet;the Glow-Touched|the Long Asleep",
      deeds: "the Builder of the Wall|the Bringer of Water;the Eater of Boots|the Burier of a City;the Champion of the Trolley Race|the Mender of Kettles;the Opener of the Hatch|the Walker Out of the Crater",
      mystic: "the Prophet of the Next Harvest|the Voice of the First Fire;the Reader of Bones and Dust|the Counter of the Dead;the Seer of Hidden Tins|the Dowser of Bathtubs;the Listener to the Dead Channel|the Dreamer of Cities",
    },
    titles: {
      rank: "Marshal of the Wall|General of the Free Roads;Captain of the Last Hundred|Sergeant of the Burial Party;Admiral of the Bathtub Fleet|Colonel of the Trolley Cavalry;Commander of a Sleeping Army|Captain by Old Orders",
      office: "President of What Remains|Keeper of the Saved Seed;Warden of the Plague Gate|Counter of Rations;Minister for Socks|Tin-Opener to the State;Speaker to the Machines|Keeper of the Red Button",
      style: "Light of the New Dawn|Friend of the Free Holds;Terror of the Dry Roads|Last of a Lost City;Undefeated at Arm-Wrestling Mutants|Owner of Two Whole Boots;Born Below the Hatch|Older Than the Fall",
    },
    family: {
      patronymic: "Wallborn|Firesdaughter;Ashchild|Boneson;Goatson|Spoonborn;Glowborn|Hushdaughter",
      occupational: "Wallwright|Damkeeper;Bonepicker|Ashman;Beanman|Goatman;Geigerman|Glowkeeper",
      place: "Wallhaven|Sunhold;Ashholt|Bonebridge;Tinbury|Goatwell;Craterside|Hushfield",
    },
  },
  realms: {
    territorial: "The Rebuilt Republic|The Union of the Unfallen;The Ash Republic|The Kingdom of the Last Well;The Republic of Whoever Is Left|The United Goat Holds;The Republic of the Crater|The Government in the Bunker",
    religious: "The Holy Republic of the First Fire|The See of Clean Water;The Theocracy of the Ash|The Penitent Wastes;The Church-State of Shared Soup|The See of the Sacred Tin;The Theocracy of the Glow|The See of the Dead Channel",
    military: "The Protectorate of the Wall-Builders|The Warlord's Peace;The Starving Garrisons|The Raider Marches;The Protectorate of Saucepan Helmets|The Trolley Marches;The Garrison Still Awaiting Orders|The Marches of the Masked",
    merchant: "The Republic of the Caravan Kings|The Free Port of Raft and Sail;The Bullet Republic|The Free Port of Last Resort;The Republic of Fair Swaps|The Free Port of Soap and Soup;The Republic of Relics|The League of Sealed Boxes",
    corporate: "The Great Dam Company Lands|The First Harvest Concession;The Thirst Concession|The Debt-Bound Holds;The Bean Company Dominion|The Moonshine Concession;The Company That Outlived the World|The Automatic Concession",
  },
  rest: {
    eventNames: {
      war: "The War for the Great Dam|The War of the Road Kings;The War of the Dry Wells|The War of the Last Tins;The War of the Stolen Goat|The War of the Last Biscuit;The War the Machines Finished|The War Against the Quiet",
      battle: "The Holding of the Wall|The Charge of the Hundred Wrecks;The Winter Massacre|The Fall of the Final City;The Battle of the Bean Store|The Great Trolley Charge;The Battle in the Green Fog|The Siege of the Sealed Bunker",
      era: "The Great Rebuilding|The Years of the First Harvest;The Long Winter Without a Name|The Years of Ash;The Good Tin Years|The Summer of Working Radios;The Silence After|The Years Nobody Wrote Down",
    },
    moneyNames: {
      coin: "Dam Queen's Token|Sunrise Washer;Tooth Penny|Spent Cartridge;Button and a Half|Lucky Ring-Pull;Glowing Dime|Coin of a Dead Country",
      paper: "First Harvest Note|New Law Bond;Last Ration Card|Blood-Stained Banknote;Coupon for a Closed Shop|Hand-Drawn Tenner;Ticket to a City That Fell|Banknote With Two Faces",
      currency: "The Clean Water Litre|The Sunrise Token;The Bullet|The Day's Ration;The Goat Share|The Tin of Peaches;The Working Battery|The Old World Dollar",
    },
    deityNames: {
      deity: "the Bringer of the First Fire|the Lady of Clean Water;the Lord of the Long Winter|the Mother of Ash;the Patron of Dry Socks|the God of the Unopened Tin;the Voice on the Dead Channel|the Sleeper Under the Hatch",
      pantheon: "the Unfallen Host|the Builders in the Sky;the Hungry Winters|the Gods Who Left;the Small Gods of Useful Things|the Tin and Ladle Powers;the Gods Behind the Glass Screens|the Glowing Host",
    },
    calendarNames: {
      month: "The Month of the First Green|Bonfire Month;The Month of Counting Tins|The Ash-Fall Month;The Month of Decent Weather|Goat Month;The Month of Green Lights|The Month Without Birds",
      day: "Relighting Day|New Law Day;Empty Bowl Day|The Day of the Fall;Bath Day|Swap Your Socks Day;Hatch Day|The Day the Sirens Test Themselves",
      festival: "The Lighting of the Hundred Beacons|The First Harvest Feast;The Reading of the Lost Names|The Night of No Fires;The Great Tin-Opening|The Bathtub Regatta;The Night of Glowing Masks|The Feast of the Old Broadcasts",
    },
    skyNames: {
      constellation: "the Wall of Heaven|the Convoy;the Empty Bowl|the Falling City;the Shopping Trolley|the Good Dog;the Dead Satellite|the Open Hatch",
      light: "the First Fire's Star|the Beacon That Held;the Ash Star|the Raider's Lantern;the Tin-Lid Star|the Goatherd's Torch;the Old World's Eye|the Station Still Circling",
    },
    armsNames: {
      sword: "The Sword of the Great Wall-Builder|The Warlord's Helicopter-Blade Sword;The Sharpened Road Sign|Winter's Last Meal;The Lawnmower Sabre|The Mostly Straight Sword;The Sword From the Museum|The Blade That Glows Near Water",
      axe: "The Axe That Cut the First Timber|The Road King's Axe;The Door-to-Door Axe|The Raider-Splitter;The Axe With a Broom Handle|The Firewood Diplomat;The Axe From the Sealed Case|The Stop-Sign Axe",
      bow: "The Dam Queen's Bow|The Bow That Fed the Wall;The Car-Spring Crossbow|The Silent Winter Bow;The Ski and Washing-Line Bow|The Umbrella Crossbow;The Bow of Old World Carbon|The Bow That Clicks",
      gun: "The Last President's Rifle|The Voice of the Wall;Nine Rounds Left|The Pipe Shotgun of the Starved;The Gun That Fires Cutlery|The Optimist's Popgun;The Rifle That Still Asks for a Code|The Glow Gun",
      knife: "The Knife of the First Hunt|The Warlord's Chrome Dagger;The Bone-Handled Marrow Knife|The Sharpened Spoon;The Tin-Opener of Destiny|The Butter Knife of Last Resort;The Glass Knife From the Crater|The Surgeon's Humming Blade",
      armour: "The Tyre-Plate Armour of the Road King|The Wall Captain's Steel;The Vest of Licence Plates|The Coat With Nine Holes;The Saucepan Helm|The Sofa-Cushion Armour;The Suit With Its Own Air|The Mask of the Sleeping Soldier",
    },
    treasureNames: {
      crown: "The Hubcap Crown of the Road King|The Dam Queen's Copper Circlet;The Crown of Spent Bullets|The Barbed-Wire Coronet;The Paper Hat of Office|The Crown of Bent Forks;The Crown From the Dead Museum|The Crown of Living Moss",
      ring: "The Ring of the First Council|The Wall-Builder's Iron Band;The Ring From the Ash|The Hex-Nut of the Hanged;The Curtain Ring of State|The Ring-Pull of True Love;The Ring That Warms Before Rain|The Astronaut's Ring",
      jewel: "The Lamp-Glass Diamond|The Sunrise Marble;The Doll's Blue Eye|The Tooth of the Last Raider King;The Bicycle-Reflector Ruby|The Best Bottle Top;The Glass Tear of the Crater|The Bulb That Still Burns",
    },
    bookNames: {
      chronicle: "The Annals of the Wall|The Chronicle of the First Harvest;The List of Those Who Walked|The Last Entry;Fifty Winters and How I Annoyed Them|A Short History of Beans;The Log of an Empty Station|The History as the Children Tell It",
      lore: "The Seed-Keeper's Almanac|How to Build a Wall;Which Water Will Kill You|The Fever Nurse's Notes;A Hundred Things to Do With a Tyre|Cooking With Rust;The Manual With No Machine|What the Old Words Meant",
      grimoire: "The Codex of Lost Machines|The Book the Bunker Kept;The Burnt Half of a Book|The Launch Manual;The Holy Instruction Leaflet|The Sacred Takeaway Menu;The Book of Switches|The Code That Opens the Hatch",
      paper: "the Wall Gazette|the First Harvest News;the Casualty Board|the Raider Watch;the Swap Sheet|the Daily Tin;the Dead Channel Transcript|the Paper Dated Tomorrow",
    },
  },
};
