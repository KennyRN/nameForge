// Batch 7a-2, group 3, session 1: high fantasy's own shared shapes and whole names for the seven group modules (mystic, martial, underworld, trade, adventure, power, supernatural).
// Each module's three main kinds are types; each has three patterns and eight whole names (two per tone). The patterns read four lists (hfAdj, hfOwner, hfFolk, hfMark) copied
// from the shared pools of content-land.mjs. A shape is `f: "B"` (any form); the style route draws only the shapes tagged `sty`. Run: node scripts/style7a/content-groups.mjs. Idempotent.
import { readFileSync } from "node:fs";
import { edit } from "./insert.mjs";
import { POOLS } from "./content-land.mjs";

const SC = ["high-fantasy"];
const TONES = ["grand", "grim", "light", "strange"];

/** By family (module) and type: patterns "a|b|c", then names "grand|..;grim|..;light|..;strange|..". */
export const GROUPS = {
  mysticOrders: {
    esoteric: ["The {hfAdj} Order of {town}|The {town} Lodge|{hfMark} Circle of {town}", "The Order of the Throne of Stars|The Sunfire Lodge;The Brotherhood of the Hollow Crown|The Lodge of Broken Oaths;The Merry Order of Honey-Spells|The Society of Tea-Drinking Mages;The Order of the Unwritten Page|The Circle That Meets Yesterday"],
    arcane: ["The {hfAdj} Conclave of {town}|The {town} Conclave|{hfOwner:poss} Circle of {town}", "The High Conclave of Mages|The Wardens of the Elder Flame;The Conclave of Ash and Oath|The Hollow Circle of Binders;The Wand-Wrights' Guild of Wobbles|The Tipsy Sorcerers' Circle;The Conclave of Mirrored Hours|The Circle That Spells Backward"],
    holy: ["The {hfAdj} Brotherhood of {town}|Order of {town}|{hfMark} Chapter of {town}", "The Order of the Dawn Flame|The Chapter of the Starlit Vow;The Order of the Last Candle|The Weeping Chapter of Ashes;The Brothers of the Blessed Pudding|The Merry Pilgrims of the Hearth;The Order of the Silent Bell|The Chapter That Prays Backward"],
  },
  martialOrders: {
    unit: ["The {hfAdj} Legion of {town}|{hfOwner:poss} Company of {town}|The {hfMark} Host of {town}", "The Dragon-Crown Legion|The Phoenix Guard;The Hollow Host|The Legion of the Fallen Banners;The Jolly Giants' Marching Band|The Dumpling Lancers;The Legion That Marches in Sleep|The Mirror Host"],
    chivalric: ["The {hfAdj} Knights of {town}|Knights of {town}|Order of the {hfMark} of {town}", "The Knights of the Star Throne|The Order of the Dragon-Slayers;The Knights of the Hollow Oath|The Order of the Ashen Crown;The Knights of the Lucky Spur|The Jolly Order of the Gilded Teapot;The Knights Who Guard Nothing|The Order of the Unfinished Quest"],
    mercenary: ["The {hfAdj} Company of {town}|{hfOwner:poss} Lances of {town}|The {hfMark} Blades of {town}", "The Golden Griffin Company|The Free Lances of the Sun King;The Wyrm-Scarred Blades|The Company of Black Coin;The Bargain Blades|The Lucky Coin Lances;The Company That Fights for Dreams|The Blades of Borrowed Names"],
  },
  underworldGroups: {
    thieves: ["The {hfAdj} Hand of {town}|The {town} Thieves|{hfMark} Cutpurses of {town}", "The Crown-Stealers of the Silver Court|The Guild of Lost Treasuries;The Brotherhood of the Black Purse|The Gallows Hand;The Light-Fingered Gnome Guild|The Jolly Pilferers;The Thieves Who Steal Echoes|The Hand That Takes the Morrow"],
    assassins: ["The {hfAdj} Knife of {town}|Order of {town} Blade|{hfOwner:poss} Silence of {town}", "The Order of the Midnight Crown|The Sunless Blades;The Brotherhood of the Last Breath|The Hollow Knife;The Polite Poisoners' Society|The Cheerful Dagger Club;The Order of the Unseen Hour|The Knife That Is Not There"],
    gang: ["The {hfAdj} Gang of {town}|{hfOwner:poss} Crew of {town}|The {town} Gang", "The Crown Street Lords|The Dragon-Scale Mob;The Gallows Dogs|The Black Wyrm Gang;The Muffin Rascals|The Giggling Gutter Boys;The Gang That Walks Backward|The Mirror Street Mob"],
  },
  tradeGuilds: {
    craft: ["The {hfAdj} Guild of {town}|Guild of {town}|{hfMark} Smiths of {town}", "The Guild of Star-Smiths|The Honoured Wand-Wrights;The Guild of Grave-Diggers and Bone-Setters|The Wyrmbone Carvers;The Worshipful Guild of Tipsy Brewers|The Merry Candlemakers;The Guild of Clockless Clockmakers|The Weavers of Coming Cloth"],
    merchant: ["The {hfAdj} Trading Company of {town}|{hfOwner:poss} Counting-House of {town}|Merchants of {town}", "The Dragon-Hoard Trading Company|The Merchant Princes of the Silver Coast;The Black Ledger Company|The Merchants of the Hollow Coin;The Honest Gnome Haggling House|The Lucky Penny Traders;The Company of Unweighed Goods|The Merchants Who Sell Echoes"],
    chartered: ["The {hfAdj} Charter Company of {town}|{hfMark} Chartered Company of {town}|The Chartered Company of {town}", "The Royal Charter of the Star Throne|The Honourable Dragon Company;The Company of the Hollow Charter|The Black Seal Company;The Chartered Company of Merry Pedlars|The Very Honourable Hat Company;The Company Chartered by No One|The Charter of Unwritten Seas"],
  },
  adventureCompanies: {
    company: ["The {hfAdj} Company of {town}|{hfOwner:poss} Band of {town}|Company of {town}", "The Dragon-Slayers of the Dawn|The Band of the Last Star;The Oathbreaker's Band|The Company of Ash;The Lucky Boots Company|The Bumbling Heroes' Society;The Company That Never Left|The Seekers of the Moving Door"],
    expedition: ["The {hfAdj} Expedition from {town}|{hfOwner:poss} Expedition to {town}|The {town} Expedition", "The Grand Expedition to the Star Throne|The Phoenix Survey;The Last Expedition to the Hollow Crown|The Doomed Survey of Wyrm Isle;The Teacup Expedition|The Merry Mapmakers' Outing;The Expedition to Yesterday|The Survey of the Walking Hills"],
    hunters: ["The {hfAdj} Hunt of {town}|{hfOwner:poss} Hunters of {town}|Hunters of {town}", "The Wyrm-Slayers of the High Court|The Griffin Hunters;The Hunters of the Hollow King|The Bone-Gatherers;The Dragon-Chasing Club|The Grumbling Troll Trappers;The Hunters of the Unseen Beast|The Hunt That Never Starts"],
  },
  powerFactions: {
    council: ["The {hfAdj} Council of {town}|Council of {town}|{hfOwner:poss} Court of {town}", "The High Council of the Star Throne|The Conclave of Elder Kings;The Council of Hollow Crowns|The Black Seat Council;The Council of Small Grievances|The Dumpling Assembly;The Council That Meets Next Year|The Seated Shadows"],
    faction: ["The {hfAdj} Faction of {town}|{hfMark} Banner of {town}|Faction of {town}", "The Sunfire Banner|The Phoenix Throne Faction;The Ashen Crown Faction|The Banner of Broken Oaths;The Lucky Clover Faction|The Merry Kingmakers;The Faction of the Unsigned|The Banner Without Colours"],
    secret: ["The {hfAdj} Cabal of {town}|{hfOwner:poss} Whisper in {town}|Cabal of {town}", "The Cabal of the Hidden Throne|The Silver Veil;The Cabal of the Hollow Hand|The Black Whisper;The Secret Society of Cake Lovers|The Cabal of Cheerful Plotters;The Cabal That Forgets Itself|The Whisper Behind the Mirror"],
  },
  supernaturalCourts: {
    fey: ["The {hfAdj} Court of {town}|Court of {town}|{hfOwner:poss} Gathering of {town}", "The Court of Everlasting Spring|The Starlit Queen's Court;The Thorn Court of Broken Promises|The Court of the Hidden Barrow;The Merry Gathering of Hearth Sprites|The Court of Giggling Moths;The Court That Dances Backward|The Court of Unremembered Names"],
    blood: ["The {hfAdj} Court of {town}|{hfOwner:poss} House of {town}|House of {town}", "The Crimson Throne of Night|The Elder House of the Dusk;The House of Red Dusk|The Court of the Pale Feast;The Garlic-Shy Gathering|The Court of Polite Fangs;The Court That Casts No Reflection|The House of Hourglass Blood"],
    pack: ["The {hfAdj} Pack of {town}|{hfOwner:poss} Hunt of {town}|Pack of {town}", "The Moon-Crowned Pack|The Moon-Silver Court;The Pack of the Hollow Moon|The Howling Dead Hunt;The Pack of Cheerful Pups|The Tail-Chasing Hunt;The Pack That Howls at Noon|The Hunt of Borrowed Teeth"],
  },
};

