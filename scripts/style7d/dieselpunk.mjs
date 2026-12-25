// Batch 7d: dieselpunk, the years of the great wars and the great dam: diesel and chrome, skyscrapers and searchlights, propaganda, gin and code books, with machines larger than any
// that were built. Read by install.mjs; the form is contemporary-fantasy.mjs's. No real party, regiment, ship or firm of those years stands here.
export default {
  style: "dieselpunk", prefix: "dp", setting: "DP",
  pools: {
    Adj: "Diesel-Driven|Welded|Chrome-Plated|Oil-Stained|Armoured|Streamlined|Bolted|Mass-Produced;Colossal|Triumphant|Sky-Scraping|Floodlit|Record-Breaking|Steel-Crowned;Bombed-Out|Rationed|Blacked-Out|Barbed-Wire|Shell-Scarred|Bullet-Riddled;Jitterbugging|Backfiring|Wisecracking|Bootleg|Two-Tone|Fast-Talking;Radio-Haunted|Cathode-Lit|Atomic|Sleepless|Coded|Unlisted",
    Owner: "Mechanic|Ace Pilot|Riveter|Dispatch Rider|Foreman|Tank Driver|Radio Operator|Night Watchman;Marshal|Steel Magnate|Air Marshal|Screen Goddess|Grand Architect|Champion Racer;War Profiteer|Deserter|One-Armed Gunner|Secret Policeman|Black Marketeer|Gas-Masked Sentry;Cigarette Girl|Bootlegger|Crooner|Barnstormer|Wisecracking Reporter|Taxi Dancer;Double Agent|Masked Announcer|Rocket Scientist|Numbers Girl|Codebreaker|Steel Sleepwalker",
    Folk: "Mechanics|Ace Pilots|Welders|Dispatch Riders|Foremen|Tank Drivers|Radio Operators|Night Watchmen;Marshals|Steel Magnates|Skyscraper Kings|Screen Goddesses|Record-Breakers|Dam-Builders;War Profiteers|Deserters|Bombed-Out|Secret Policemen|Black Marketeers|Gas-Masked Sentries;Cigarette Girls|Bootleggers|Crooners|Barnstormers|Taxi Dancers|Wisecracking Reporters;Double Agents|Masked Announcers|Rocket Scientists|Numbers Girls|Codebreakers|Steel Sleepwalkers",
    Mark: "Diesel|Girder|Crankshaft|Propeller|Turbine|Gantry|Armour|Gasket;Skyscraper|Victory|Eagle|Searchlight|Steel Crown|Dynamo;Blackout|Shrapnel|Barbed Wire|Air-Raid|Bunker|Ration;Jukebox|Fedora|Bootleg|Swing|Lipstick|Milkshake;Static|Cathode|Atom|Cipher|Siren|Rocket",
    Word: "Diesel|Steel|Girder|Crank|Turbine|Weld|Axle|Rotor;Chrome|Eagle|Tower|Marshal|Dynamo;Bomb|Wire|Ration|Trench|Shell;Swing|Jazz|Fender|Gin|Polish;Atom|Cipher|Radio|Static|Rocket",
  },
  land: "The {town} Combine N",
  nouns: {
    road: "Highway", motor: "Motor Road", rail: "Express", trade: "Haulage Road", trade2: "Run", pilgrim: "March", street: "Avenue", row: "Row", square: "Square", yard: "Motor Yard", quarter: "District", ward: "Block",
    inn: "Hotel", tavern: "Club", eating: "Diner", eating2: "Canteen", fort: "Fort", battery: "Gun Tower", house: "Tower", house2: "Apartments", hall: "Ministry", civic: "Terminal",
    colossus: "Colossus", stone: "Monument", column: "Pylon", tomb: "Mausoleum", vault: "Vault", works: "Steelworks", years: "Years", coin: "Dime", bond: "War Bond", standard: "Steel Standard",
    court: "Directorate", fair: "Exposition", shrine: "Shrine", temple: "Temple",
  },
  types: {
    esoteric: "Lodge|Circle|Radio Circle", arcane: "Institute|Rocket Club|Laboratory", holy: "Mission|Brigade|Chapel", unit: "Armoured Division|Parachutists|Rifles", chivalric: "Air Knights|Order|Squadron", mercenary: "Flying Company|Irregulars|Guns",
    thieves: "Safe-Crackers|Second-Storey Men|Getaway Drivers", assassins: "Trigger Men|Quiet Men|Snipers", gang: "Mob|Boys|Outfit", craft: "Welders' Union|Workshop|Fitters", merchant: "Motor Traders|Department Store|Import Company", chartered: "Combine|Steel Trust|Air Freight Company",
    company: "Flying Circus|Adventurers|Detective Agency", expedition: "Expedition|Rocket Expedition|Survey Flight", hunters: "Submarine Hunters|Trackers|Hunters", council: "War Council|Planning Board|Directorate", faction: "Front|Movement|Party", secret: "Bureau|Whisper|Cell",
  },
  land_names: {
    mountainNames: {
      peak: "The Peak of the Great Transmitter|Mount Dynamo;The Peak of the Shot-Down Ace|Bunker Mountain;The Barnstormer's Near Miss|Mount Spare Tyre;The Peak That Broadcasts at Night|The Summit of Humming Cables",
      range: "The Steel Crown Mountains|The Range of the Hundred Dams;The Artillery Mountains|The Range of Buried Bombers;The Hairpin-Bend Mountains|The Crooner's Echo Range;The Range Behind the Jamming Mast|The Mountains of Numbered Doors",
      ridge: "The Ridge of the Giant Searchlights|Condor Squadron Ridge;Dead Gunners' Ridge|The Barbed-Wire Crest;Overheated Radiator Ridge|The Ridge of Lost Hubcaps;Cathode Ridge|The Ridge of False Runways",
    },
    forestNames: {
      forest: "The Forest of the National Works|The Forest of Steel Masts;The Forest of Burnt Tanks|The Shell-Splinter Woods;The Forest of the Moonshine Stills|The Parachute-in-a-Tree Woods;The Forest of Listening Posts|The Wood Where the Radio Whispers",
      grove: "The Marshal's Victory Oaks|The Grove of the Unveiled Plaque;The Grove of Rusted Helmets|The Deserters' Grove;The Bootlegger's Picnic Grove|The Jitterbug Pines;The Grove of Painted Decoys|The Grove of Humming Valves",
      clearing: "The Clearing of the First Rocket|The Airship Mooring Glade;The Clearing of the Night Drop|The Firing-Squad Clearing;The Clearing of the Broken-Down Motorcade|The Barnstormers' Lunch;The Clearing of the Buried Transmitter|The Glade of Scorched Circles",
    },
    desertNames: {
      desert: "The Desert of the Armoured Columns|The Land Speed Desert;The Desert of the Burning Wells|The Minefield Sands;The Desert of the Boiling Radiators|The Desert of One Cold Beer;The Desert of the Glass Crater|The Sands of the Secret Test",
      dune: "The Dunes of the Victorious Tanks|The Record-Breaker's Dunes;The Dunes of the Lost Patrol|The Dunes of Empty Jerrycans;The Stuck Motorcycle Dunes|The Dunes of the Sunburnt Sergeant;The Dunes of the Numbers Station|The Glowing Dunes",
      rock: "The Rock of the Carved Marshals|The Aviator's Pillar;The Sniper's Rock|The Rock of the Last Convoy;The Pin-Up Rock|The Rock Shaped Like a Fedora;The Rock With an Aerial|The Rock of Hidden Lifts",
    },
    moorNames: {
      moor: "The Moor of the Great Aerodrome|The Moor of the Steel Parade;The Moor of the Crashed Bombers|The Prison Camp Moor;The Moor of the Stalled Motorcade|The Test Drivers' Moor;The Moor of Dummy Tanks|The Moor of Coded Lights",
      hill: "The Hill of the Giant Eagle|Broadcasting Hill;The Hill of the Hundred Trenches|Curfew Hill;The Hill of Failed Handbrakes|Gin-Still Hill;The Hill With a Hangar Inside|The Hill of the Long Antenna",
      stone: "The Stone of the Great Offensive|The Airmen's Stone;The Stone of the Shot Deserters|The Bomb-Split Stone;The Stone the Tank Swerved For|The Getaway Driver's Stone;The Stone That Picks Up Radio|The Stone With a Serial Number",
    },
    wetlandNames: {
      marsh: "The Marsh of the Amphibious Fleet|The Great Drainage Scheme;The Marsh of the Drowned Division|The Oil-Slick Marsh;The Rum-Runners' Marsh|The Marsh of the Mosquito Squadron;The Marsh of the Floating Beacons|The Marsh of Silent Propellers",
      bog: "The Bog of the Sunken Crown Tank|The Peat-Power Bog;The Bog That Ate the Convoy|The Unexploded Bog;The Bog of the General's Boots|Sunday-Driver Bog;The Bog of Bubbling Static|The Bog of the Lost Prototype",
      isle: "The Isle of the Flying-Boat Kings|The Isle of the Steel Beacon;The Isle of Interned Sailors|The Torpedo Testing Islet;The Bathtub Gin Islet|The Isle of the Stranded Showgirls;The Isle of the Masked Broadcaster|The Isle Kept Off the Charts",
    },
    grasslandNames: {
      plain: "The Plain of the Ten Thousand Tractors|The Plain of the Sky Fortresses;The Plain of Zigzag Trenches|The Dust Storm Plain;The Plain of the Flying Circus|The Plain of Loop-the-Loops;The Plain of Rocket Scars|The Plain of Painted Shadows",
      down: "The Downs of the Fighter Aces|The Great Radar Downs;The Downs of the Empty Parachutes|The Tank-Trap Downs;The Downs of the Emergency Landing|The Tandem Riders' Downs;The Downs of Listening Ears|The Downs of the Chalk Arrow",
      meadow: "The Meadow of the Victory Picnic|The Aviatrix's Landing;The Meadow of White Crosses|The Meadow of Spent Shells;The Big Band Meadow|The Meadow of the Runaway Sidecar;The Meadow of Wooden Aeroplanes|The Meadow of the Buried Radio",
    },
    lands: {
      country: "The Land of the Giant Dynamos|The Country of the Steel Eagle;The Country Under Curfew|The Occupied Lands;The Country of Fast Cars and Slow Trains|The Land of Bathtub Gin;The Country Behind the Static|The Land With Two Governments",
      shire: "The Great Dam District|The Tank Works District;The Evacuated District|The District of Informers;The Speakeasy District|The District of Record Pumpkins;The Forbidden Rocket District|The District That Is Only a Number",
      parish: "The Model Township of the Combine|The Village of the Champion Riveters;The Shelled Village|The Township of Ration Queues;The Village of the Backfiring Bus|Little Gasket;The Decoy Village|The Township That Votes as One",
    },
    farmland: {
      field: "The Field of the Giant Harvesters|The Field of the Allotment Army;The Bomb-Crater Field|The Field of Wire and Poppies;The Crop-Duster's Mistake|The Turnip Quota Field;The Field of Hidden Aerials|The Field Where the Rocket Fell",
      enclosure: "The National Bull Paddock|The Cavalry's Last Paddock;The Requisitioned Pens|The Pen Behind the Wire;The Paddock of the Motorised Goat|The Racing Pig Pens;The Paddock of Plywood Cows|The Fold Beneath the Searchlight",
      farm: "The Thousand-Tractor Farm|The Medal-Winning Dairy;The Dust-Buried Farm|The Farm of Requisitioned Horses;Moonshine Farm|Spare Axle Farm;The Farm With a Runway|The Farm That Was a Front",
    },
    hillsValleys: {
      hill: "Dynamo Heights|The Hill of the National Observatory;Machine-Gun Hill|The Hill of the Blind Searchlight;The Hill of the Stalled Tram|Lookout-Below Hill;The Hill With a Combination Lock|The Hill of the Humming Lift",
      ridge: "The Ridge of the Big Guns|The Radio Tower Ridge;The Ridge Held Three Days|Tracer Edge;The Ridge of Dropped Toolboxes|The Speedway Ridge;The Ridge of Mirrors and Morse|The Ridge That Fires Back",
      valley: "The Valley of the Great Dam|The Vale of Blast Furnaces;The Valley of the Flooded Towns|The Valley of the Night Bombing;The Valley of Honking Lorries|The Vale of the Big Band;The Valley of the Heavy Water Works|The Valley of Whispering Pylons",
    },
    riversInland: {
      stream: "The River of the Ten Dams|The River of Steel Barges;The River of Burning Oil|The Blown-Bridge Water;The Rum-Runner's River|The River of the Speedboat Kings;The River That Glows Downstream|The River of Bottled Codes",
      lake: "The Reservoir of the People's Dynamo|Flying-Boat Lake;The Lake of the Ditched Bomber|The Drowned Valley Lake;The Lake of the Water-Skiing Starlets|The Bathing Beauties' Lake;The Lake of the Midget Submarine|The Lake Warmed From Beneath",
      falls: "The Falls of the Hundred Turbines|The Spillway of the Marshals;The Falls of the Failed Dam|The Saboteurs' Leap;The Falls of the Barrel-Riding Crooner|The Honeymooners' Drenching;The Falls Behind Which They Listen|The Falls That Power Nothing",
    },
    seasLakes: {
      sea: "The Sea of the Battle Fleets|The Sea of Giant Liners;The Sea of Periscopes|The Mine-Sown Sea;The Rum-Row Sea|The Sea of the Seasick Admiral;The Sea of Phantom Echoes|The Sea of the Sunken Broadcast",
      bay: "The Bay of the Steel Armada|The Bay of the Record Crossing;The Bay of Burning Tankers|Torpedo Bay;The Bay of the Bathing Belles|The Bay of the Belly-Flop;The Bay of Bobbing Cylinders|The Bay of the Two-Man Submarine",
      inlet: "The Submarine Pens|The Inlet of the Launching Bands;The Inlet of the Scuttled Fleet|The Saboteurs' Inlet;The Inlet of the Leaky Speedboat|The Rum Cache Inlet;The Inlet of the Frogmen|The Inlet of Green Lamps",
    },
    coastsIslands: {
      cove: "The Cove of the Landing Craft|The Aviator Queen's Cove;The Cove of Rusted Mines|Concrete Teeth Cove;The Cove of the Tipsy Smugglers|The Beach-Pyjama Cove;The Cove of the Rubber Boat|The Cove With a Steel Door",
      headland: "The Head of the Coastal Guns|Cape Record-Breaker;The Head of the Blinded Lighthouse|Last Transmission Point;Cape Bad Landing|Postcard Point;The Head of the Sound Mirrors|The Cape of Coded Lamps",
      island: "The Island of the Steel Harbour|The Island of the Giant Transmitter;The Island of the Forgotten Garrison|The Prison Works Island;The Island of the Marooned Dance Band|Coconut Radio Island;The Island of the Rocket Men|The Island Repainted Every Night",
    },
    seaCharts: {
      reef: "The Reef of the Sunk Dreadnoughts|The Flagship's Reef;The Reef of the Unswept Mines|The Turned Too Late Rocks;The Reef of the Rum Barrels|The Playboy's Yacht;The Reef That Pings|The Reef of Cut Cables",
      bank: "The Fleet Review Bank|The Bank of the Gold Convoy;The Torpedo Alley Shoals|The Bank of Empty Lifeboats;The Stuck Speedboat Sands|The Champagne Bucket Shoals;The Bank of False Echoes|The Magnetic Mine Sands",
      channel: "The Channel of the Grand Fleet|The Blue Ribbon Passage;The Channel of the Night Convoys|Periscope Narrows;The Bootleggers' Dogleg|The Full Throttle Passage;The Channel of the Loop Cables|The Unlit Passage",
    },
    routeNames: {
      road: "The Great Concrete Highway|The Speedway of the Marshals;The Refugees' Road|The Road of Burnt Lorries;The Joyriders' Mile|The Hot-Rod Highway;The Road Not on the Army Map|The Highway of the Midnight Motorcade",
      trade: "The Steel Convoy Road|The Transcontinental Haul;The Black Market Run|The Curfew-Breakers' Run;The Moonshine Run|The Silk Stocking Run;The Heavy Water Run|The Convoy of Unmarked Crates",
      pilgrim: "The March to the Eternal Dynamo|The Way of the Unknown Airman;The Walk to the Shelled Chapel|The Widows' Winter March;The Motorcycle Pilgrimage|The Pilgrims' Charabanc Route;The Pilgrimage to the Silent Transmitter|The March of the Blindfolded",
      motor: "The Six-Lane Triumph|The Motor Road of the Titans;The Checkpoint Road|The Tank-Scarred Bypass;The Milkshake Mile|The Convertible Coast Road;The Blacked-Out Bypass to Nowhere|The Motor Road Under the Mountain",
      rail: "The Chrome Meteor Line|The Steel Magnates' Express;The Hospital Train Line|The Armoured Midnight Line;The Dance-Band Express|The Honeymoon Streamliner;The Express Without a Timetable|The Sealed Carriage Line",
    },
  },
  sacred: "the Cathedral of the Steel Eagle|the Temple of the Eternal Dynamo|the Chapel of the Fighter Aces|the Basilica of Concrete and Light;the Chapel With No Roof|the Shrine of the Unknown Gunner|the Bunker Chapel|the Altar of Melted Bells;the Chapel of the Lucky Rabbit's Foot|the Drive-In Chapel|the Shrine of the Saved Parachute|the Chapel of the Second Engine;the Temple of the Silent Broadcast|the Shrine of the Split Atom|the Altar Beneath the Antenna|the Chapel of Numbered Prayers",
  urban: {
    streets: {
      streets: "The Avenue of the Skyscraper Kings|Victory Dynamo Avenue;Sandbag Street|The Street of Sealed Doors;Jitterbug Alley|Two-Bit Street;The Street of Unmarked Vans|Cipher Clerk Row",
      squares: "The Square of the Steel Eagle|The Grand Parade of the Dynamos;Air-Raid Square|The Square of the Bread Riot;The Square of the Marathon Dancers|Hot Trumpet Square;The Square of the Loudspeakers|The Square Watched From Above",
      districts: "The Skyscraper Heights|The Marble and Chrome District;The Blackout District|The Smelter Slums;The Jazz Quarter|The Bootleg Blocks;The District of Hidden Offices|The Radio Shadow",
    },
    inns: {
      inn: "the Grand Skyline Hotel|the Aviators' Palace;the Curfew Hotel|the Bullet-Holed Pillow;the Honeymoon Motor Court|the Rattling Radiator;the Hotel of False Passports|the Tapped Telephone",
      tavern: "the Steel Eagle Ballroom|the Sky-High Club;the Last Drink Before the Front|the Black Market Bar;the Knock Twice for Gin|the Gin and Gasket;the Smoke Signal Club|the Man in the Corner Booth",
      eating: "the Chrome Star Diner|the Marshal's Table;the Ration Book Canteen|the Horsemeat Grill;the All-Night Pancake Garage|the Greasy Wrench;the Coin-Slot Canteen of Quiet Strangers|the Rocket Lounge Buffet",
    },
    buildings: {
      defence: "The Steel Eagle Citadel|The Fortress of Giant Guns;The Bunker of the Last Order|The Flak Tower of Orphans;Fort Hangover|The Pillbox With Curtains;The Fortress Under the Lake|The Sound-Mirror Battery",
      residence: "The Penthouse of the Steel Magnate|The Streamline Mansion;The House of the Vanished Tenants|The Requisitioned Villa;The Showgirls' Boarding House|The Bachelor Pilot's Bungalow;The House With a Rocket in the Barn|The Apartment of Many Names",
      civic: "The Ministry of Colossal Works|The Terminal of the Flying Ships;The Ministry of Missing Persons|The Censor's Office;The Bureau of Public Cheer|The Palace of Roller Skates;The Hall of Punched Files|The Institute of Invisible Rays",
    },
    monuments: {
      statue: "The Colossus of the Dynamo|The Winged Mechanic;The Headless Marshal|The Statue of the Gassed Soldier;The Marshal on a Bicycle|The Statue of the Unknown Bootlegger;The Statue With a Radio Inside|The Statue Renamed Each Year",
      stone: "The Pylon of the Hundred Victories|The Monument to Speed;The Stone of the Burnt City|The Column of Names;The Monument to the Broken Record|The Hubcap Obelisk;The Pylon That Points at Nothing|The Monument to a Classified Event",
      tomb: "The Mausoleum of the Great Architect|The Tomb of the Unknown Airman;The Mass Tomb of the Tunnel Diggers|The Vault of the Firing Squad;The Tomb With a Racing Stripe|The Cocktail King's Mausoleum;The Lead-Lined Tomb|The Tomb of the Man Seen Yesterday",
    },
  },
  groups: {
    mysticOrders: {
      esoteric: "The Lodge of the Steel Eagle|The Order of the Eternal Dynamo;The Circle of the Final Blackout|The Lodge Beneath the Bunker;The Society of Lucky Aviators|The Order of the Secret Knock;The Listeners on the Short Wave|The Circle of the Split Atom",
      arcane: "The Institute of Colossal Rays|The Academy of Rocketry;The Laboratory of Forbidden Gas|The Discredited Atomists;The Basement Rocket Society|The College of Loud Bangs;The Institute of Remote Voices|The Bureau of Dream Research",
      holy: "The Order of the Winged Spanner|The Mission of the Great Light;The Trench Chaplains|The Sisters of the Field Hospital;The Doughnut Mission|The Swing Choir of the Redeemed;The Brothers of the Silent Set|The Mission to the Tunnels",
    },
    martialOrders: {
      unit: "The First Steel Division|The Sky Fortress Wing;The Gas-Mask Battalion|The Last-Ditch Regiment;The Motorcycle Band and Rifles|The Flying Kitchen Corps;The Phantom Division|The Parachutists in Mirrored Goggles",
      chivalric: "The Knights of the Upper Clouds|The Order of the Steel Wing;The Order of the Empty Cockpit|The Knights of the Final Trench;The Order of the Lucky Scarf|The Knights of the Open Road;The Order of the Sealed Envelope|The Knights of the Blind Flight",
      mercenary: "The Golden Propeller Company|The Marshal's Own Freebooters;The Scorched Company|The Deserters' Division;The Cash-and-Carry Commandos|The Hangover Squadron;The Company Without Insignia|The Unlisted Battalion",
    },
    underworldGroups: {
      thieves: "The Penthouse Prowlers|The Diamond Express Crew;The Blackout Burglars|The Ration Book Robbers;The Butterfingers Mob|The Getaway Bus Gang;The Blueprint Thieves|The Wiretappers",
      assassins: "The Opera House Marksmen|The Velvet Trigger;The Piano-Wire Men|Funeral Flowers Incorporated;The Violin Case Quartet|The Exploding Hatbox Club;The Cyanide Tooth Society|The Men in Identical Coats",
      gang: "The Skyscraper Syndicate|The Kings of the Docks;The Cement Shoes Outfit|The Slaughterhouse Boys;The Two-Tone Shoes Gang|The Hot Dice Boys;The Static Boys|The Masked Usherettes",
    },
    tradeGuilds: {
      craft: "The Skyscraper Riveters' Union|The Master Engine Builders;The Union of Coffin Welders|The Munitions Girls;The Trombone Fitters|The Nylon Menders' Guild;The Valve Blowers' Guild|The Makers of Artificial Moonlight",
      merchant: "The Universal Chrome Company|The Steel Magnates' Exchange;The Army Surplus Kings|The Scrap Iron Brokers;The Bathtub Gin Distributors|The Honest Used-Car Company;The Dealers in Blank Passports|The Unmarked Crate Company",
      chartered: "The Transoceanic Air Combine|The Great Dam Corporation;The Poison Gas Trust|The Forced Labour Combine;The Chewing-Gum Trust|The Universal Doughnut Company;The Heavy Water Combine|The Company Behind the Company",
    },
    adventureCompanies: {
      company: "The Aces of the Upper Air|The Steel Condor Adventurers;The Last Patrol|The Detectives of the Drowned City;The Barnstorming Cousins|The Two-Fisted Archaeologists;The Rocket Club Irregulars|The Investigators of the Dead Channel",
      expedition: "The Great Polar Tank Expedition|The Stratosphere Expedition;The Expedition That Radioed Once|The Search for the Lost Bomber;The Newsreel Safari|The Sponsored Jungle Flight;The Expedition Through the Ice Door|The Journey to the Secret Continent",
      hunters: "The Sea Wolf Hunters|The Big Game Bombardiers;The War Criminal Hunters|The Deserter Patrol;The Moonshine Hounds|The Runaway Heiress Trackers;The Spy-Catchers|The Hunters of Strange Lights",
    },
    powerFactions: {
      council: "The Council of Steel Magnates|The Supreme War Directorate;The Emergency Powers Committee|The Board of Last Rations;The Committee for Public Dancing|The Board of Dubious Statistics;The Council of Doubles|The Directorate of Weather",
      faction: "The Party of the Steel Dawn|The League of Victory;The Bread and Boots Movement|The Barricade Front;The Shorter Speeches Party|The Swing Kids' Front;The League of the Coming Machine|The Party of the Voice",
      secret: "The Bureau of the Closed File|The Architects of Tomorrow;The Midnight Knock|The Department of Accidents;The Typists Who Know Everything|The Barbershop Spy Ring;The Number Eleven Bureau|The Men Behind the Clock",
    },
  },
  bynames: {
    epithets: {
      character: "the Steel-Nerved|the Record-Breaking;the Shell-Shocked|the Blacklisted;the Fast-Talking|the Gin-Soaked;the Unphotographed|the Triple-Crossed",
      deeds: "the First Into the Stratosphere|the Dam-Breaker;the Last of the Ninth Division|the Last Out of the Bunker;the Lander in Haystacks|the Loser of Three Tanks;the Stealer of the Rocket Plans|the Voice on the Wireless",
      mystic: "the Prophet of the Dynamo|the Eye of the Searchlight;the Dreamer of Sirens|the Trench Seer;the Tipster of the Racetrack|the Palm-Reader of Pilots;the Radio Clairvoyant|the Hearer of Coded Dreams",
    },
    titles: {
      rank: "Marshal of the Steel Host|Wing Commander of the Sky Fortresses;Colonel of the Lost Battalion|Captain of the Penal Company;Sergeant of the Doughnut Corps|Commodore of the Rum Fleet;Major of Unspecified Duties|General of the Paper Army",
      office: "Minister of Colossal Works|Director-General of the Dams;Commissioner of Curfews|Chief Censor;Controller of Lipstick|Secretary for Morale;Head of a Bureau With No Name|Reader of Other People's Letters",
      style: "Hero of the Combine|Holder of the World Speed Record;Most Wanted in Nine Cities|Sole Survivor of the Ridge;Best Dancer in the Division|Sweetheart of the Tank Corps;Known Only by a Number|Officially Dead Since the Spring",
    },
    family: {
      patronymic: "Steelson|Eaglesdaughter;Trenchborn|Shellson;Jazzson|Swingborn;Radioson|Rocketborn",
      occupational: "Dynamoman|Towerwright;Wirecutter|Bombwright;Ginrunner|Fenderman;Cipherman|Atomwright",
      place: "Dynamoville|Eaglefield;Trenchley|Wireham;Ginbridge|Swingfield;Radiomere|Rocketfield",
    },
  },
  realms: {
    territorial: "The United Combines|The Steel Commonwealth;The Occupied Republic|The Rump State;The Free State of Swing|The Republic of Tall Stories;The State That Broadcasts Itself|The Republic of Mirrors",
    religious: "The Holy Republic of the Steel Eagle|The See of the Great Light;The Martyrs' Protectorate|The Underground Church-State;The Theocracy of the Golden Trumpet|The Mission State of Soup and Song;The Theocracy of the Voice|The See of the Eternal Dynamo",
    military: "The Supreme Marshalate|The Armoured Union;The Trench Republic|The State of Permanent Emergency;The Junta of Handsome Colonels|The Protectorate of Polished Boots;The Garrison State of Sector Nine|The Shadow Command",
    merchant: "The Free Port of Chrome|The League of Steel Ports;The Smuggler Republic|The Black Market Free Zone;The Gin Republic|The Free Port of Jazz;The Republic of Numbered Accounts|The Neutral Exchange",
    corporate: "The Great Dam Concession|The Steel Trust Territories;The Company State of the Burning Wells|The Munitions Concession;The Chewing-Gum Concession|The Motor Company Dominion;The Rocket Company Zone|The Territory of the Silent Partners",
  },
  rest: {
    eventNames: {
      war: "The War of the Steel Eagles|The War of the Great Machines;The War That Ended the Cities|The Gas War;The Bootleggers' War|The War of the Cancelled Dance;The War of Doubles|The War on the Airwaves",
      battle: "The Battle of the Sky Fortresses|The Breakthrough at the Great Dam;The Night of Burning Refineries|The Siege of the Nine Winters;The Battle of the Brewery|The Charge of the Milk Lorries;The Battle That Was Never Reported|The Raid on the Empty Laboratory",
      era: "The Age of Giant Works|The Golden Age of Speed;The Years of Sirens|The Hungry Decade;The Years of Gin and Dancing|The Marathon Dance Craze;The Age of the Voice|The Year Before the Flash",
    },
    moneyNames: {
      coin: "Steel Eagle Dollar|Searchlight Nickel;Siege Zinc|Gas-Mask Penny;Jukebox Nickel|Lucky Racetrack Dime;Hollow Spy Coin|Unstamped Slug",
      paper: "Great Dam Bond|Sky Fortress War Bond;Occupation Scrip|Ration Coupon;Speakeasy Chit|Nylon Voucher;Forged Marshal Note|Numbered Bearer Bond",
      currency: "The Steel Standard|The Dynamo Dollar;The Cigarette Standard|The Occupation Penny;The Silk Stocking|The Gin Token;The Coded Unit|The Unnumbered Account",
    },
    deityNames: {
      deity: "the Great Dynamo|the Winged Mechanic of Heaven;the Reaper in a Gas Mask|the Mother of Sirens;the Patron of Close Shaves|the Lady Luck of Aviators;the Voice Behind the Static|the God in the Atom",
      pantheon: "the Steel Host of Heaven|the Seven Marshals of the Sky;the Gods of the Trench|the Rationed Powers;the Gods of the Dance Floor|the Dice-Throwing Powers;the Unseen Directorate|the Gods on the Short Wave",
    },
    calendarNames: {
      month: "The Month of the Great Parade|Dynamo Month;The Month of Blackouts|The Month of Telegrams;The Month of Leave and Dancing|The Racing Season;The Month of Silence on the Air|The Censored Month",
      day: "Steel Dawn Day|Aviators' Day;Ration Friday|Last Post Sunday;Payday Dance Day|Doughnut Day;The Day of the Test|The Day Struck From the Record",
      festival: "The Exposition of Tomorrow|The Parade of the Steel Giants;The Vigil of the Bombed Cities|The Night of Dark Windows;The All-Night Swing Contest|The Barnstormers' Fair;The Festival of Masks and Microphones|The Rocket Watchers' Night",
    },
    skyNames: {
      constellation: "the Steel Eagle|the Squadron in Formation;the Falling Bomber|the Broken Propeller;the Cocktail Glass|the Trombone;the Radio Mast|the Atom's Rings",
      light: "the Marshal's Star|the Searchlight of Heaven;the Flare Over the Trench|the Bombers' Star;the Landing Light|the Neon Star;the Star That Sends in Code|the False Dawn Rocket",
    },
    armsNames: {
      sword: "The Marshal's Steel Eagle Sabre|The Sword of the Great Parade;The Trench Sabre|The Officer's Last Argument;The Fruit-Slicing Sabre|The Hatstand Sword;The Sword-Cane of a Double Agent|The Vibrating Sabre",
      axe: "The Skyscraper Fireman's Axe|The Golden Demolition Axe;The Trench Axe|The Barricade-Breaker;The Speakeasy Raider|The Barrel-Buster;The Axe in the Violin Case|The Saboteur's Hatchet",
      bow: "The Commandos' Steel Bow|The Aviatrix's Bow;The Quiet Sentry-Killer|The Partisan's Crossbow;The Sucker-Dart Special|The Newspaper Bow;The Folding Bow of a Vanished Agent|The Wireless Crossbow",
      gun: "The Marshal's Chrome Automatic|The Voice of the Combine;The Typewriter of Widows|The Trench Sweeper;The Cigar-Lighter Pistol|Sweet-Talking Sal;The Ray Rifle|The Gun With Its Number Filed Off",
      knife: "The Parachutists' Steel Dagger|The Marshal's Dress Dagger;The Trench Knife of the Ninth Division|The Back-Alley Argument;The Bottle-Opener Bayonet|The Salami Knife;The Lipstick Dagger|The Knife in the Code Book",
      armour: "The Steel Eagle Breastplate|The Diesel Armour of the Marshals;The Shell-Dented Helmet|The Bullet-Stopped Greatcoat;The Lucky Flying Jacket|The Armoured Fedora;The Lead-Lined Suit|The Mask of the Announcer",
    },
    treasureNames: {
      crown: "The Chrome Crown of the Combine|The Steel Magnate's Diadem;The Crown Melted for Shells|The Exiled King's Suitcase Crown;The Beauty Queen's Tin Crown|The Bootleg King's Hat;The Crown With a Microfilm Inside|The Radium Tiara",
      ring: "The Signet of the Grand Architect|The Air Marshal's Ring;The Ring From the Trench Mud|The Pawned Wedding Band;The Cereal-Box Ring|The Brass-Knuckle Engagement Ring;The Decoder Ring|The Ring With a Poison Pill",
      jewel: "The Star of the Steel Eagle|The Skyscraper Diamond;The Looted Sapphire|The Refugee's Hem-Sewn Ruby;The Showgirl's Paste Emerald|The Gin King's Diamond Pin;The Glowing Brooch|The Diamond That Cuts Steel",
    },
    bookNames: {
      chronicle: "The History of the Great Offensive|The Annals of the Sky Fortresses;The Casualty Lists of the Ninth Division|The Occupation Diaries;My Life in Fast Cars|Memoirs of a Bootleg Queen;The Revised History, Seventh Edition|The Diary in Invisible Ink",
      lore: "The Principles of Colossal Building|The Pilot's Companion of the Air;Gas and You|How to Survive a Raid;How to Win at Everything|The Mechanic's Guide to Romance;The Theory of Invisible Rays|The Rocket Men's Notebook",
      grimoire: "The Blueprints of the Final Machine|The Steel Codex;The File Marked Burn|The Interrogator's Handbook;The Card-Sharp's Black Book|Hoodwinking for Beginners;The Code Book Nobody Can Read|The Equations of the Flash",
      paper: "the Steel Eagle Dispatch|the Victory Post;the Blackout Bulletin|the Casualty Sheet;the Hot Trumpet|the Two-Bit Tattler;the Late Late Extra|the Unsigned Leaflet",
    },
  },
};
