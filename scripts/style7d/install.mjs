// Batch 7d: writes the four present-day and near-future styles into the tables: contemporary fantasy, dieselpunk, cyberpunk and post-apocalyptic. Each style's words and whole names are
// in its own file beside this one; the patterns, which are the same sentence shapes with the style's own nouns, are here. Every entry is tagged with its style and belongs to no culture.
// Run: node scripts/style7d/install.mjs, then npm run tables. Idempotent.
import { readFileSync } from "node:fs";
import { edit } from "../style7a/insert.mjs";
import { TONES, whole } from "../style7b/pools.mjs";
import contemporary from "./contemporary-fantasy.mjs";
import dieselpunk from "./dieselpunk.mjs";
import cyberpunk from "./cyberpunk.mjs";
import postApocalyptic from "./post-apocalyptic.mjs";

export const STYLES = [contemporary, dieselpunk, cyberpunk, postApocalyptic];

/** The file that holds each land module's shapes. */
const FILES = {
  "wilds.json": ["mountainNames", "forestNames", "desertNames", "moorNames", "wetlandNames", "grasslandNames"],
  "places.json": ["lands", "farmland", "hillsValleys", "riversInland"],
  "waters.json": ["seasLakes", "coastsIslands", "seaCharts"],
};
const LAND_NOUNS = {
  mountainNames: { peak: "Peak", range: "Mountains", ridge: "Ridge" },
  forestNames: { forest: "Forest", grove: "Grove", clearing: "Clearing" },
  desertNames: { desert: "Desert", dune: "Dunes", rock: "Rock" },
  moorNames: { moor: "Moor", hill: "Hill", stone: "Stone" },
  wetlandNames: { marsh: "Marsh", bog: "Bog", isle: "Islet" },
  grasslandNames: { plain: "Plain", down: "Downs", meadow: "Meadow" },
  lands: { country: "Lands", shire: "District", parish: "Township" },
  farmland: { field: "Field", enclosure: "Paddock", farm: "Farm" },
  hillsValleys: { hill: "Hill", ridge: "Ridge", valley: "Valley" },
  riversInland: { stream: "River", lake: "Lake", falls: "Falls" },
  seasLakes: { sea: "Sea", bay: "Bay", inlet: "Inlet" },
  coastsIslands: { cove: "Cove", headland: "Point", island: "Island" },
  seaCharts: { reef: "Reef", bank: "Bank", channel: "Channel" },
};
/** Modules with few patterns of their own: there the culture-bearing patterns weigh twice as much, or every culture's list would read alike. */
const HEAVY = new Set(["routeNames", "sacred", "streets", "buildings", "monuments", "deities", "calendar", "sky"]);

/**
 * A kind's patterns, shared words first and then those that carry the culture's own ("shared|shared;own|own"). `{Adj}`, `{Owner}`, `{Folk}`, `{Mark}` and `{Word}` stand for the style's
 * lists, and `<name>` for one of its nouns.
 */
