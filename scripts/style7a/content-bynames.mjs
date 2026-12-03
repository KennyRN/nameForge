// Batch 7a-2, group 3, session 2b (bynames): high fantasy's own shared shapes and whole names for epithets, titles and family names. Three main kinds each; per kind three patterns
// and eight whole names (two per tone). The patterns read the four hf lists (copied into bynames.json → lists from content-land.mjs). Run: node scripts/style7a/content-bynames.mjs. Idempotent.
import { edit } from "./insert.mjs";
import { POOLS } from "./content-land.mjs";

const SC = ["high-fantasy"];
const TONES = ["grand", "grim", "light", "strange"];

/** [patterns, names] by kind; patterns split by "|", names "grand|..;grim|..;light|..;strange|..". */
export const BYNAMES = {
  epithets: {
    character: ["the {hfAdj}|of the {hfFolk}|{hfMark}-Hearted", "the Star-Crowned|the Unbowed;the Oathbreaker|the Hollow;the Merry|the Lucky-Fingered;the Twice-Born|the Backward"],
    deeds: ["the {hfMark}-Bearer|Warden of the {hfFolk}|the {hfAdj} Wayfarer", "the Dragon-Slayer|the Wyrm-Breaker;the Barrow-Robber|the Kingsbane;the Dumpling Thief|the Giant-Tickler;the Door-Walker|the Dream-Wright"],
    mystic: ["the {hfAdj} Seer|{hfMark}-Touched|Speaker to the {hfFolk}", "the High Seer|the Star-Reader;the Bone-Reader|the Corpse-Whisperer;the Tea-Leaf Prophet|the Giggling Oracle;the Moonless Mage|the Mirror-Speaker"],
  },
  titles: {
    rank: ["Archmage of the {hfFolk}|{hfAdj} Lord|Keeper of the {hfMark} Gate", "Archmage of the Starlit Tower|High Warden of the Elder Flame;Lord of the Hollow Barrow|Warden of the Last Gate;Chief Dumpling Wizard|Warden of the Lucky Teapot;Lord of the Unwritten Hours|Warden of the Moving Door"],
    office: ["Keeper of the {hfMark} Hoard|Master of the {hfAdj} Hall|Warden of the {hfFolk}", "Keeper of the Dragon Crown|Master of the Star Court;Warden of the Black Gibbet|Keeper of the Hollow Vault;Master of the Royal Teapot|Keeper of the Lucky Spoons;Keeper of the Lost Midnights|Master of the Clockless Court"],
    style: ["the {hfAdj} Majesty|Heir to the {hfMark} Throne|Voice of the {hfFolk}", "Light of the Eternal Dawn|Crowned by the Stars;Scourge of the Fallen Realms|Heir to Ashes;Beloved of the Court Jesters|Defender of the Last Biscuit;Sovereign of the Unmapped Lands|Voice of the Silent Sea"],
  },
  family: {
    patronymic: ["{hfMark}son|{hfMark}-Born|Child of the {hfFolk}", "Starborn|Crownson;Ashborn|Barrowson;Teapotson|Merryborn;Twiceborn|Mirrorson"],
    occupational: ["{hfMark}wright|{hfMark}smith|{hfMark}-Keeper", "Starforger|Crownsmith;Gravewright|Boneshaper;Cakewright|Kettlesmith;Dreamwright|Clockmender"],
    place: ["{hfMark}wood|{hfAdj}vale|{hfMark}hold", "Starfall|Crownhaven;Ashgrave|Hollowmoor;Merrywell|Bumbleford;Mirrorwater|Twice-Hill"],
  },
};

