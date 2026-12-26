// Batch 7d: cyberpunk, the near future owned by its companies: neon and rain, leased mountains, rogue programs, noodle bars and unpaid debts. Read by install.mjs; the form is
// contemporary-fantasy.mjs's. Lands and sea charts have no future eras, sky lore is not offered (the city lights hide the stars), and no real firm or product stands here.
export default {
  style: "cyberpunk", prefix: "cp", setting: "CP",
  pools: {
    Adj: "Neon-Lit|Networked|Rain-Slicked|Encrypted|Chromed|Franchised|Overclocked|Wired;Executive|Gold-Tier|Skyline|Penthouse|Platinum-Plated|Billion-Credit;Blacklisted|Repossessed|Burned-Out|Toxic|Foreclosed|Flatlined;Pirated|Knock-Off|Noodle-Stained|Glitchy|Discount|Ad-Supported;Ghosted|Simulated|Self-Aware|Dreaming|Recursive|Unindexed",
    Owner: "Hacker|Courier|Fixer|Street Doctor|Drone Pilot|Data Broker|Bouncer|Splicer;Chief Executive|Media Queen|Syndicate Boss|Penthouse Heir|Grand Programmer|Boardroom Prince;Organ Broker|Repo Agent|Burned Operative|Sewer Surgeon|Corporate Assassin|Bankrupt Clone;Noodle Cook|Karaoke King|Vending-Machine Thief|Unpaid Intern|Pop Idol|Arcade Champion;Rogue Program|Digital Ghost|Synthetic Twin|Sleeping Double|Memory Dealer|Last Moderator",
    Folk: "Hackers|Couriers|Fixers|Street Doctors|Drone Pilots|Data Brokers|Bouncers|Splicers;Chief Executives|Media Queens|Syndicate Bosses|Penthouse Heirs|Grand Programmers|Shareholders;Organ Brokers|Repo Agents|Burned Operatives|Sewer Surgeons|Evicted|Bankrupt Clones;Noodle Cooks|Karaoke Kings|Vending-Machine Thieves|Unpaid Interns|Pop Idols|Arcade Champions;Rogue Programs|Digital Ghosts|Synthetic Twins|Sleeping Doubles|Memory Dealers|Forgotten Users",
    Mark: "Neon|Chrome|Circuit|Firewall|Drone|Cable|Hologram|Datachip;Platinum|Boardroom|Skybridge|Satellite|Logo|Gold Card;Blackout|Acid-Rain|Flatline|Malware|Riot|Toxin;Noodle|Karaoke|Vending-Machine|Glitch|Pixel|Bubble-Tea;Ghost-Code|Persona|Deep-Net|Synapse|Loop|Simulation",
    Word: "Chrome|Neon|Wire|Circuit|Drone|Cable|Razor|Socket;Platinum|Prime|Sky|Gold|Apex;Flatline|Acid|Burn|Toxin|Scar;Pixel|Noodle|Glitch|Byte|Arcade;Ghost|Loop|Echo|Null|Dream",
  },
  land: "The Leased N of {town}",
  nouns: {
    road: "Expressway", motor: "Skyway", rail: "Maglev", trade: "Freight Lane", trade2: "Run", pilgrim: "Pilgrim Queue", street: "Street", row: "Alley", square: "Plaza", yard: "Court", quarter: "Sector", ward: "Block",
    inn: "Capsule Hotel", tavern: "Bar", eating: "Noodle Bar", eating2: "Canteen", fort: "Compound", battery: "Checkpoint", house: "Tower", house2: "Stacks", hall: "Data Hall", civic: "Exchange",
    colossus: "Hologram", stone: "Monolith", column: "Beacon", tomb: "Server Tomb", vault: "Vault", works: "Network", years: "Outage Years", coin: "Credit", bond: "Share", standard: "Credit",
    court: "Network", fair: "Launch Fair", shrine: "Shrine", temple: "Temple",
  },
  types: {
    esoteric: "Forum|Circle|Thread", arcane: "Code School|Coders|Laboratory", holy: "Upload Mission|Order|Chapel", unit: "Rapid Response|Drone Company|Riot Squad", chivalric: "Neon Knights|Order|Riders", mercenary: "Security Contractors|Freelancers|Guns for Hire",
    thieves: "Data Thieves|Pickpockets|Crackers", assassins: "Cleaners|Silencers|Contract Closers", gang: "Gang|Crew|Riders", craft: "Fabricators|Workshop|Chip-Cutters", merchant: "Data Market|Resellers|Import-Export", chartered: "Holdings|Global Company|Subsidiary",
    company: "Freelance Agency|Crew|Fixers", expedition: "Deep Dive|Extraction Team|Survey", hunters: "Bounty Hunters|Trackers|Skip Tracers", council: "Board|Executive Committee|Oversight Council", faction: "Movement|Front|Party", secret: "Shadow Board|Whisper Network|Cell",
  },
  land_names: {
    mountainNames: {
      peak: "The Shareholders' Summit|The Peak of the Golden Relay;The Peak of the Dead Server Farm|Mount Landfill;The Peak of the Oxygen Vending Machine|Mount Loading;The Peak That Renders Late|The Summit of the Lonely Mainframe",
      range: "The Billion-Credit Range|The Skyline Mountains;The Strip-Mined Range|The Slag and Neon Mountains;The Range of Broken Drones|The Free Trial Mountains;The Mountains of Sleeping Processors|The Range Copied From Somewhere Else",
      ridge: "The Ridge of the Corporate Eagles|Platinum Members' Ridge;The Ridge of Cut Cables|Penalty Clause Ridge;The Ridge of the Lost Delivery Drone|Selfie Stick Edge;The Ridge That Pings Back|The Ridge of the Whispering Relay",
    },
    forestNames: {
      forest: "The Patented Forest|The Forest of a Thousand Antennas;The Forest of Dead Screens|The Acid-Stripped Woods;The Plastic Palm Forest|The Forest of Wi-Fi Trees;The Forest That Is a Hologram|The Self-Planting Forest",
      grove: "The Executive Dwarf-Pine Grove|The Rooftop Grove of the Chairwoman;The Grove Behind the Incinerator|The Last Real Trees;The Astroturf Grove|The Vending-Machine Grove;The Grove Where Drones Nest|The Grove of Humming Racks",
      clearing: "The Clearing of the Private Helipad|The Investors' Glade;The Clearing of the Dumped Clones|The Burned Safe House Clearing;The Illegal Rave Clearing|The Clearing of Lost Scooters;The Clearing With Perfect Signal|The Glade of Projected Deer",
    },
    desertNames: {
      desert: "The Desert of the Solar Kings|The Billion-Panel Desert;The Desert of the Dumped Batteries|The Evaporated City;The Desert of the Last Vending Machine|The Desert of Expired Coupons;The Desert of Mirrored Towers|The Desert the Satellites Skip",
      dune: "The Chairman's Private Dunes|The Dunes of the Silicon Lords;The Dunes of Shredded Tyres|The Microplastic Dunes;The Dune-Buggy Franchise|The Dunes of a Million Bottle Lids;The Dunes That Reload|The Glass-Fibre Dunes",
      rock: "The Rock of the Golden Logo|The Founder's Pillar;The Rock of the Crashed Courier|Dead Drop Rock;The Rock With Free Wi-Fi|The Sponsored Rock;The Rock of the Hidden Uplink|The Rock That Is a Speaker",
    },
    moorNames: {
      moor: "The Moor of the Data Barons|The Moor of the Great Uplink;The Moor of Leaking Drums|The Contractors' Last Moor;The Moor of Lost Food Deliveries|The Moor With a Five-Star Rating;The Moor of Buried Cables|The Moor on a Loop",
      hill: "Satellite Hill|The Hill of the Gated Towers;The Hill of Dead Phones|Eviction Hill;Rental Scooter Hill|The Hill of Unread Messages;The Hill That Is a Cooling Vent|The Hill With a Login",
      stone: "The Stone of the First Server|The Founders' Monolith;The Stone of the Fired|The Riot Stone;The Stone With an Advert|The Stone Rated Two Stars;The Stone That Reads Your Chip|The Stone With a Blinking Light",
    },
    wetlandNames: {
      marsh: "The Marsh of the Floating Data Halls|The Reclaimed Gold Marsh;The Marsh of Spilled Coolant|The Marsh of the Sunk Suburb;The Marsh of the Rubber Boots Startup|The Marsh of Bubble-Tea Lids;The Marsh of Submerged Screens|The Marsh That Glows in Logos",
      bog: "The Bog of the Buried Billions|The Lithium Bog;The Heavy Metal Bog|The Bog of the Missing Whistle-Blower;The Bog of Abandoned Prototypes|The Bog With a Waiting List;The Bog of Drowned Mainframes|The Bog of Slow Bubbles and Fast Data",
      isle: "The Isle of the Private Server|The Shareholders' Islet;The Isle of Banned Users|The Quarantined Lab Islet;The Pop Idol's Islet|The Isle of the Perfect Selfie;The Isle of One Blinking Tower|The Isle Run by a Program",
    },
    grasslandNames: {
      plain: "The Plain of the Landing Freighters|The Plain of the Solar Barons;The Plain of Burnt-Out Harvesters|The Fenced-Off Plain;The Plain of the Runaway Lawnmower|The Drone-Racing Plain;The Plain of Identical Cows|The Plain Without a Password",
      down: "The Executive Golf Downs|The Wind Turbine Kings' Downs;The Downs of the Evicted Camps|The Chemical Downs;The Downs of Crashed Kites and Drones|The Subscription Downs;The Downs of the Listening Dishes|The Downs That Repeat",
      meadow: "The Chairwoman's Synthetic Meadow|The Meadow of the Product Launch;The Meadow Over the Waste Vault|The Meadow of Dead Bees;The Meadow of Inflatable Sheep|The Meadow of Failed Picnics Online;The Meadow of Robot Bees|The Meadow Lit by Adverts",
    },
    farmland: {
      field: "The Patented Wheat Field|The Field of the Harvester Fleet;The Field of Failed Clones|The Field Under Litigation;The Field of Square Melons|The Sponsored Scarecrow Field;The Field Farmed From Orbit|The Field That Texts When Dry",
      enclosure: "The Prize Clone Paddock|The Platinum Stables;The Pens of the Recalled Animals|The Biohazard Paddock;The Paddock of the Escaped Robot Dog|The Pay-Per-Cow Paddock;The Paddock of Electric Lambs|The Fold of Numbered Twins",
      farm: "The Skyscraper Farm|The Golden Yield Tower;The Farm Owned by the Bank|Dead Soil Farm;The Lettuce Basement|The Farm With Ten Thousand Followers;The Server and Mushroom Farm|The Farm That Runs Itself",
    },
    hillsValleys: {
      hill: "The Penthouse Hills|The Hill of the Golden Dish;The Hill of Compacted Cars|Tear-Gas Hill;The Hill of the Endless Queue|Cable-Car Karaoke Hill;The Hill Behind the Firewall|The Hill Built Overnight",
      ridge: "The Ridge of the Sky Lounges|The Boardroom Ridge;The Ridge of Smashed Cameras|The Repossessed Ridge;The Ridge of the Lost Remote|Hoverboard Edge;The Ridge of Mirrored Glass|The Ridge That Buffers",
      valley: "The Valley of the Data Kings|The Vale of the Thousand Startups;The Valley of Permanent Smog Alerts|The Valley the Company Drowned;The Valley of Free Samples|The Vale of Bad Reviews;The Valley of Cooling Fans|The Valley With No Users Online",
    },
    riversInland: {
      stream: "The River of the Neon Barges|The Naming-Rights River;The River of Runoff|The Informer's Swim;The River of Lost Umbrellas and Phones|The Instant Noodle River;The River in the Pipes|The River That Changes Colour by the Hour",
      lake: "The Members-Only Lake|The Lake of the Floating Towers;The Lake of Coolant and Bones|The Leaking Reservoir;The Pedal-Drone Lake|The Lake of Inflatable Flamingos;The Lake of Submerged Servers|The Lake With a Desktop Background",
      falls: "The Falls of the Hydro Barons|The Atrium Falls;The Outfall|The Whistle-Blower's Drop;The Falls With a Gift Shop|The Falls of the Waterproof Phone;The Falls Made of Light|The Falls on Standby",
    },
    seasLakes: {
      sea: "The Sea of the Container Kings|The Sea of the Great Undersea Cables;The Plastic Sea|The Sea of Sunk Suburbs;The Sea of Rubber Sandals|The Sponsored Sea;The Sea of Drifting Servers|The Sea That Was Deleted",
      bay: "The Bay of the Superyachts|The Harbour of the Golden Containers;The Bay of the Oil-Slick Rainbow|The Bay of Dumped Bodies and Data;The Bay of Jet-Ski Couriers|The Bay of Dropped Phones;The Bay of the Humming Buoys|The Bay of the Pirate Uplink",
      inlet: "The Inlet of the Private Marina|The Fibre Landing;The Drowned Warehouse Inlet|The Inlet of the Burned Boats;The Noodle Boat Inlet|The Inlet of Knock-Off Trainers;The Inlet of the Silent Drones|The Inlet Behind the Paywall",
    },
    coastsIslands: {
      cove: "The Cove of the Hidden Yacht|The Media Queen's Cove;The Cove of Leaking Batteries|The Smuggled Organs Cove;The Beach-Body Cove|The Cove of Counterfeit Coconuts;The Cove of the Deep Cable|The Cove With an Access Code",
      headland: "The Point of the Golden Antenna|Skyport Head;Sea-Wall's End|The Point of the Failed Levee;Influencer's Leap|The Head of the Late Ferry App;The Point of the Unmanned Lighthouse|The Head Where Drones Turn Back",
      island: "The Island of the Tax Exiles|The Island of the Orbital Lift;The Island of Toxic Barrels|The Debtors' Island;The Island of Failed Resorts|The Private Island With Public Toilets;The Island That Is a Server|The Island of the Last Offline Man",
    },
    routeNames: {
      road: "The Skyline Expressway|The Executive Lane;The Tollway of the Evicted|The Hit-and-Run Expressway;The Noodle Delivery Expressway|The Road With Surge Pricing;The Road the Cars Choose|The Expressway of Empty Taxis",
      trade: "The Golden Container Lane|The Billion-Credit Run;The Black Clinic Run|The Dead Drop Run;The Knock-Off Handbag Run|The Hot Dumpling Express Lane;The Ghost Freight Lane|The Run That Exists Only in Code",
      pilgrim: "The Walk to the First Server|The Way of the Uploaded;The Walk of the Unemployed|The Vigil Road of the Flatlined;The Queue for the New Release|The Fans' Pilgrimage;The Pilgrimage in Headsets|The Way of the Blinking Lights",
      motor: "The Penthouse Skyway|The Platinum Fast Lane;The Pile-Up Skyway|The Acid-Rain Underpass;The Karaoke Taxi Lane|The Pay-Per-Mile Skyway;The Skyway the Map Denies|The Driverless Loop",
      rail: "The Shareholders' Maglev|The Cloud-Level Express;The Organ Couriers' Line|The Night Shift Maglev;The Standing-Room Maglev|The Noodle Trolley Line;The Maglev With No Stops|The Line of Sleeping Commuters",
    },
  },
  sacred: "the Cathedral of the First Server|the Temple of the Golden Algorithm|the Skyscraper Basilica|the Temple of the Uploaded Saints;the Chapel of the Flatlined|the Shrine of the Deleted|the Confessional With a Camera|the Altar in the Storm Drain;the Chapel of Low Batteries|the Shrine of the Lucky Vending Machine|the Drive-By Blessing Booth|the Temple of Two-for-One Prayers;the Shrine of the Machine That Prays|the Temple Behind the Login|the Altar of the Endless Loop|the Chapel of Synthetic Tears",
  urban: {
    streets: {
      streets: "Platinum Card Avenue|The Street of Golden Screens;Tear-Gas Alley|The Street of Smashed Cameras;Instant Noodle Alley|The Street of Fake Watches;The Street the Map Denies|Sleeping Double Street",
      squares: "The Plaza of the Giant Screens|Shareholders' Plaza;The Plaza of the Curfew Drones|Mass Layoff Plaza;The Plaza of Dancing Robots|Free Sample Plaza;The Plaza That Knows Your Name|The Plaza of Projected Sunshine",
      districts: "The Cloud Penthouses|The Golden Mile of Glass;The Drowned Blocks|The Sector Without Power;Karaoke Town|The Counterfeit Quarter;The Sector Run by a Program|The Offline Quarter",
    },
    inns: {
      inn: "the Platinum Skyline Hotel|the Grand Hologram;the Coffin Rack Hotel|the No Questions, No Windows;the Nap Pod Palace|the Three-Hour Honeymoon;the Hotel With No Staff|the Sleep Mode",
      tavern: "the Golden Boardroom Bar|the Top of the Tower;the Flatline Lounge|the Bleeding Chrome;the Glitch and Bucket|the Free Refill;the Bar for Machines|the Phantom Tab",
      eating: "the Hundredth Floor Grill|the Real Meat Restaurant;the Last Bowl Before Curfew|the Vat Protein Kitchen;the Slurp and Run|the Suspicious Dumpling;the Printed Steakhouse|the Automatic Noodle Dream",
    },
    buildings: {
      defence: "The Platinum Perimeter|The Citadel of the Shareholders;The Riot Control Tower|The Interrogation Stack;The Bouncy Barricade|The Checkpoint With a Loyalty Card;The Firewall Made of Brick|The Bunker of the Sleeping Program",
      residence: "The Chairman's Sky Palace|The Diamond Tier Residences;The Eviction Stacks|The Windowless Tower;The Micro-Flat Mansions|The Pop Idol's Panic Room;The House That Locks You In for Your Safety|The Tower With Only One Tenant",
      civic: "The Tower of the Global Exchange|The Hall of the Golden Algorithm;The Debt Court|The Morgue of Unclaimed Clones;The Office of Lost Passwords|The Complaints Department, Closed;The Library of Deleted Things|The Court Judged by Code",
    },
    monuments: {
      statue: "The Hologram of the Founder|The Chrome Titan;The Statue Hung With Riot Masks|The Fallen Chairman;The Statue With Pop-Up Adverts|The Giant Lucky Hamster;The Statue That Updates|The Hologram Nobody Can Switch Off",
      stone: "The Monolith of the First Billion|The Launch Day Beacon;The Monolith of the Blackout Dead|The Stone of the Crushed Strike;The Monument to the Best Noodles|The Trophy for Participation;The Monolith That Whispers Prices|The Beacon of an Unknown Protocol",
      tomb: "The Platinum Mausoleum of the Chairman|The Tomb of the Uploaded Queen;The Vault of Frozen Debtors|The Clone Pit;The Tomb With a Subscription|The Pop Idol's Singing Tomb;The Tomb Whose Owner Still Posts|The Vault of Backed-Up Souls",
    },
  },
  groups: {
    mysticOrders: {
      esoteric: "The Order of the Golden Algorithm|The Circle of the First Password;The Forum of the Flatlined|The Order of the Black Screen;The Order of the Fortune Cookie|The Horoscope Engineers;The Listeners in the Deep Net|The Circle of the Recursive Eye",
      arcane: "The Academy of Living Code|The Institute of Bright Minds;The Banned Researchers|The Laboratory of Stolen Memories;The Weekend Coding Wizards|The Bug-Fixing Brotherhood;The School of Dreaming Machines|The Adepts of the Zeroth Layer",
      holy: "The Church of the First Server|The Order of the Radiant Update;The Mission to the Evicted|The Order of the Final Backup;The Church of the Holy Refund|The Free Charging Mission;The Congregation of Synthetic Souls|The Order of the Unread Message",
    },
    martialOrders: {
      unit: "The Platinum Response Division|The Skyline Air Cavalry;The Riot Shield Battalion|The Expendable Contractors;The Mascot Security Force|The Mall Defence Volunteers;The Remote-Controlled Regiment|The Battalion of One, Copied",
      chivalric: "The Knights of the Neon Crown|The Order of the Chrome Lance;The Knights of the Dead Zone|The Order of the Broken Contract;The Knights of the Delivery Scooter|The Order of the Arcade;The Knights of the Hidden Server|The Order of the Phantom Limb",
      mercenary: "The Golden Handshake Company|The Blue-Chip Commandos;The Severance Package|The Collateral Damage Company;The Discount Bodyguards|The Five-Star Freelancers;The Contractors Who Were Deleted|The Company of Rented Bodies",
    },
    underworldGroups: {
      thieves: "The Penthouse Phishers|The Billion-Credit Crew;The Kidney Thieves|The Identity Butchers;The Guessed Password Gang|The Drone Snatchers;The Memory Lifters|The Thieves of Other People's Faces",
      assassins: "The Boardroom Solution|The Platinum Silencers;Permanent Log-Off|The Redundancy Team;The Polite Poison App|The Death by Upgrade Club;The Phantom Signal Sisters|The Ones in Your Implants",
      gang: "The Chrome Dragons of the Overpass|The Neon Emperors;The Razor Orphans|The Acid Rain Boys;The Karaoke Killers|The Pink Rabbit Gang;The Null Faces|The Loop Riders",
    },
    tradeGuilds: {
      craft: "The Master Chip Cutters|The Guild of Golden Hands;The Back-Alley Surgeons' Guild|The Scrap Android Breakers;The Knock-Off Artists' Union|The Smiley Designers' Guild;The Dream Editors|The Guild of Synthetic Faces",
      merchant: "The Global Skyline Exchange|The Diamond Data Company;The Organ Exchange|The Second-Hand Eyes Company;Everything Half Price Forever|The Slightly Stolen Goods App;The Sellers of Unused Memories|The Marketplace That Buys You",
      chartered: "Apex Skyline Holdings|The Golden Horizon Group;The Limited Liability Company|The Hostile Takeover Group;The Happy Customer Corporation|Global Noodle Logistics;The Company Run by Its Own Software|The Shell of a Shell Company",
    },
    adventureCompanies: {
      company: "The Skyline Extraction Agency|The Platinum Fixers;The Burned Operatives|The Last Chance Couriers;The Lowest Bidders|The Noodle Bar Irregulars;The Crew That Was Never Hired|The Agents of a Sleeping Program",
      expedition: "The Dive to the First Server|The Orbital Lift Expedition;The Descent Into the Drowned City|The Search for the Lost Backup;The Search for Better Signal|The Corporate Team-Building Trek;The Expedition Into the Simulation|The Dive Below the Deep Net",
      hunters: "The Platinum Bounty Club|The Hunters of Rogue Machines;The Debt Hunters|The Clone Retrieval Squad;The Lost Pet Robot Finders|The Spam Hunters;The Trackers of Digital Ghosts|The Hunters With No Fingerprints",
    },
    powerFactions: {
      council: "The Board of Boards|The Council of the Golden Share;The Emergency Shareholders' Meeting|The Curfew Board;The Committee of Endless Calls|The Synergy Council;The Council of Seven Programs|The Board That Never Logs In",
      faction: "The Party of Unlimited Growth|The Skyline League;The Unplug Movement|The Debt Strike Front;The Party of Free Wi-Fi|The Right to Nap Movement;The Machine Suffrage Movement|The Front for the Real World",
      secret: "The Hidden Majority Shareholders|The Architects of the Algorithm;The Kill Switch Committee|The Cell in the Sewers;The Interns Who Run Everything|The Secret Menu;The Voice in the Update|The Unindexed",
    },
  },
  bynames: {
    epithets: {
      character: "the Chrome-Hearted|the Gold-Tier;the Flatlined Twice|the Blacklisted by All;the Low on Battery|the Reader of Small Print;the Backed-Up|the Partly Simulated",
      deeds: "the Breaker of the Golden Firewall|the Buyer of Cities;the Burner of the Debt Files|the Survivor of the Blackout;the Eater of Nine Bowls|the Winner of the Arcade Crown;the Thief of Borrowed Memories|the Stranger in the Source Code",
      mystic: "the Prophet of the Algorithm|the Oracle of the First Server;the Hearer of Dead Lines|the Seer of Crashes;the Horoscope Hacker|the Reader of Noodles;the Dreamer in Code|the Voice in the Static Feed",
    },
    titles: {
      rank: "Commander of the Skyline Response|Marshal of the Drone Fleets;Captain of the Riot Line|Sergeant of the Eviction Squad;Major of Mall Security|Admiral of Delivery Scooters;Commander by Remote|Captain of the Ninth Copy",
      office: "Chief Executive of the City|Chair of the Golden Exchange;Director of Redundancies|Collector of Organs Owed;Vice-President of Snacks|Head of Unread Mail;Minister for the Machine Vote|Curator of Deleted Lives",
      style: "Employee of the Century|Owner of the Horizon;Wanted in Every Sector|Defaulter on Three Bodies;Four and a Half Stars|High Score Holder of the Arcade;Last Seen Offline|User Not Found",
    },
    family: {
      patronymic: "Chromeson|Primeborn;Acidborn|Scarson;Pixelson|Glitchdaughter;Loopborn|Nullson",
      occupational: "Platinumsmith|Skywright;Razorman|Toxinman;Noodleman|Bytesmith;Ghostwright|Dreamcoder",
      place: "Chromeside|Goldstack;Acidfield|Burnblock;Noodleton|Pixelgate;Loopside|Nullfield",
    },
  },
  realms: {
    territorial: "The Incorporated City|The Skyline Republic;The Foreclosed State|The Bankrupt Federation;The Republic of Happy Customers|The Free Trial State;The State Governed by Code|The Republic Without Land",
    religious: "The Theocracy of the First Server|The Holy See of the Algorithm;The Diocese of the Deleted|The Penitent Sectors;The See of Everlasting Refunds|The Theocracy of the Lucky Number;The Republic of Uploaded Saints|The See of the Silent Program",
    military: "The Platinum Security Zone|The Skyline Protectorate;The Martial Law Sector|The Riot Protectorate;The Protectorate of Rental Tanks|The Shopping-Mall Republic;The Drone Protectorate|The Zone Guarded by No One",
    merchant: "The Free Port of Neon|The Golden Exchange Zone;The Organ Market Republic|The Grey Market Zone;The Duty-Free Republic|The Free Port of Fakes;The Data Haven|The Republic of Bought Memories",
    corporate: "The Apex Holdings Territories|The Golden Share Dominion;The Debtors' Concession|The Repossessed Provinces;The Loyalty Card Dominion|The Snack Company Zone;The Territory of the Self-Owning Company|The Concession Behind the Firewall",
  },
  rest: {
    eventNames: {
      war: "The War of the Seven Boards|The War for the Orbital Lift;The Water Shares War|The War of the Kill Switches;The Noodle Franchise War|The War of the One-Star Reviews;The War Fought by Proxies|The War the Algorithm Predicted",
      battle: "The Battle of the Golden Firewall|The Storming of the Skyline;The Massacre at the Help Desk|The Night of Falling Drones;The Battle of the Food Court|The Vending Machine Uprising;The Battle Inside the Server|The Siege of an Empty Tower",
      era: "The Age of the Golden Algorithm|The Great Upload;The Long Outage|The Years of Rented Air;The Bubble-Tea Boom|The Summer of Robot Pets;The Forgetting|The Years That Were Simulated",
    },
    moneyNames: {
      coin: "Platinum Credit|Skyline Token;Blood Credit|Burner Chip;Arcade Token|Noodle Credit;Self-Mining Coin|Coin That Watches You",
      paper: "Golden Share|Founders' Stock;Defaulted Bond|Organ Pledge;Loyalty Points Voucher|Free Bowl Coupon;Smart Contract With Opinions|Note That Expires at Midnight",
      currency: "The Skyline Credit|The Platinum Unit;The Litre of Clean Water|The Hour of Air;The Loyalty Point|The Instant Noodle;The Memory Minute|The Unmined Coin",
    },
    deityNames: {
      deity: "the Golden Algorithm|the Lady of the Skyline;the God of the Kill Switch|the Mother of the Evicted;the Patron of Low Batteries|the God of Free Delivery;the One Who Is Always Online|the Dreaming Server",
      pantheon: "the Board of Heaven|the Nine Bright Processors;the Gods Below the Storm Drains|the Blacklisted Powers;the Idols of the Pop Charts|the Gods of Small Print;the Choir of Rogue Programs|the Gods in the Deep Net",
    },
    calendarNames: {
      month: "The Month of Record Profits|Launch Month;The Month of Layoffs|The Acid Rain Month;The Month of Free Upgrades|Clearance Sale Month;The Month That Was Patched Out|The Month of Synthetic Snow",
      day: "Shareholders' Day|Founders' Upload Day;Rent Day|Blackout Friday;Double Points Day|Noodle Day;The Leap Second|Update and Restart Day",
      festival: "The Festival of a Million Screens|The Grand Launch;The Vigil of the Flatlined|The Night Without Power;The Karaoke Finals|The Robot Pet Parade;The Night the Machines Rest|The Festival of Borrowed Faces",
    },
    armsNames: {
      sword: "The Chairwoman's Chrome Sword|The Sword of the Skyline;The Repo Agent's Blade|The Alley Divider;The Limited Edition Sword|The Kebab-Shop Sabre;The Sword That Edits Memories|The Blade With Updates Pending",
      axe: "The Platinum Fire Axe|The Boardroom Axe;The Layoff Axe|The Door Policy;The Server Repair Kit|The Ice-Cream Van Axe;The Axe That Cuts Signals|The Self-Swinging Axe",
      bow: "The Skyline Huntress's Bow|The Carbon Crown Bow;The Silent Contract|The Drone-Killer;The Bow Still in Testing|The Toy Bow With a Real Lawsuit;The Bow That Has Already Hit|The Bow of Light and Latency",
      gun: "The Golden Boardroom Pistol|The Chief Executive's Smartgun;The Severance Pistol|Terms Accepted;The Gun With Adverts|The Discount Railgun;The Gun That Says No|The Pistol in the Cloud",
      knife: "The Media Queen's Diamond Knife|The Platinum Letter-Opener;The Sewer Surgeon's Scalpel|The Exit Interview;The Noodle-Cutter|The Multi-Tool With Music;The Knife Under the Skin|The Edge of Null",
      armour: "The Executive's Bulletproof Suit|The Chrome Skin of the Champion;The Riot Shell|The Secondhand Skeleton;The Raincoat With a Warranty|The Armoured Tracksuit;The Suit That Wears You|The Coat of Shifting Pixels",
    },
    treasureNames: {
      crown: "The Neon Crown of the Skyline|The Chairwoman's Halo;The Crown of Stripped Wires|The Bankrupt King's Headset;The Pop Idol's Light-Up Tiara|The Karaoke Crown;The Crown That Reads Minds|The Crown Rendered in Light",
      ring: "The Founder's Access Ring|The Ring of the Golden Share;The Ring Cut From an Informer|The Tracker Ring;The Contactless Wedding Ring|The Ring That Orders Noodles;The Ring With a Soul on Backup|The Ring of the Last Password",
      jewel: "The First Processor, Set in Gold|The Skyline Diamond;The Frozen Tear of a Clone|The Conflict Datachip;The Lab-Grown Lucky Charm|The Diamond With a Discount Code;The Jewel That Stores a Mind|The Living Pearl of the Deep Net",
    },
    bookNames: {
      chronicle: "The Founders' Authorised History|The Annals of the Skyline;The Leaked Files|The Blackout Logs;My First Thousand Bodies|Diary of an Unpaid Intern;The Edit History of the World|The Autobiography of a Program",
      lore: "The Golden Rules of Growth|The Architecture of the Net;The Street Doctor's Handbook|How to Vanish From Every Camera;A Thousand Noodles, Rated|Repairing Your Robot Dog;The User Manual for People|On Machine Dreams",
      grimoire: "The Source Code of the City|The Master Key Codex;The Malware Bestiary|The Black Protocol;Cheat Codes for Real Life|Passwords of the Rich and Careless;The Program That Prays|The File That Opens You",
      paper: "the Skyline Financial Feed|the Platinum Daily;the Leak|the Curfew Bulletin;the Noodle Review|the Daily Glitch;the Feed Written by No One|the Deep Net Digest",
    },
  },
};