const PATTERNS = {
  routeNames: {
    road: "The {Adj} <road>|{Mark} <road>|<road> of the {Folk}|{Owner:poss} <road>;The {town} {Mark} <road>|{person:poss} {Mark} <road>|The {Adj} <road> to {town}",
    trade: "The {Adj} <trade>|{Mark} <trade>|{Owner:poss} <trade2>|<trade2> of the {Folk};The {town} {Mark} <trade2>|{person:poss} {Mark} <trade>|The {Adj} <trade> to {town}",
    pilgrim: "The {Adj} <pilgrim>|{Mark} <pilgrim>|<pilgrim> of the {Folk}|{Owner:poss} <pilgrim>;The {town} {Mark} <pilgrim>|{person:poss} {Mark} <pilgrim>|The {Adj} <pilgrim> to {town}",
    // Seven modern British routes in ten are motor roads or railways, beside the brief's three main kinds.
    motor: "The {Adj} <motor>|{Mark} <motor>|<motor> of the {Folk}|{Owner:poss} <motor>;The {town} {Mark} <motor>|{person:poss} {Mark} <motor>|The {Adj} <motor> to {town}",
    rail: "The {Adj} <rail>|{Mark} <rail>|<rail> of the {Folk}|{Owner:poss} <rail>;The {town} {Mark} <rail>|{person:poss} {Mark} <rail>|The {Adj} <rail> to {town}",
  },
  sacred: {
    place: "the {Adj} <temple>|<temple> of the {Folk}|{Owner:poss} <shrine>|the {Mark} <shrine>;the {Adj} {sacredLand} of the {animal}|the {Mark} <temple> of the {animal}|the {animal} Chapel of the {Folk}|the {Mark} <shrine> of {domainWord}|the {animal} <shrine> of the {Mark}|the {Adj} {animal} <temple>",
  },
  streets: {
    streets: "The {Adj} <street>|{Mark} <street>|{Owner:poss} <row>|<street> of the {Folk};{founder} {Mark} <street>|{founder:poss} {Mark} <row>",
    squares: "The {Adj} <square>|{Mark} <square>|{Owner:poss} <yard>|<square> of the {Folk};{founder} {Mark} <square>|{founder:poss} {Mark} <yard>",
    districts: "The {Adj} <quarter>|{Mark} <ward>|<quarter> of the {Folk}|{Owner:poss} <ward>;{founder} {Mark} <quarter>|{founder:poss} {Mark} <ward>",
  },
  inns: {
    inn: "the {Adj} <inn>|the {Owner:poss} Rest|the {Mark} <inn>|the <inn> of the {Folk};{owner:poss} {Mark} <inn>|the {Mark} and {creature}|the {Adj} {creature}",
    tavern: "the {Adj} Tankard|the {Owner:poss} Arms|the {Mark} <tavern>|the <tavern> of the {Folk};{owner:poss} {Mark} <tavern>|the {Adj} {creature} <tavern>|the {creature} and {Mark}",
    eating: "the {Adj} <eating>|the {Owner:poss} Table|the {Mark} <eating2>|the <eating2> of the {Folk};{owner:poss} {Mark} <eating>|the {Adj} {creature} <eating>|{owner:poss} {Adj} <eating2>",
  },
  buildings: {
    defence: "The {Adj} <fort>|{Mark} <battery>|{Owner:poss} <fort>|<fort> of the {Folk};{founder:poss} {Mark} <battery>|the {Adj} <fort> of {town}|the {town} {Mark} <fort>",
    residence: "The {Adj} <house>|{Mark} <house>|{Owner:poss} <house2>|<house2> of the {Folk};{founder:poss} {Mark} <house>|the {Adj} <house> of {town}|the {town} {Mark} <house2>",
    civic: "The {Adj} <civic>|{Mark} <hall>|{Owner:poss} <civic>|<hall> of the {Folk};{founder:poss} {Mark} <hall>|the {Adj} <hall> of {town}|the {town} {Mark} <civic>",
  },
  monuments: {
    statue: "The {Adj} <colossus>|{Owner:poss} <colossus>|<colossus> of the {Owner}|{Mark} <colossus>;<colossus> of {founder} the {Owner}|{founder:poss} {Mark} <colossus>|the {Adj} <colossus> of {town}",
    stone: "The {Adj} <column>|{Mark} <stone>|<stone> of the {Folk}|{Owner:poss} <column>;{founder:poss} {Mark} <stone>|the {Adj} <column> of {town}|the {town} {Mark} <stone>",
    tomb: "The {Adj} <tomb>|{Owner:poss} <tomb>|{Mark} <vault>|<tomb> of the {Folk};{founder:poss} {Mark} <tomb>|the {Adj} <tomb> of {town}|the {town} {Mark} <vault>",
  },
  events: {
    war: "The War of the {Folk}|The {Mark} War|{Owner:poss} War|The {Adj} War;the {place} {Mark} War|the {figure:poss} {Mark} War",
    battle: "The Battle of the {Mark} <works>|The {Adj} Stand|{Owner:poss} Charge|The Fall of the {Folk};the Battle of the {place} <works>|the {Adj} Siege of {place}",
    era: "The Age of the {Folk}|The {Adj} Age|The {Mark} <years>|{Owner:poss} Peace;the {Adj} <years> of {place}|the {place} {Mark} <years>",
  },
  money: {
    coin: "{Adj} <coin>|{Mark} <coin>|{Owner:poss} <coin>|{Mark} Piece;{town} {Mark} <coin>|{Adj} {coinWord} of {town}|{Mark} {coinWord}",
    paper: "{Adj} <bond>|{Mark} <bond>|<bond> of the {Folk}|{Owner:poss} Note;{town} {Mark} <bond>|{Adj} <bond> of {town}|{Mark} {paperWord} of {town}",
    currency: "The {Adj} Standard|The {Mark} <coin>|Coinage of the {Folk}|The {Mark} Standard;the {town} <standard>|the {Mark} {unitWord}|the {Adj} {town} {unitWord}",
  },
  deities: {
    deity: "the {Adj} One|Keeper of the {Folk}|the {Mark}-Crowned|the {Adj} Mother;the {Adj} {figure} of {domainWord}|{figure} of the {Mark}|the {animal} of the {Folk}|the {Adj} {animal}|the {animal} of the {Mark}|the {Mark} {figure}",
    pantheon: "the {Adj} Pantheon|the Powers of the {Folk}|the {Mark} <court>|the {Adj} Host;the {Adj} Powers of {domainWord}|the {animal} Powers of the {Folk}|the {Adj} {animal} Host|the {animal} <court> of the {Mark}",
  },
  calendar: {
    month: "The {Adj} Month|Month of the {Mark}|Month of the {Folk}|{Owner:poss} Month;the {Adj} {crop} Month|{tree} Month of the {Folk}|{crop} Moon of the {Folk}|the {Adj} {tree} Month|{crop} Month of the {Mark}|{tree} Moon of the {Mark}",
    day: "The {Adj} Day|{Mark} Day|Day of the {Folk}|{Owner:poss} Day;{god:poss} {Mark} Day|{town} {Mark} Day|{tree} Day of the {Folk}|{crop} Day of the {Folk}",
    festival: "<fair> of the {Folk}|The {Mark} <fair>|The {Adj} Festival|{Owner:poss} <fair>;{town} {Mark} <fair>|the {Adj} {crop} Festival|{god:poss} {Mark} Feast",
  },
  sky: {
    constellation: "the {Adj} Crown|the {Owner}|the {Folk}|the {Mark} Throne;the {Adj} {beast}|the {beast} of the {Folk}|the {Mark} and the {beast}|the {Mark} {beast}|the {beast} of the {Mark}",
    light: "the {Adj} Star|{Owner:poss} Lantern|the {Mark} Light|the Lamp of the {Folk};{god:poss} {Mark}|the {Mark} {beast}|the {Adj} Eye of the {beast}|the {beast} and the {Mark}",
  },
  arms: {
    sword: "{hero:poss} {Adj} Blade|{hero:poss} {Mark} Sword|Sword of the {Folk}|The {Mark} Blade",
    axe: "{hero:poss} {Adj} Axe|{hero:poss} {Mark} Axe|Axe of the {Folk}|The {Mark} Cleaver",
    bow: "{hero:poss} {Adj} Bow|{hero:poss} {Mark} Crossbow|Bow of the {Folk}|The {Mark} Bow",
    gun: "{hero:poss} {Mark} {object}|{object} of the {Folk}|{hero:poss} {Adj} {object}|The {Mark} {object}",
    knife: "{hero:poss} {Mark} Knife|The {Adj} Dagger|{hero:poss} {Adj} Dagger|Knife of the {Folk}",
    armour: "{hero:poss} {Mark} Helm|The {Adj} Armour|Armour of the {Folk}|{hero:poss} {Adj} Plate",
  },
  treasure: {
    crown: "Crown of the {Folk}|The {Adj} Crown of {town}|{ruler:poss} {Mark} Crown|The {Mark} Coronet",
    ring: "Ring of the {Folk}|The {Adj} Ring of {town}|{ruler:poss} {Mark} Ring|The {Mark} Signet",
    jewel: "{Adj} Jewel of {town}|{ruler:poss} {Mark} Gem|Jewel of the {Folk}|The {Mark} Diamond",
  },
  book: {
    chronicle: "Annals of the {Folk}|The {Adj} Chronicle of {town}|{ruler:poss} {Mark} Chronicle|The {Mark} Annals",
    lore: "Lore of the {Folk}|The {Adj} Manual of {town}|{hero:poss} {Mark} Notebooks|The {Mark} Handbook",
    grimoire: "Codex of the {Folk}|The {Adj} Grimoire of {town}|{hero:poss} {Mark} Codex|The {Mark} Grimoire",
  },
};
/** On a future route {town} is mostly a star, which no culture owns, so cyberpunk's own roads take the culture's people (as batch 7b's do). */
const FUTURE_ROUTES = Object.fromEntries(["road", "trade", "pilgrim", "motor", "rail"].map((k) => [k, `{person:poss} {Mark} <${k}>|{person:poss} {Adj} <${k}>|The {person} {Mark} <${k}>`]));
const BYNAMES = {
  epithets: { character: "the {Adj}|of the {Folk}|{Word}-Hearted", deeds: "the {Word}-Breaker|Bane of the {Folk}|the {Adj} Traveller", mystic: "the {Adj} Seer|{Word}-Touched|Voice of the {Folk}" },
  titles: { rank: "Marshal of the {Folk}|{Adj} Commander|Captain of the {Mark} Guard", office: "Keeper of the {Mark} Seal|Envoy to the {Folk}|Inspector of {Adj} Works", style: "the {Adj} Excellency|Heir to the {Mark} Fortune|Patron of the {Folk}" },
  family: { patronymic: "{Word}son|{Word}-Born|Child of the {Folk}", occupational: "{Word}wright|{Word}man|{Word}smith", place: "{Word}ton|{Word}field|{Word}side" },
};
const REALMS = {
  territorial: "The {Adj} {form} of {place}|{form} of the {Folk}|The {Mark} {form} of {place}",
  religious: "The {Adj} See of {place}|The {Mark} Theocracy of {place}|Holy {form} of the {Folk}",
  military: "The {Adj} Protectorate of {place}|{Owner:poss} Command of {place}|The {Mark} Marches of {place}",
  merchant: "The {Adj} Trading Republic of {place}|{Owner:poss} Free Port of {place}|The {Mark} League of {place}",
  corporate: "The {Adj} Company Lands of {place}|{Owner:poss} Concession of {place}|The {Mark} Company of {place}",
};
const COURTS = {
  fey: "The {Adj} Court of {town}|{Owner:poss} Fair Folk of {town}|{Mark} Court of {town}",
  blood: "The {Adj} House of {town}|{Owner:poss} Bloodline of {town}|{Mark} House of {town}",
  pack: "The {Adj} Pack of {town}|{Owner:poss} Pack of {town}|{Mark} Howlers of {town}",
};

