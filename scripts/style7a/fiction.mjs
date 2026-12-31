// Style tables brief §5.4: the fiction section of packages/core/src/data/real-places.json. Famous invented races, places, ships, factions, planets, species and things from novels, films, television
// and games, which no fixed name or fill may be. Generic genre words (elf, dwarf, orc, starship, android) are not on it. Idempotent: node scripts/style7a/fiction.mjs
import { readFileSync, writeFileSync } from "node:fs";

const GROUPS = {
  // Tolkien
  tolkien: "Middle-earth|Mordor|Gondor|Rohan|Rivendell|Lothlorien|Isengard|Mirkwood|Moria|Khazad-dum|Erebor|Hobbiton|Bag End|Mount Doom|Barad-dur|Orthanc|Minas Tirith|Minas Morgul|Helm's Deep|Weathertop|Fangorn|Numenor|Valinor|Gondolin|Beleriand|Angmar|Hobbit|Balrog|Nazgul|Ringwraith|Uruk-hai|Silmaril|Palantir|The One Ring|Andúril|Glamdring|Mithril|Dragonglass|Smaug|Shelob|Fellowship of the Ring|Black Riders|Grey Havens|Lonely Mountain|Misty Mountains|Dead Marshes|Prancing Pony|Green Dragon Inn",
  // Other fantasy novels and television
  fantasy: "Narnia|Cair Paravel|Archenland|Calormen|Hogwarts|Hogsmeade|Diagon Alley|Azkaban|Gryffindor|Slytherin|Hufflepuff|Ravenclaw|Quidditch|Muggle|Death Eaters|Order of the Phoenix|Three Broomsticks|Leaky Cauldron|Westeros|Essos|Winterfell|King's Landing|Casterly Rock|Highgarden|Dragonstone|Braavos|Valyria|Iron Throne|Night's Watch|White Walkers|Dothraki|House Stark|House Lannister|House Targaryen|Discworld|Ankh-Morpork|Unseen University|The Mended Drum|Lancre|Uberwald|Earthsea|Gont|Roke|Hyboria|Cimmeria|Aquilonia|Melnibone|Stormbringer|Amber Spyglass|Alethiometer|Magisterium|The Wheel of Time|Aes Sedai|Tar Valon|Two Rivers Inn|Shannara|Midkemia|Krondor|Fillory|Brakebills|Prydain|Alagaesia|Urgal|Roshar|Shadesmar|Knights Radiant|Scadrial|Mistborn|Temerant|Waystone Inn|Kaer Morhen|Rivia|Nilfgaard|Oxenfurt|Neverland|Wonderland|Lilliput|Brobdingnag|Laputa|Houyhnhnm|Yahoo|Land of Oz|Emerald City|Munchkin|Phantasia|Gormenghast|Lankhmar",
  // Games
  games: "Azeroth|Orgrimmar|Stormwind|Ironforge|Draenor|Lordaeron|Frostmourne|Tamriel|Skyrim|Morrowind|Cyrodiil|Whiterun|Daedra|Dovahkiin|Hyrule|Triforce|Master Sword|Midgar|Shinra|Moogle|Chocobo|Baldur's Gate|Waterdeep|Neverwinter|Faerun|Underdark|Mind Flayer|Beholder|Githyanki|Drow|Thedas|Grey Wardens|Kirkwall Chantry|Lordran|Anor Londo|Skaven|Space Marines|Adeptus Mechanicus|Imperium of Man|Tyranids|Necrons|Eldar|T'au Empire|Zerg|Protoss|Koprulu|Aperture Science|Columbia Skyhook|Vault-Tec|Brotherhood of Steel|New California Republic|Pip-Boy|Deathclaw|Night City|Arasaka|Militech|Citadel Council|Reapers of Mass Effect|Turian|Asari|Krogan|Salarian|Quarian|Geth|Normandy SR-2|Spartan-II|Covenant Elites|UNSC|Pillar of Autumn|Halo Array|Pokemon|Pikachu",
  // Space opera and science fiction
  space: "Tatooine|Coruscant|Alderaan|Naboo|Hoth|Endor|Dagobah|Mustafar|Kashyyyk|Mandalore|Death Star|Millennium Falcon|Star Destroyer|X-wing|TIE Fighter|Jedi|Sith|Wookiee|Ewok|Jawa|Rebel Alliance|Galactic Empire|Galactic Republic|Starfleet|United Federation of Planets|Klingon|Vulcan High Command|Romulan|Cardassian|Ferengi|Borg Collective|Betazoid|Bajoran|Deep Space Nine|USS Enterprise|USS Voyager|USS Defiant|Qo'noS|Arrakis|Caladan|Giedi Prime|Salusa Secundus|House Atreides|House Harkonnen|Bene Gesserit|Spacing Guild|Fremen|Sardaukar|Terminus Foundation|Second Foundation|Trantor|Psychohistory|Caprica|Cylon|Battlestar Galactica|Colonial Fleet|Serenity Valley|Browncoats|Weyland-Yutani|Nostromo|Xenomorph|LV-426|Tyrell Corporation|Nexus-6|Skynet|Cyberdyne|TARDIS|Dalek|Cyberman|Gallifrey|Time Lords|Sontaran|Babylon 5|Minbari|Narn Regime|Centauri Republic|Vorlon|Rocinante|Protomolecule|Belters' Alliance|Culture Mind|Ringworld|Pierson's Puppeteer|Kzin|Moties|Hegemony of Man|Time Tombs|Discovery One|HAL 9000|Heart of Gold|Magrathea|Vogon|Betelgeuse Five|Pandora's Na'vi|Na'vi|Unobtanium|Stargate Command|Goa'uld|Atlantis Expedition|Serenity Firefly|Red Dwarf Ship|Jupiter Mining Corporation|Planet Express|Zion Mainframe|Nebuchadnezzar Hovercraft|Replicants|Morlock|Triffid|Ansible Hainish|Ekumen",
};
const NAMES = [...new Set(Object.values(GROUPS).flatMap((g) => g.split("|")))];

const FILE = new URL("../../packages/core/src/data/real-places.json", import.meta.url);
const text = readFileSync(FILE, "utf8");
const data = JSON.parse(text);
const block = ` "fiction": [\n${NAMES.map((n) => `  ${JSON.stringify(n)}`).join(",\n")}\n ]`;
// The section is cut in or replaced as text, so the other lists keep their layout.
const next = data.fiction ? text.replace(/ "fiction": \[[\s\S]*?\n \]/, block) : text.replace(/\n}\s*$/, `,\n${block}\n}\n`);
JSON.parse(next);
writeFileSync(FILE, next);
console.log(NAMES.length, "fiction names");
