// Batch 7d: contemporary fantasy, the modern world with magic behind its doors: wards on the ring road, a coven above the launderette, a vampire on the night shift. The spec is read
// by install.mjs. In a pool, words are "plain;grand;grim;light;strange"; whole names are "grand|grand;grim|grim;light|light;strange|strange". Shared by every culture, so no culture's
// own spirits stand here (no banshee, no djinn): only witches, ghosts, vampires, werewolves and wizards.
export default {
  style: "contemporary-fantasy", prefix: "cf", setting: "MF",
  pools: {
    Adj: "Haunted|Warded|Moonlit|Cursed|Hexed|Veiled|Spellbound|Midnight;Fateful|Elder|Starlit|Thrice-Blessed|Everlit|Silver-Warded;Blood-Marked|Grave-Cold|Soul-Sold|Unquiet|Bone-White|Forsaken;Slightly Cursed|Over-Enchanted|Double-Booked|Bewitched|Broom-Swept|Potion-Stained;Unmapped|Mirror-Side|Half-Seen|Sleepwalking|Nameless|Twice-Dreamed",
    Owner: "Witch|Night Porter|Seer|Ghost-Hunter|Vampire|Hedge Wizard|Werewolf|Medium;Moon Queen|Archmage|Dragon Banker|Night Mayor|Last Oracle|Storm Heiress;Grave Robber|Hanged Detective|Drowned Bride|Blood Countess|Soul Broker|Bone Collector;Apprentice Witch|Ghostly Landlady|Talking Cat|Vampire Dentist|Tipsy Fortune-Teller|Retired Demon;Dream Thief|Mirror Twin|Night-Bus Driver|Shadowless Man|Lost Caller|Faceless Commuter",
    Folk: "Witches|Night Porters|Seers|Ghost-Hunters|Werewolves|Ward-Keepers|Vampires|Hedge Wizards;Elder Covens|Moon Queens|Dragon Bankers|Archmages|First Witches|Storm Heirs;Restless Dead|Soul Brokers|Drowned Brides|Blood Debtors|Grave Robbers|Hanged Detectives;Kitchen Witches|Talking Cats|Weekend Wizards|Friendly Ghosts|Vampire Dentists|Retired Demons;Dream Thieves|Mirror Twins|Faceless Commuters|Shadowless Men|Sleepwalkers|Lost Callers",
    Mark: "Ghost|Hex|Witch|Midnight|Moon|Rune|Crystal|Raven;Starfall|Dragon|Silver Bell|Oracle|Phoenix|Elder Sign;Bloodstain|Coffin|Nightmare|Gallows|Grave|Black Candle;Cauldron|Broomstick|Black Cat|Potion|Lucky Charm|Toadstool;Mirror|Dream|Thirteenth|Shadow|Whisper|Locked Door",
    Word: "Moon|Raven|Hex|Ghost|Night|Rune|Thorn|Candle;Star|Silver|Dragon|Storm|Oracle;Grave|Blood|Bone|Gallows|Coffin;Cat|Broom|Toad|Charm|Brew;Dream|Mirror|Shadow|Whisper|Mist",
  },
  // The place patterns this style has of its own: `N` is the kind's noun.
  land: "The Other N of {town}",
  nouns: {
    road: "Road", motor: "Ring Road", rail: "Night Line", trade: "Night Run", trade2: "Backroad", pilgrim: "Vigil Walk", street: "Street", row: "Mews", square: "Square", yard: "Court", quarter: "Quarter", ward: "Ward",
    inn: "Guest House", tavern: "Bar", eating: "Café", eating2: "Kitchen", fort: "Ward-House", battery: "Watch-House", house: "House", house2: "Villas", hall: "Hall", civic: "Archive",
    colossus: "Statue", stone: "Stone", column: "Obelisk", tomb: "Tomb", vault: "Crypt", works: "Underpass", years: "Nights", coin: "Token", bond: "Pledge", standard: "Silver Standard",
    court: "Coven", fair: "Night Market", shrine: "Shrine", temple: "Temple",
  },
  types: {
    esoteric: "Circle|Lodge|Spirit Table", arcane: "Academy|Study Group|Laboratory", holy: "Order|Vigil|Chapel", unit: "Night Regiment|Rangers|Guards", chivalric: "Knights|Order|Sentinels", mercenary: "Security Company|Night Crew|Hired Wands",
    thieves: "Lock-Whisperers|Light-Fingers|Pickpockets", assassins: "Silencers|Last Visitors|Knives", gang: "Gang|Crew|Pack", craft: "Guild|Apprentices|Wandmakers", merchant: "Night Traders|Emporium|Curio Dealers", chartered: "Licensed Company|Trust|Holdings",
    company: "Investigators|Agency|Irregulars", expedition: "Expedition|Field Trip|Survey", hunters: "Hunters|Trackers|Night Hunters", council: "Council|Committee|Tribunal", faction: "League|Friends|Party", secret: "Cabal|Whisper|Hidden Hand",
  },
  land_names: {
    mountainNames: {
      peak: "The Summit of the Sleeping Dragon|Mount Evermoon;The Peak Where the Climbers Still Climb|Hollow-Eye Peak;Mount Mislaid Wand|The Peak of Cheap Potions;The Peak That Is Not on the App|The Summit With a Doorbell",
      range: "The Mountains of the Elder Pact|The Moon-Crowned Range;The Range of Missing Hikers|The Black Candle Mountains;The Range of Badly Parked Broomsticks|The Snoring Giants;The Mountains Behind the Mountains|The Range Seen Only in Mirrors",
      ridge: "The Ridge of the Nine Wards|Dragonspine Bypass;The Ridge of Cold Headlights|Werewolf Edge;The Ridge With No Signal and One Ghost|Wobbling Cauldron Ridge;The Ridge That Moves on Thursdays|The Ridge of Borrowed Shadows",
    },
    forestNames: {
      forest: "The Forest of the First Coven|The Silverleaf Preserve;The Wood of Abandoned Cars|The Forest That Kept the Campers;The Forest of Talking Squirrels|The Wood of Lost Frisbees;The Forest Behind the Ring Road|The Wood With One Door",
      grove: "The Grove of the Moon Queen|The Oracle's Oaks;The Grove of Hanging Lanterns|The Unburied Grove;The Grove of Gossiping Trees|The Witches' Picnic Grove;The Grove of Thirteen Benches|The Grove That Answers Texts",
      clearing: "The Clearing of the Midsummer Pact|The Starfall Glade;The Clearing of Burnt Candles|The Cold Campsite;The Broom-Landing Clearing|The Clearing of Failed Spells;The Clearing Where Phones Ring|The Glade of Left-Behind Shadows",
    },
    desertNames: {
      desert: "The Desert of the Buried Star|The Sands of the Star-Seer;The Desert of the Last Petrol Station|The Hitchhiker's Grave;The Desert of Melted Wands|The Great Thirsty Vampire;The Desert Behind the Billboard|The Sands of Someone Else's Dream",
      dune: "The Dunes of the Sleeping Wyrm|The Moon-Silver Dunes;The Dunes of the Empty Tents|The Whispering Bone Dunes;The Dunes of the Sunburnt Ghost|The Sandcastle Wizard's Dunes;The Dunes That Spell Your Name|The Backward Dunes",
      rock: "The Rock of the Elder Rune|Oracle's Seat;The Rock of the Vanished Convoy|Blood Moon Rock;The Rock That Looks Like a Rabbit|The Witch's Doorstop;The Rock With a Heartbeat|The Rock on Both Horizons",
    },
    moorNames: {
      moor: "The Moor of the Silver Pack|The Moor of the Great Conjunction;The Moor of the Phantom Lorry|The Moor of Wet Footprints;The Moor of the Lost Tour Bus|The Moor of Bad Reception and Worse Ghosts;The Moor Between Two Midnights|The Moor That Walks Home With You",
      hill: "The Hill of the Star Coven|Archmage's Hill;The Hill of the Burnt Caravan|Gallowlight Hill;Broomstick Hill|The Hill of the Haunted Ice-Cream Van;The Hill With a Cellar|The Hill That Hums at Bus Time",
      stone: "The Stone of the Last Oracle|The Moon Queen's Stone;The Stone That Bleeds in March|The Drowned Hiker's Stone;The Stone of the Grumpy Spirit|The Hangover Stone;The Stone That Takes Messages|The Stone With Your Initials",
    },
    wetlandNames: {
      marsh: "The Marsh of the Silver Lights|The Elder Heron's Marsh;The Marsh of the Drowned Motorway|The Marsh of Cold Hands;The Marsh of the Singing Frogs' Choir|The Wellington-Eating Marsh;The Marsh of Floating Doors|The Marsh Where Radios Pray",
      bog: "The Bog of the Buried Crown|The Star-Eater's Bog;The Bog of the Missing Jogger|The Corpse-Candle Bog;The Bog of Lost Car Keys|The Burping Bog;The Bog That Dreams of the Sea|The Bog of the Polite Voices",
      isle: "The Isle of the Night Mayor|The Isle of the Last Spellbook;The Isle of the Empty Boathouse|The Isle of Teeth;The Isle of the Retired Witches|The Cat-Only Isle;The Isle That Comes at Low Moon|The Isle of Other People's Memories",
    },
    grasslandNames: {
      plain: "The Plain of the Dragon's Shadow|The Plain of a Thousand Wards;The Plain of Crop-Circle Graves|The Plain of the Riderless Horses;The Plain of the Confused Scarecrow|The Plain of Free-Range Unicorns;The Plain Where It Is Always Three in the Morning|The Plain of Upright Doors",
      down: "The Downs of the Moon Hunt|The Downs of the Sleeping Kings;The Downs of the Lost Picnic|The Pale Rider's Downs;The Downs of the Kite-Flying Witches|The Downs of Escaped Balloons and Imps;The Downs of the Second Moon|The Downs That Breathe Out",
      meadow: "The Meadow of the Queen's Moths|The Meadow of Fallen Stars;The Meadow of Black Umbrellas|The Meadow of the Last Selfie;The Meadow of Ticklish Grass|The Unicorn Petting Meadow;The Meadow Under the Meadow|The Meadow of Unanswered Calls",
    },
    lands: {
      country: "The Country Behind the Curtain|The Realm of the Hidden Moon;The Country of the Hungry Night|The Lands Struck Off the Map;The Country of Paperwork and Magic|The Land of Permanent Halloween;The Country at the End of the Night Bus|The Land That Forgets You",
      shire: "The Nine-Coven District|The Dragon Trustees' District;The District of Boarded Windows|The Curfew District;The District of Amateur Wizards|The District of Overfed Black Cats;The District With No Mirrors|The District That Wakes at Dusk",
      parish: "The Township of the Star Seers|The Village of the Last Archmage;The Village of the Taken|The Village Under the Reservoir;The Village of Meddling Mediums|Little Hexing;The Village With One More House Than Yesterday|The Township of Sleepwalkers",
    },
    farmland: {
      field: "The Field of the Dragon Tithe|The Field of Silver Corn;The Field of Buried Mirrors|The Scarecrow's Revenge Field;The Field of Shouting Pumpkins|The Mandrake Allotment;The Field Ploughed by Nobody|The Field of Impossible Circles",
      enclosure: "The Paddock of the Moon Horses|The Paddock of the Star-Fed Griffins;The Pen of the Thing in the Barn|The Locked Pig-Pen;The Paddock of the Sulking Unicorn|The Hen-House of the Fortune-Telling Hens;The Paddock Fenced in Salt|The Fold of Shadow Sheep",
      farm: "The Farm of the Seven Wards|Starwell Farm;Cold Hearth Farm|The Farm That Buries Its Guests;Wonky Pentacle Farm|The Organic Potion Farm;The Farm Next to Itself|The Farm Where Clocks Crow",
    },
    hillsValleys: {
      hill: "The Hill of the Dragon's Hoard|Sevenstar Hill;The Hill of the Hollow Mansion|Widow-Witch Hill;The Hill of the Unlicensed Medium|Tumbling Wizard Hill;The Hill You Climb Twice|The Hill Behind the Moon",
      ridge: "The Ridge of the Guardian Wolves|The Moonrise Terrace;The Ridge of the Snapped Aerials|The Ridge of Bad Omens;The Ridge of the Sulky Gargoyles|The Hexed Hang-Glider Ridge;The Ridge of Listening Trees|The Ridge That Has No Other Side",
      valley: "The Valley of the Hidden Academy|The Vale of the White Stag;The Valley of the Drowned Village Bells|The Valley the Sun Skips;The Valley of Enchanted Garden Gnomes|The Vale of Mild Curses;The Valley Kept in a Bottle|The Valley of Returning Echoes",
    },
    riversInland: {
      stream: "The River of the Silver Oath|The Moon Queen's Water;The River That Returns the Drowned|The Black Mirror Water;The River of Rubber Ducks and Wishes|The Tipsy Water-Nymph's Stream;The River Under Every Bridge|The Stream That Flows at Night",
      lake: "The Lake of the Sleeping Sword|The Lake of the Dragon's Eye;The Lake of the Lost Rowers|The Lake With No Reflection;The Lake of the Camera-Shy Monster|The Skinny-Dipping Witches' Lake;The Lake on the Third Floor|The Lake of Yesterday's Rain",
      falls: "The Falls of the Star Bride|The Falls of the Seven Wishes;The Falls of the Last Photograph|The Weeping Widow-Witch;The Falls of Free Hair-Washing|The Falls of the Giggling Nymphs;The Falls That Fall Upward at Dusk|The Falls With a Room Behind",
    },
    seasLakes: {
      sea: "The Sea of the Elder Whale|The Sea of the Moon's Daughters;The Sea of the Unsent Distress Call|The Sea of Pale Swimmers;The Sea of Flirtatious Mermaids|The Sea of Lost Sunglasses;The Sea Below the Sea|The Sea That Remembers Names",
      bay: "The Bay of the Sunken Star|The Sea-Witch's Crown;The Bay of the Smiling Drowned|The Bay of Cold Lanterns;The Bay of Bickering Sirens|The Bay of Second-Hand Tridents;The Bay That Closes on Tuesdays|The Bay of Two Tides",
      inlet: "The Inlet of the Silver Seal|The Inlet of the Tide Oracle;The Inlet of the Rusted Diving Bell|The Smugglers' Spirit Table;The Inlet of the Nosy Otter|The Inlet of Unlucky Anglers;The Inlet of the Knocking Hull|The Inlet That Leads Home",
    },
    coastsIslands: {
      cove: "The Cove of the Star Mermaid|The Dragon's Boathouse;The Cove of the Whistling Dead|The Cove of Wet Letters;The Cove of the Bored Kraken|The Cove of Lost Flip-Flops;The Cove Inside the Cove|The Cove of Glass Footprints",
      headland: "The Head of the Storm Oracle|Moonwatch Point;The Point of the Last Phone Box|Widow-Lantern Head;The Point of the Selfie Curse|The Head of the Dozing Giant;The Point Where Maps Give Up|The Head That Turns",
      island: "The Island of the Exiled Archmage|The Island of the Nine Moons;The Island of the Silent Hotel|The Island of the Burnt Lighthouse;The Island of Witches on Holiday|The Island of Opinionated Parrots;The Island That Is Always Arriving|The Island of Missing Hours",
    },
    seaCharts: {
      reef: "The Reef of the Sea King's Teeth|The Pearl Oracle's Reef;The Reef of the Vanished Yachts|The Drowned Choir;The Reef of the Giggling Mermaids|The Reef of Hexed Outboards;The Reef That Answers Sonar|The Reef of Sleeping Doors",
      bank: "The Bank of the Moon's Anchor|The Elder Turtle Bank;The Bank of the Ghost Trawler|The Pale Swimmers' Shoal;The Bank of the Beached Broomstick|The Seasick Vampire Shoals;The Bank That Was Not There Before|The Whispering Shoals",
      channel: "The Channel of the Silver Leviathan|The Star Pilot's Passage;The Channel of the Last Ferry|The Cold-Hand Narrows;The Channel of the Heckling Gulls|The Sea-Witch's Shortcut;The Channel of Slow Clocks|The Passage Between Reflections",
    },
    routeNames: {
      road: "The Road of the Hidden Kings|The Avenue of Living Lanterns;The Hitchhiker's Last Road|The Road of the Phantom Hearse;The Road of the Runaway Broomstick|The Scenic Route of the Damned;The Road With One Extra Junction|The Road That Drives You",
      trade: "The Dragon Bankers' Highway|The Moon-Silver Run;The Coffin Couriers' Road|The Midnight Blood Run;The Dodgy Potion Run|The Enchanted Furniture Haul;The Bottled Dreams Run|The Freight Lane Under the City",
      pilgrim: "The Walk to the Last Oracle|The Thousand-Candle Way;The Walk of the Unforgiven|The Road to the Hanging Chapel;The Hen-Night Pilgrimage|The Walk of the Slightly Haunted;The Pilgrimage Through the Mirror|The Walk You Make Asleep",
      motor: "The Orbital of the Seven Wards|The Moon Queen's Motorway;The Flyover of the Hanged|The Cold Hard Shoulder;The Broomstick Bus Lane|The Contraflow of the Damned;The Slip Road to Yesterday|The Motorway That Runs Widdershins",
      rail: "The Elder Express|The Silver Phoenix Line;The Last Train of the Dead|The Coffin Branch Line;The Witches' Day Return|The Haunted Buffet Car Line;The Platform Between Platforms|The Line That Stops at Dreams",
    },
  },
  sacred: "the Cathedral of the Hidden Moon|the Temple of the First Spell|the Chapel of the Star Wardens|the Sanctuary of the White Stag;the Chapel of the Unquiet|the Shrine of the Hit-and-Run Victim|the Bone-Lit Altar|the Crypt Beneath the Car Park;the Shrine of Lost Keys|the Chapel Above the Kebab Shop|the Temple of the Lucky Cat|the Drive-Through Chapel of Love Charms;the Temple Between Two Floors|the Shrine in the Lift|the Chapel That Opens After Midnight|the Altar Behind the Vending Machine",
  urban: {
    streets: {
      streets: "The Avenue of the Hidden Court|Dragon Bankers' Parade;Dead End Row|The Street of Drawn Curtains;Mind-the-Gargoyle Lane|The Street of Bad Fortune-Tellers;The Street Not on Any Map|Thirteen-and-a-Half Street",
      squares: "The Square of the Silver Fountain|Archmage's Square;The Square of the Missing Posters|Hanged Lamplight Square;The Square of Pigeon Familiars|Table-Rappers' Square;The Square With No Way In|The Square Where It Snows in June",
      districts: "The Moonlit Heights|The Quarter of the Elder Covens;The Quarter of Boarded Shops|The Grave Shift;The Bohemian Witches' Quarter|The Charity-Shop Quarter;The Quarter Behind the Mirror|The Ward That Sleeps All Day",
    },
    inns: {
      inn: "the Hotel of the Hidden Moon|the Grand Spirit Hotel;the Last Guest Checked Out|the No Vacancies for the Living;the Witch's Spare Room|the Bed, Breakfast and Broomstick;the Hotel With No Thirteenth Floor|the Room Next to Yours",
      tavern: "the Dragon and Overdraft|the Crown of Stars;the Dead Man's Tab|the Noose and Neon;the Hexed Pint|the Vampire's Day Off;the Bar Behind the Mirror|the Same Again",
      eating: "the Star Oracle's Table|the Silver Cauldron;the Last Supper Club of the Damned|the Black Pudding Coven;the Toad in the Hole in the Wall|the Grumpy Kitchen Witch;the Café That Knows Your Order|the Diner at Every Junction",
    },
    buildings: {
      defence: "The Citadel of the Nine Wards|The Silver Bastion;The Tower of Iron Nails|The Bunker of the Bound Thing;The Watch-House of the Sleepy Gargoyles|Fort Garlic;The Tower With No Stairs|The Wall That Only Ghosts See",
      residence: "The Mansion of the Moon Queen|The House of a Thousand Candles;The House the Estate Agents Won't Show|Number Thirteen, Unlet;The House of the Argumentative Poltergeist|Broomcupboard Cottage;The House With One Room Too Many|The Flat Between Floors",
      civic: "The Library of Living Books|The Hall of the Hidden Parliament;The Office of Untimely Deaths|The Morgue With a Waiting List;The Bureau of Minor Curses|The Lost Familiars Office;The Museum of Things That Never Happened|The Post Office for the Dead",
    },
    monuments: {
      statue: "The Statue of the Last Dragon|The Archmage Triumphant;The Statue of the Weeping Medium|The Angel Without a Face;The Statue of the Smug Black Cat|The Wizard With a Traffic Cone;The Statue That Blinks|The Statue Facing the Wrong Way",
      stone: "The Stone of the Nine Covens|The Obelisk of the Great Banishing;The Stone of the Burned Witches|The Stone of the Missing Children;The Stone of the Broken Broomstick|The Wishing Bollard;The Stone That Is Warm in Winter|The Obelisk With No Shadow",
      tomb: "The Tomb of the Sleeping Archmage|The Dragon Banker's Mausoleum;The Tomb That Is Knocked On From Inside|The Crypt of the Blood Countess;The Tomb With Room Service|The Mausoleum of the Overdue Vampire;The Tomb of Someone Still Alive|The Vault of Folded Shadows",
    },
  },
  groups: {
    mysticOrders: {
      esoteric: "The Order of the Hidden Moon|The Circle of the Star Oracle;The Black Candle Society|The Circle of the Closed Eye;The Tuesday Night Spirit Club|The Order of the Lucky Teacup;The Order of the Second Reflection|The Circle That Has Always Met",
      arcane: "The Academy of the Nine Wards|The College of Living Fire;The Expelled Necromancers|The School of Forbidden Doors;The Evening Class in Practical Magic|The Institute of Mild Enchantment;The Faculty of Unwritten Spells|The Night School Under the Library",
      holy: "The Order of the White Stag|The Vigil of the Silver Bell;The Exorcists of the Night Ward|The Sisters of the Salted Door;The Friars of the Food Bank and Holy Water|The Order of Blessed Biscuits;The Chapter of the Unseen Guest|The Vigil of the Empty Pew",
    },
    martialOrders: {
      unit: "The First Broomstick Lancers|The Moonlight Guards;The Silver Bullet Company|The Night Burial Detail;The Reserve Wizards|The Gargoyle Traffic Wardens;The Regiment That Casts No Shadow|The Thirteenth Watch",
      chivalric: "The Knights of the Hidden Moon|The Order of the Silver Ward;The Knights of the Last Exorcism|The Order of the Iron Nail;The Knights of the Night Bus|The Order of the Second-Hand Grail;The Knights Inside the Mirror|The Order of the Unlit Window",
      mercenary: "The Dragon Bankers' Bailiffs|The Hired Wands;The Coffin Nail Contractors|The Bloodhound Detail;The Reasonably Priced Exorcists|The Ghost-Proof Bouncers;The Company of Borrowed Faces|The Contractors From Elsewhere",
    },
    underworldGroups: {
      thieves: "The Gentlemen of the Moonlit Rooftops|The Crown Grimoire Crew;The Grave-Goods Gang|The Soul Snatchers;The Light-Fingered Familiars|The Invisible Shoplifters;The Dream Burglars|The Thieves of Lost Time",
      assassins: "The Silver Bullet Club|The Black Rose Coven;The Belladonna Poisoners|The Order of the Cold Handshake;The Death by Chocolate Coven|The Politely Fatal;The Knives in the Mirror|The Ones You Dream First",
      gang: "The Moon Kings|The Dragon Street Princes;The Blood Alley Crew|The Coffin Boys;The Broomstick Hooligans|The Garlic Bread Mob;The Shadowless|The Kids From the Thirteenth Floor",
    },
    tradeGuilds: {
      craft: "The Worshipful Wandmakers|The Guild of Master Enchanters;The Coffin-Makers' Night Shift|The Guild of Bone Carvers;The Guild of Love-Potion Brewers|The Broom Repair Collective;The Guild of Mirror-Menders|The Weavers of Borrowed Dreams",
      merchant: "The Dragon Bankers' Exchange|The Moon-Silver Merchants;The Dealers in Used Souls|The Blood Bank Suppliers;The Discount Cauldron Warehouse|The Two-for-One Talisman Company;The Shop That Was Here Yesterday|The Sellers of Bottled Midnight",
      chartered: "The Worldwide Dragon Trust|The Hidden Crown Company;The Afterlife Insurance Company|The Purgatory Property Trust;The Friendly Familiar Company|Hocus and Daughters;The Company With No Founders|The Trust of the Second Moon",
    },
    adventureCompanies: {
      company: "The Seekers of the Hidden Moon|The Star Oracle Agency;The Paranormal Loss Adjusters|The Investigators of the Cold Room;The Amateur Ghost-Botherers|The Curse Removal Van;The Travellers Through the Mirror|The People Who Take Those Calls",
      expedition: "The Search for the Last Dragon|The Expedition to the Hidden City;The Search for the Missing Coven|The Expedition That Phoned From the Grave;The Snow-Beast Spotting Coach Trip|The School Trip to the Underworld;The Expedition Into the Wallpaper|The Survey of the Thirteenth Floor",
      hunters: "The Silver Arrow Hunt|The Moonlight Hunters;The Vampire Night Shift|The Grave-Watchers;The Gremlin Removal Service|The Poltergeist Wranglers;The Hunters of Stolen Shadows|The Trackers of the Unseen",
    },
    powerFactions: {
      council: "The Hidden Parliament|The Council of the Elder Covens;The Tribunal of the Dead|The Curfew Committee;The Neighbourhood Hex Watch|The Subcommittee on Broomstick Licences;The Council of Mirrors|The Board That Meets at Midnight",
      faction: "The Moon Queen's Party|The League of the Open Veil;The Burn the Books League|The Party of the Hungry Night;The Campaign for Real Magic|The Vampires for Later Opening Hours;The League of Other Selves|The Party of the Lost Hour",
      secret: "The Hand Behind the Veil|The Secret Order of the Dragon Seal;The Whisper in the Crypt|The Cabal of the Black Candle;The Suspiciously Nice Neighbours|The Conspiracy of Cats;The Ones Who Were Always Here|The Watchers in the Lift",
    },
    supernaturalCourts: {
      fey: "The Court of the Neon Garden|The Court of Living Lanterns;The Court of the Boarded-Up Park|The Court of the Stolen Children;The Court of the Rooftop Allotments|The Court of Glitter and Litter;The Court Behind the Escalator|The Court of the Half-Heard Song",
      blood: "The House of the Crimson Penthouse|The Midnight Shareholders;The House of the Emptied Blood Bank|The Family in the Sealed Flat;The House of the Vegetarian Vampires|The Sunblock Society;The House With No Photographs|The Family That Never Moved Out",
      pack: "The Silver Ring Road Pack|The Kings of the Night Park;The Pack of the Torn Fence|The Red Moon Commuters;The Well-Groomed Pack|The Dogs' Home Escapees;The Pack in the Subway Echo|The Pack With Human Eyes",
    },
  },
  bynames: {
    epithets: {
      character: "the Moon-Chosen|the Twice-Warded;the Grave-Marked|the Soul-Debted;the Allergic to Garlic|the Mostly Alive;the Unreflected|the Half-Awake",
      deeds: "the Banisher of the Night Mayor|the Tamer of the Last Dragon;the Opener of the Wrong Door|the Burier of Vampires;the Breaker of the Good Cauldron|the Exorcist of Lifts;the Walker Between Mirrors|the Thief of a Tuesday",
      mystic: "the Voice of the Hidden Moon|the Star-Read;the Listener at Graves|the Seer of Last Breaths;the Reader of Coffee Grounds and Texts|the Accidental Medium;the Dreamer of Other People|the Hearer of Empty Rooms",
    },
    titles: {
      rank: "Warden-General of the Nine Wards|Marshal of the Silver Host;Sergeant of the Grave Watch|Captain of the Night Burials;Colonel of the Broomstick Reserves|Corporal of the Biscuit Tin Wards;Commander of the Unseen|Captain of the Thirteenth Hour",
      office: "Archmage of the Hidden City|Keeper of the Dragon Accounts;Coroner to the Undead|Registrar of Curses;Minister for Lost Familiars|Inspector of Love Potions;Porter of the Last Door|Interpreter to the Mirrors",
      style: "Light of the Hidden Moon|Heir to the First Spell;Terror of the Night Buses|Last of a Burned Coven;Undisputed Champion of the Pub Ghost Hunt|Friend to All Cats;Seen Once and Never Again|Known by Another Face",
    },
    family: {
      patronymic: "Moonborn|Dragonson;Graveson|Ghostborn;Catson|Broomsdaughter;Mirrorborn|Shadowson",
      occupational: "Starwarden|Runewright;Gravewarden|Bonesetter;Potioner|Broomwright;Dreamlocker|Mirrorsmith",
      place: "Moonhallow|Silverward;Gravesedge|Hexfield;Catswell|Toadbridge;Mirrormere|Whisperden",
    },
  },
  realms: {
    territorial: "The Hidden Kingdom of the Night|The Republic Under the Moon;The State of the Long Night|The Unmourned Kingdom;The Free State of Cats|The Republic of Overdue Library Books;The Kingdom on the Other Side of the Glass|The Nation Nobody Remembers Founding",
    religious: "The Holy See of the Hidden Moon|The Theocracy of the First Spell;The Diocese of the Unquiet Dead|The Republic of Exorcists;The Parish-State of Lucky Charms|The See of the Blessed Cauldron;The Theocracy of the Silent Bell|The See That Moves at Night",
    military: "The Silver Protectorate|The Garrison of the Nine Wards;The Occupied Night|The Blood Moon Protectorate;The Protectorate of Armed Librarians|The Broomstick Marches;The Garrison Behind the Mirror|The Marches of the Sleepless",
    merchant: "The Dragon Bankers' Republic|The Free Port of Moon-Silver;The Soul Exchange|The Free Port of the Drowned;The Republic of Cut-Price Charms|The Free Port of Cauldron and Cat;The Night Market Republic|The League of Shops That Move",
    corporate: "The Dragon Trust Territories|The Hidden Crown Holdings;The Mortgaged Afterlife|The Blood Bank Concession;The Love Potion Conglomerate|The Lucky Charm Company Lands;The Company That Owns Your Dreams|The Lease of the Thirteenth Floor",
  },
  rest: {
    eventNames: {
      war: "The War of the Hidden Thrones|The War of the Dragon Banks;The Vampire Winter|The War for the Dead;The Broomstick Parking War|The War of the Rival Fortune-Tellers;The War Nobody Remembers|The War Behind the Wallpaper",
      battle: "The Battle of the Nine Wards|The Stand at the Silver Bridge;The Night of Torn Throats|The Slaughter in the Subway;The Battle of the Garden Centre|The Great Gnome Uprising;The Battle Fought in Dreams|The Siege of the Empty House",
      era: "The Return of Magic|The Age of the Open Veil;The Years of Locked Doors|The Long Midnight;The Great Love-Potion Craze|The Summer of Talking Dogs;The Missing Decade|The Years of Two Moons",
    },
    moneyNames: {
      coin: "Archmage's Crown|Moon-Silver Dollar;Ferryman's Coin|Grave-Penny;Wishing-Well Penny|Lucky Cat Coin;Coin With Your Face On|Always-Tails Penny",
      paper: "Dragon Trust Bond|Hidden Parliament Note;Soul Mortgage|Blood Bank Voucher;Two-for-One Hex Coupon|Raffle Ticket of Fate;Note That Reads You|Cheque Signed in Dreams",
      currency: "The Moon-Silver Standard|The Dragon Dollar;The Blood Tab|The Soul Unit;The Lucky Penny|The Favour Owed;The Unspoken Name|The Borrowed Hour",
    },
    deityNames: {
      deity: "the Lady of the Hidden Moon|the Lord of the Nine Doors;the Collector of Last Breaths|the Mother of Empty Houses;the Patron of Lost Keys|the God of the Last Night Bus;the One in the Mirror|the Stranger at Every Party",
      pantheon: "the Powers of the Hidden City|the Seven Streetlamp Kings;the Gods Under the Morgue|the Hungry Host;the Household Gods of Rented Flats|the Gods of Small Mercies and Parking;the Gods Who Only Text|the Pantheon Behind the Billboard",
    },
    calendarNames: {
      month: "The Month of the Hidden Moon|The Month of Falling Stars;The Month of Salted Doors|The Month the Dead Visit;The Month of Discount Pumpkins|The Black Cats' Month;The Month Between Months|The Month of Borrowed Faces",
      day: "Veil Day|Day of the First Spell;Grave-Flowers Friday|Hanged Witches' Day;National Familiar Day|Broom Service Day;The Eighth Day of the Week|Mirror-Covering Day",
      festival: "The Festival of Living Lanterns|The Moon Queen's Procession;The Vigil of Empty Chairs|The Feast of the Unburied;The Great Cauldron Cook-Off|The Black Cat Parade;The Night Everyone Dreams the Same|The Carnival Behind the Station",
    },
    skyNames: {
      constellation: "the Dragon Over the City|the Nine Wards;the Hanged Medium|the Open Coffin;the Black Cat|the Tilted Cauldron;the Second Moon's Shadow|the Door Ajar",
      light: "the Archmage's Star|the Silver Ward;the Drowned Bride's Lamp|the Corpse Star;the Witch on the Late Shift|the Familiar's Eye;the Star That Stares Back|the Light in the Empty Flat",
    },
    armsNames: {
      sword: "The Sword of the Hidden Moon|Dragonsbane, Relic of the Subway;The Exorcist's Cold Iron|The Blade That Weeps Rust;The Sword From the Pawnshop|Letter-Opener of Minor Doom;The Sword Behind the Glass|The Blade With Another Owner",
      axe: "The Axe of the Nine Wards|The Silver Fire Axe;The Axe From the Locked Shed|Coffin-Splitter;The Enchanted Pizza Cutter|The Emergency Troll Axe;The Axe That Comes Back|The Axe From the Dream",
      bow: "The Moon Queen's Bow|The Star Oracle's Crossbow;The Vampire's Regret|The Stake-Thrower;The Bow of Questionable Aim|The Garlic Crossbow;The Bow With No String|The Bow That Aims You",
      gun: "The Archmage's Rune-Pistol|The Dragon Banker's Silver Revolver;The Exorcist's Shotgun|Last Rites;The Holy Water Pistol|The Salt Shaker;The Gun That Fires Yesterday|The Pistol Loaded With Names",
      knife: "The Coven's Silver Athame|The Knife of the First Pact;The Butcher's Hex|The Knife in the Wall;The Bewitched Bread Knife|The Butter Knife of Protection;The Knife That Cuts Shadows|The Knife You Already Used",
      armour: "The Warded Coat of the Archmage|The Moon-Silver Mail;The Grave-Shroud Vest|The Coat of the Hanged Detective;The Enchanted Cardigan|The Lucky Leather Jacket;The Coat of Borrowed Faces|The Suit of Folded Night",
    },
    treasureNames: {
      crown: "The Crown of the Hidden City|The Moon Queen's Tiara;The Blood Countess's Coronet|The Crown of Coffin Nails;The Plastic Tiara of Real Power|The Prom Queen's Hexed Crown;The Crown in the Lost Property Box|The Crown That Fits Everyone",
      ring: "The Ring of the Nine Wards|The Dragon Banker's Signet;The Widow-Maker's Band|The Ring From the Drowned Hand;The Mood Ring of Prophecy|The Ring From the Christmas Cracker;The Ring That Hums at Midnight|The Ring With Two Insides",
      jewel: "The Eye of the Last Dragon|The Star of the First Coven;The Tear of the Drowned Bride|The Clotted Ruby;The Crystal Ball's Little Sister|The Bargain-Bin Talisman;The Jewel That Dreams of You|The Bottled Midnight Opal",
    },
    bookNames: {
      chronicle: "The Annals of the Hidden City|The Chronicle of the Nine Covens;The Diary Found in the Wall|The Register of the Unburied;Confessions of a Night-Shift Vampire|Forty Years a Poltergeist;The History of Next Week|The Diary That Writes Back",
      lore: "The Atlas of Hidden Doors|Wards and Their Keeping;What to Do When They Knock|A Field Guide to the Dead;Household Hexes on a Budget|The Beginner's Guide to Broom Care;The Manual of Impossible Rooms|On the Habits of Mirrors",
      grimoire: "The Grimoire of the Hidden Moon|The First Spellbook;The Book Bound in Regret|The Black Candle Grimoire;Spells for Busy People|The Pocket Book of Petty Curses;The Book That Reads You|The Grimoire Saved as a Draft",
      paper: "the Hidden City Gazette|the Archmage's Review;the Obituary Supplement|the Midnight Coroner;the Weekly Broomstick|the Black Cat Classifieds;Tomorrow's Evening Paper|the Mirror-Writer",
    },
  },
};