/** A style's pool as entries: words "plain;grand;grim;light;strange". */
const entries = (style, spec) => spec.split(";").flatMap((p, i) => p.split("|").map((w) => ({ w, ...(i > 0 ? { t: [TONES[i - 1]] } : {}), sty: [style] })));
const townShape = (p) => /\{town[}:]/.test(p);

function writer(s) {
  const sty = [s.style];
  const fill = (spec) => spec.replace(/\{(Adj|Owner|Folk|Mark|Word)\b/g, `{${s.prefix}$1`).replace(/<(\w+)>/g, (_m, n) => { if (!s.nouns[n]) throw new Error(`${s.style}: no noun ${n}`); return s.nouns[n]; });
  const list = (spec) => (spec ? fill(spec).split("|") : []);
  const pools = (names) => Object.fromEntries(names.map((n) => [`${s.prefix}${n}`, entries(s.style, s.pools[n])]));
  /** A kind's shared patterns, weight 6; those with the culture's own words, 8 or 16; and its whole names, 1. */
  const kind = (module, name, names, own = {}) => {
    const [shared, townCarried] = PATTERNS[module][name].split(";").map(list);
    const carried = module === "routeNames" && s.setting === "CP" ? list(FUTURE_ROUTES[name]) : townCarried;
    return [
      ...shared.map((p) => ({ p, w: 6, f: "myth" })),
      ...(carried ?? []).map((p) => ({ p, w: HEAVY.has(module) ? 16 : 8, f: "myth", ...(own.self !== undefined && townShape(p) ? { self: own.self } : {}) })),
      ...whole(names).map((e) => ({ p: e.p, w: 1, f: "fixed", t: e.t })),
    ];
  };
  const land = (module, name, names) => {
    const N = LAND_NOUNS[module][name];
    const own = `${s.land.replace("N", N)}|{person:poss} {Mark} ${N}|The {Adj} ${N} of {town}`;
    return [
      ...list(`The {Adj} ${N}|{Mark} ${N}|{Owner:poss} ${N}|${N} of the {Folk}`).map((p) => ({ p, w: 6, f: "myth" })),
      ...list(own).map((p) => ({ p, w: 8, f: "myth", ...(/ of \{/.test(p) ? { of: true } : {}) })),
      ...whole(names).map((e) => ({ p: e.p, w: 1, f: "fixed", t: e.t })),
    ].map((e) => ({ ...e, sty }));
  };
  const S = [s.setting];
  const group = (patterns, names) => [
    ...list(patterns).map((p) => ({ p, f: "B", w: 6, s: S, ...(townShape(p) ? { self: false } : {}), sty })),
    ...whole(names).map((e) => ({ p: e.p, f: "B", w: 1, t: e.t, s: S, sty })),
  ];
  const groupPatterns = (type) => {
    if (COURTS[type]) return COURTS[type];
    const [a, b, c] = s.types[type].split("|");
    return `The {Adj} ${a} of {town}|{Owner:poss} ${b} of {town}|{Mark} ${c} of {town}`;
  };
  const byname = (name, patterns, names, joined) => {
    const join = (p) => (joined ? { join: /^the /.test(p) ? "the" : "bare" } : {});
    return [
      ...list(patterns).map((p) => ({ kind: name, p, ...join(p), w: 6, f: "myth", s: S, sty })),
      ...whole(names).map((e) => ({ kind: name, p: e.p, ...join(e.p), w: 1, f: "fixed", t: e.t, s: S, sty })),
    ];
  };
  const family = (patterns, names) => [
    ...list(patterns).map((p) => ({ p, l: "both", w: 6, f: "myth", s: S, sty })),
    ...whole(names).map((e) => ({ p: e.p, l: "both", w: 1, f: "fixed", t: e.t, s: S, sty })),
  ];
  const realm = (patterns, names) => [
    ...list(patterns).map((p) => ({ p, w: 6, short: "same", ...(p.includes("{form}") ? {} : { g: "admin" }), f: "myth", sty })),
    ...whole(names).map((e) => ({ p: e.p, w: 1, short: "same", g: "admin", t: e.t, f: "fixed", sty })),
  ];
  return { sty, pools, kind, land, group, groupPatterns, byname, family, realm };
}

const landFile = (module) => Object.keys(FILES).find((f) => FILES[f].includes(module));

const PLACE = ["Adj", "Owner", "Folk", "Mark"];

if (process.argv[1]?.endsWith("install.mjs")) {
  for (const s of STYLES) {
    const k = writer(s);
    const own = (module, name, names, extra = {}, opts = {}) => k.kind(module, name, names, opts).map((e) => ({ ...e, ...extra, sty: k.sty }));
    const each = (o, f) => Object.entries(o ?? {}).forEach(([name, names]) => f(name, names));
    edit("settlement-vocab.json", (j) => each(k.pools(PLACE), (n, list) => j.pool(n, list)));
    for (const [module, kinds] of Object.entries(s.land_names)) {
      if (module === "routeNames") continue;
      edit(landFile(module), (j) => each(kinds, (name, names) => j.append(`shapes/${module}/${name}`, k.land(module, name, names))));
    }
    edit("route-names.json", (j) => each(s.land_names.routeNames, (name, names) => j.append(`shapes/${name}`, own("routeNames", name, names, {}, { self: false }))));
    edit("deity-names.json", (j) => {
      const [shared, carried] = PATTERNS.sacred.place.split(";");
      const base = { kind: "place", form: "L2" };
      const fill = (spec) => spec.replace(/\{(Adj|Owner|Folk|Mark)\b/g, `{${s.prefix}$1`).replace(/<(\w+)>/g, (_m, n) => s.nouns[n]).split("|");
      j.append("shapes", [
        ...fill(shared).map((p) => ({ p, w: 14, ...base, sty: k.sty })),
        ...fill(carried).map((p) => ({ p, w: 18, ...base, sty: k.sty })),
        ...whole(s.sacred).map((e) => ({ p: e.p, w: 2, ...base, f: "fixed", t: e.t, sty: k.sty })),
      ]);
      each(s.rest.deityNames, (name, names) => j.append("shapes", own("deities", name, names, { kind: name, form: "era" })));
    });
    edit("street-names.json", (j) => {
      j.append("streets", own("streets", "streets", s.urban.streets.streets));
      j.append("squares", own("streets", "squares", s.urban.streets.squares));
      j.append("fantasyDistricts", own("streets", "districts", s.urban.streets.districts));
    });
    edit("inn-names.json", (j) => each(s.urban.inns, (name, names) => j.append("fantastic", own("inns", name, names, { kinds: [name], house: false }))));
    for (const module of ["buildings", "monuments"]) edit(module === "buildings" ? "building-names.json" : "monument-names.json", (j) => each(s.urban[module], (name, names) => j.append(`kindShapes/${name}`, own(module, name, names, {}, { self: true }))));
    const data = JSON.parse(readFileSync(new URL("../../packages/core/src/data/group-names.json", import.meta.url), "utf8"));
    edit("group-names.json", (j) => {
      each(k.pools(PLACE), (n, list) => j.list(n, list));
      for (const [module, types] of Object.entries(s.groups)) {
        const f = data.families.findIndex((x) => x.section === module);
        each(types, (type, names) => j.append(`families/${f}/types/${data.families[f].types.findIndex((t) => t.key === type)}/shapes`, k.group(k.groupPatterns(type), names)));
      }
    });
    edit("bynames.json", (j) => {
      each(k.pools([...PLACE, "Word"]), (n, list) => j.list(n, list));
      each(s.bynames.epithets, (name, names) => j.append("epithets/shapes", k.byname(name, BYNAMES.epithets[name], names, true)));
      each(s.bynames.titles, (name, names) => j.append("titles/shapes", k.byname(name, BYNAMES.titles[name], names, false)));
      each(s.bynames.family, (name, names) => j.append(`family/styleForms/${name}`, k.family(BYNAMES.family[name], names)));
    });
    edit("realms.json", (j) => {
      each(k.pools(PLACE), (n, list) => j.list(n, list));
      each(s.realms, (name, names) => {
        j.array("styleShapes", name);
        j.append(`styleShapes/${name}`, k.realm(REALMS[name], names));
      });
    });
    edit("event-names.json", (j) => each(s.rest.eventNames, (name, names) => j.append("shapes", own("events", name, names, { kind: name }))));
    edit("money-names.json", (j) => each(s.rest.moneyNames, (name, names) => j.append("shapes", own("money", name, names, { kind: name }))));
    edit("time-sky.json", (j) => {
      for (const [m, module] of [["calendarNames", "calendar"], ["skyNames", "sky"]]) each(s.rest[m], (name, names) => j.append("shapes", own(module, name, names, { k: name })));
    });
    edit("named-things.json", (j) => {
      for (const [m, module] of [["armsNames", "arms"], ["treasureNames", "treasure"], ["bookNames", "book"]]) {
        each(s.rest[m], (name, names) => {
          // The newspapers are written by papers.mjs.
          if (name === "paper") return;
          j.append("shapes", k.kind(module, name, names).map(({ p, ...e }) => ({ m: module, fam: "plain", ...e, p: [p], k: [name], e: "all", sty: k.sty })));
        });
      }
    });
  }
}