const names = (spec) => spec.split(";").flatMap((part, i) => part.split("|").map((p) => ({ p, f: "B", w: 1, t: [TONES[i]], s: ["FH"], sty: SC })));
const shapes = ([patterns, whole]) => [...patterns.split("|").map((p) => ({ p, f: "B", w: 6, s: ["FH"], ...(/\{town[}:]/.test(p) ? { self: false } : {}), sty: SC })), ...names(whole)];
const lists = Object.fromEntries(Object.entries(POOLS).map(([name, spec]) => [name, spec.split(";").flatMap((part, i) => part.split("|").map((w) => ({ w, ...(i > 0 ? { t: [TONES[i - 1]] } : {}), sty: SC })))]));

if (process.argv[1]?.endsWith("content-groups.mjs")) {
  const data = JSON.parse(readFileSync(new URL("../../packages/core/src/data/group-names.json", import.meta.url), "utf8"));
  const index = (module) => data.families.findIndex((f) => f.section === module);
  edit("group-names.json", (j) => {
    for (const [name, entries] of Object.entries(lists)) j.append(`lists/${name}`, entries);
    for (const [module, types] of Object.entries(GROUPS)) {
      const f = index(module);
      for (const [type, spec] of Object.entries(types)) j.append(`families/${f}/types/${data.families[f].types.findIndex((t) => t.key === type)}/shapes`, shapes(spec));
    }
  });
}
