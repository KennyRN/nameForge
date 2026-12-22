// Brief 6d fixes §3: what the settlement names of the five cultures of batch 6d may not be when they stand as a place inside another name. No Obsidian imports.

export const SIX_D_TOWNS = new Set(["aztec", "maya", "andean", "polynesian", "american"]);
/** A settlement name that is a phrase ("On the Marsh", "Place of Amaranths", "Where the Deer Rises", "Crossing to Yaxun"): it names a place by itself, not inside "Stela of …". */
// Brief 8 §12 (5D): a town named for its side of a river ("South of the Yuan", "Sunny Bank of the Yi") is a phrase too: inside another name it reads "Stone of West of the Qi".
const PHRASE_TOWN = /^(?:On|In|At|Among|Where|Place of|Crossing to|Mouth of|Seat of|Beyond|Within|Beside|(?:North|South|East|West)(?:-(?:East|West))? of|(?:Shady|Sunny) (?:Side|Bank) of)\b/;
/** A phrase behind an owner ("Rostislav's Beyond the River") is a phrase too. */
const POSSESSED_PHRASE = /'s (?:On|In|At|Among|Where|Beyond|Within|Beside|Near|Behind|Above|Below|Under) /;
/** The 260-day calendar's day signs are calendar words, never settlement names. */
const DAY_SIGN_TOWN = /\b(?:Cipactli|Ehecatl|Calli|Cuetzpalin|Coatl|Miquiztli|Mazatl|Tochtli|Atl|Itzcuintli|Itzcuin|Ozomatli|Malinalli|Acatl|Ocelotl|Cuauhtli|Cozcacuauhtli|Ollin|Tecpatl|Quiahuitl|Xochitl|Matlactli|Imix|Akbal|Chikchan|Kimi|Manik|Lamat|Muluk|Chuwen|Kaban|Etznab|Kawak)\b/;
/**
 * The real gods by tradition, with the cultures each tradition is the own of. A culture's own gods may stand in its place names ("City of Hera" for Greek, "Thor's Grove" for Norse);
 * another culture's may not. A name that people or saints also bear (Brigid, Mary, Santiago) is not listed.
 */
const GOD_TRADITIONS: readonly { gods: string; own: readonly string[] }[] = [
  { gods: "Zeus|Hera|Athena|Artemis|Poseidon|Demeter|Hermes|Dionysus|Hephaestus|Ares|Aphrodite|Hades|Hestia|Persephone|Helios", own: ["greek", "greek-byzantine", "hellenistic"] },
  // Apollo was a god of both peoples.
  { gods: "Apollo", own: ["greek", "greek-byzantine", "hellenistic", "roman"] },
  { gods: "Jupiter|Juno|Mars|Venus|Minerva|Neptune|Mercury|Saturn|Janus|Diana|Vesta|Ceres|Bacchus|Vulcan|Sulis", own: ["roman"] },
  { gods: "Odin|Thor|Frey|Freyja|Frigg|Tyr|Njord|Ull|Balder|Heimdall|Loki", own: ["norse", "scandinavian"] },
  { gods: "Woden|Thunor|Tiw", own: ["anglo-saxon", "english"] },
  { gods: "Osiris|Isis|Horus|Anubis|Thoth|Amun|Ptah|Bastet|Sobek|Hathor|Sekhmet", own: ["egyptian"] },
];
const GOD_MATCHERS = GOD_TRADITIONS.map((t) => ({ re: new RegExp(`(?<![\\p{L}-])(?:${t.gods})(?![\\p{L}-])`, "u"), own: new Set(t.own) }));
export const foreignGod = (name: string, culture?: string): boolean => !!culture && GOD_MATCHERS.some((m) => !m.own.has(culture) && m.re.test(name));
/** A possessive settlement name ("Balam's Mountain") cannot take another possessive ("Balam's Mountain's Stone"). */
export const unfitTown = (name: string, culture?: string): boolean => foreignGod(name, culture) || faultyForm(name, culture);
const faultyForm = (name: string, culture?: string): boolean => PHRASE_TOWN.test(name) || DAY_SIGN_TOWN.test(name) || POSSESSED_PHRASE.test(name) || (!!culture && SIX_D_TOWNS.has(culture) && /'s\b/.test(name));
/** Brief 6d fixes §3: a deity title of the collective kind ("They Who Walk Beneath", "the Five Who Speak Twice") is never the owner of a place: the owner is a person or a place. */
export const collectiveTitle = (title: string): boolean => /^(?:They|Those|He|She) Who\b|^the [A-Za-z]+ Who\b/i.test(title.trim());

export const hashText = (t: string): number => {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619) >>> 0;
  return h;
};
/** A town that would read badly inside another name is replaced by one of the culture's fit towns, chosen by the name itself, so that no draw of the batch's stream moves. */
const GENERIC_WORD = /\b(?:Town|City|Village|Settlement|Camp|Way|Road|Street|Lane|Quarter|District|Square|Market|Bridge|Gate|Hill|House|Houses)\b/;
export function fitFor(name: string, pool: readonly string[], culture?: string, replace = false): string {
  if (!replace && !unfitTown(name, culture)) return name;
  // A replacement is never itself a phrase of any kind ("Under the Kola Tree"), wider than what counts as a fault in a drawn name.
  // Another culture's god is no part of the choice below, so that an earlier repair keeps its replacement; a choice that holds one gives way to the next.
  const fit = pool.filter((n) => !faultyForm(n, culture) && !n.includes("[") && !/(?:^|'s )(?:Under|Above|Below|Behind|Near|By|Beyond|Within|Beside) /i.test(n));
  // A replacement of one or two plain words repeats no word of the name it goes into, so the name is not refused and drawn again.
  const plain = fit.filter((n) => n.split(" ").length <= 2 && !GENERIC_WORD.test(n));
  const from = plain.length >= 5 ? plain : fit;
  for (let k = 0; k < from.length; k++) {
    const choice = from[(hashText(name) + k) % from.length];
    if (!foreignGod(choice, culture)) return choice;
  }
  return name;
}

/**
 * A culture's town list, as it stood when its faults were first mended: the five cultures of batch 6d had the unfit towns taken out of their lists (so their draws index the shorter list), and
 * every other culture's list is whole. Keeping each list as it was means that a repair changes only a name that had a fault; whatever is still drawn unfit is replaced by `fitFor`, for every culture.
 */
export function townList(names: readonly string[], culture: string): string[] {
  const all = names.filter((n) => !n.includes("["));
  if (!SIX_D_TOWNS.has(culture)) return all;
  const fit = names.filter((n) => !unfitTown(n, culture) && !n.includes("["));
  return fit.length >= 20 ? fit : all;
}