const lists = Object.fromEntries(Object.entries(POOLS).map(([name, spec]) => [name, spec.split(";").flatMap((part, i) => part.split("|").map((w) => ({ w, ...(i > 0 ? { t: [TONES[i - 1]] } : {}), sty: SC })))]));
const names = (spec) => spec.split(";").flatMap((part, i) => part.split("|").map((p) => ({ p, t: [TONES[i]] })));
/** An epithet or title shape: `kind`, a join for epithets. */
const shape = (kind, [patterns, whole], join) => [
  ...patterns.split("|").map((p) => ({ kind, p, ...(join ? { join: /^the /.test(p) ? "the" : "bare" } : {}), w: 6, f: "myth", s: ["FH"], sty: SC })),
  ...names(whole).map((e) => ({ kind, p: e.p, ...(join ? { join: /^the /.test(e.p) ? "the" : "bare" } : {}), w: 1, f: "fixed", t: e.t, s: ["FH"], sty: SC })),
];
/** A family form: no kind (the kind is the key). */
const form = ([patterns, whole]) => [
  ...patterns.split("|").map((p) => ({ p, l: "both", w: 6, f: "myth", s: ["FH"], sty: SC })),
  ...names(whole).map((e) => ({ p: e.p, l: "both", w: 1, f: "fixed", t: e.t, s: ["FH"], sty: SC })),
];

if (process.argv[1]?.endsWith("content-bynames.mjs")) {
  edit("bynames.json", (j) => {
    for (const [name, entries] of Object.entries(lists)) j.append(`lists/${name}`, entries);
    for (const [kind, spec] of Object.entries(BYNAMES.epithets)) j.append("epithets/shapes", shape(kind, spec, true));
    for (const [kind, spec] of Object.entries(BYNAMES.titles)) j.append("titles/shapes", shape(kind, spec, false));
    for (const [kind, spec] of Object.entries(BYNAMES.family)) j.append(`family/styleForms/${kind}`, form(spec));
  });
}

// ── Realms (session 2b): shapes by realm character, in realms.json → styleShapes; the four lists go into realms.json → lists ───────────────────────────────────────────────────
/** [patterns, names] by character; a pattern may use {form}; a whole name carries its form group `g` (crown unless stated) and the short form "same". */
export const REALMS = {
  territorial: ["The {hfAdj} {form} of {place}|{cultQual} {form} of the {hfFolk}|{hfOwner:poss} {form} of {place}", "The Dominion of the Elder Throne|The Starlit Crown;The Ashen Dominion|The Realm of Hollow Crowns;The Kingdom of Buttered Toast|The Realm of Tea and Thunder;The Kingdom Behind the Door|The Realm of Walking Hills"],
  religious: ["Holy {form} of {place}|The {hfAdj} Sanctuary of {place}|The {hfMark} See of {place}", "The Sacred Throne of the Dawn Flame|The Radiant See;The Ashen Theocracy|The Order-State of the Last Candle;The Cheerful Sanctuary|The Holy Bakery-State;The Silent See|The Church of the Unwritten Hour"],
  military: ["The {hfAdj} Marches of {place}|{hfOwner:poss} Warhost of {place}|The {hfMark} Banner-Lands of {place}", "The Dragon-Crown Legions|The Phoenix Marches;The Iron Wyrm Host|The Marches of Fallen Banners;The Jolly Marching Realm|The Dumpling Legions;The Host That Never Halts|The Marches of Sleeping Soldiers"],
};
const realmShapes = ([patterns, whole]) => [
  ...patterns.split("|").map((p) => ({ p, w: 6, short: "same", ...(p.includes("{form}") ? {} : { g: "crown" }), f: "myth", sty: SC })),
  ...names(whole).map((e) => ({ p: e.p, w: 1, short: "same", g: "crown", t: e.t, f: "fixed", sty: SC })),
];
if (process.argv[1]?.endsWith("content-bynames.mjs")) {
  edit("realms.json", (j) => {
    for (const [name, entries] of Object.entries(lists)) j.append(`lists/${name}`, entries);
    for (const [character, spec] of Object.entries(REALMS)) j.append(`styleShapes/${character}`, realmShapes(spec));
  });
}
