// Brief 6d fixes §3: mends the grammar faults of a finished name that no word list can prevent. Pure; no Obsidian imports.
//
// Two singular possessives side by side turn the outer one into "of", so the owner stays ("Amadou's Camp's Sacred Grove" is "Sacred Grove of Amadou's Camp"); a plural noun takes an apostrophe alone
// ("Gate of Olives'"); a stray hyphen between a noun and a form of government ("Hanse-League") becomes a space; a singular deity title takes no article ("of the She Who Remembers").

import PEOPLE from "./data/people.json";

/**
 * §17: the plural nouns that end a place name ("Eight Passes") or stand as an owner ("the Peasants"): they take an apostrophe alone. A word that is also a person's surname ("Wells's Croft",
 * "Mills's Spear") keeps 's unless "the" or "of" shows it is the noun.
 */
const PLURAL_NOUNS = "Ancestors|Baboons|Bats|Books|Chicks|Chiefs|Clouds|Councils|Crossroads|Eagles|Embers|Emperors|Farmers|Fathers|Fields|Founders|Gallows|Gods|Herbs|Herders|Herds|Hummingbirds|Jarls|Kings|Lands|Letters|Lords|Masks|Orchards|Origins|Passes|Peasants|Pilgrims|Rains|Railways|Rapids|Reeds|Regiments|Sages|Saints|Seasons|Settlers|Shrines|Stars|Storms|Tapirs|Thresholds|Tides|Towns|Voyages|Wars|Waters|Weavers|Wells";
/** Given names, which stay singular whatever they end in ("the Blessed Agnes's Bridge"). */
const PERSON_NAMES = new Set(
  Object.values((PEOPLE as unknown as { cultures: Record<string, Record<string, Record<string, unknown>>> }).cultures).flatMap((periods) =>
    Object.values(periods).flatMap((t) => ["male", "female", "regnalMale", "regnalFemale", "holy", "surnames"].flatMap((k) => (Array.isArray(t[k]) ? (t[k] as unknown[]).map((e) => (Array.isArray(e) ? String(e[0]) : String(e))) : []))),
  ),
);
const SURNAMES = new Set(
  Object.values((PEOPLE as unknown as { cultures: Record<string, Record<string, { surnames?: [string][] }>> }).cultures).flatMap((periods) => Object.values(periods).flatMap((t) => (t.surnames ?? []).map((e) => e[0]))),
);
/** Each plural noun given 's, with the apostrophe alone; a surname spelt like one keeps it. */
export const pluralApostrophes = (text: string): string => text.replace(pluralGivenS, (m, lead: string | undefined, noun: string) => (!lead && SURNAMES.has(noun) ? m : `${lead ?? ""}${noun}'`));
/** A plural noun given 's. */
export const PLURAL_GIVEN_S = new RegExp(`\\b(?:${PLURAL_NOUNS})'s(?![\\p{L}])`, "u");
const pluralGivenS = new RegExp(`(\\b(?:the|of) (?:[\\p{Lu}][\\p{L}-]* )*?)?\\b(${PLURAL_NOUNS})'s(?![\\p{L}])`, "gu");

const SMALL = new Set(["a", "an", "of", "the", "and", "to", "from", "in", "at", "by", "on", "for"]);
const POSSESSIVE_SURNAMES = new Set(["Davies", "Alves", "Goncalves", "Gonçalves", "Menzies", "Vries", "Reeves", "Graves", "Eaves", "Hodges", "Mathies", "Ives", "Moves"]);

const OUTER = /^[A-Z][A-Za-z-]*(?:'s|s')$/;
/** The words that end the thing owned: what follows them stays after the new "of" phrase. */
const ENDS_HEAD = new Set([...SMALL, "near", "above", "below", "beyond", "behind", "under", "over", "off", "past", "upon", "with"]);

/** "A's B's C" becomes "C of A's B": the outer possessive turns into "of". A bracket label ("[holy person]'s") is one word. */
function outerToOf(text: string): string {
  let words: string[] = text.match(/\[[^\]]*\]\S*|\S+/g) ?? [];
  for (let pass = 0; pass < 3; pass++) {
    const i = words.findIndex((w, k) => possessiveWord(w) && k + 2 < words.length && possessiveWord(words[k + 1]) && OUTER.test(words[k + 1]) && !ENDS_HEAD.has(words[k + 2].toLowerCase()));
    if (i < 0) break;
    let from = i;
    while (from > 0 && !SMALL.has(words[from - 1].toLowerCase()) && /^(?:\[|[A-Z])/.test(words[from - 1])) from--;
    let end = i + 2;
    while (end < words.length && !ENDS_HEAD.has(words[end].toLowerCase())) end++;
    const outer = words[i + 1];
    const owned = words.slice(i + 2, end);
    words = [...words.slice(0, from), ...owned, "of", ...words.slice(from, i + 1), outer.endsWith("'s") ? outer.slice(0, -2) : outer.slice(0, -1), ...words.slice(end)];
  }
  return words.join(" ");
}

/** The words a name may really say twice (Bora Bora, Pago Pago, Wagga Wagga, Chan Chan, Chitty Chitty Bang Bang). */
const SAID_TWICE = new Set(["bora", "pago", "wagga", "walla", "chan", "chitty", "bang", "baden"]);
/** A word a shape and its fill both brought ("Saint Saint Basil", "the the", "House House of Sinclair", "the Valley Valley-Men") is said once. */
const sayOnce = (text: string): string => text.replace(/(?<![\p{L}\p{N}'’-])(\p{L}+) (\1)(?![\p{L}\p{N}'’])/giu, (m, first: string, second: string) => (SAID_TWICE.has(first.toLowerCase()) ? m : /^\p{Lu}/u.test(first) ? first : second));

/** The words that join one phrase to another, in either case ("Skiers' Mountain Above Hamid's Halt" is two phrases); two possessives with none of them between are stacked in one phrase. */
const JOINERS = ["of", "and", "to", "from", "in", "at", "by", "on", "for", "near", "above", "below", "beyond", "behind", "under", "over", "off", "past", "upon", "with", "within"].flatMap((w) => [w, w[0].toUpperCase() + w.slice(1)]).join("|");
/** Plurals that take 's: "Fishermen's", "Blue Men's", "Fair Folk's". */
const PLURAL_BEFORE_S = "\\b(?:[Mm]en|[Ww]omen|[Cc]hildren|[Pp]eople|[Ff]olk)|(?:[Ff]isher|[Cc]rafts|[Tt]rades|[Hh]erds|[Bb]oat|[Bb]ow|[Ss]word|[Ss]pear|[Hh]orse|[Cc]lans|[Tt]owns|[Kk]ins)(?:wo)?men";
/** People's names that end in s take the apostrophe alone and are singular ("Claes' Harbour", "Jacques' Clearing"): no plural mark. */
const NAMES_IN_S = [...new Set(JSON.stringify([(PEOPLE as unknown as { cultures: unknown }).cultures, (PEOPLE as unknown as { saints: { lists: unknown; colonialBase: unknown } }).saints.lists]).match(/(?<=")\p{Lu}[\p{L}-]*s(?=")/gu) ?? [])].join("|");
/** The mark of a singular possessive: 's, unless on such a plural; or the apostrophe alone on a person's name that ends in s. A plural possessive ("Pilgrims'") is not one. */
const SINGULAR = `(?:(?<!(?:${PLURAL_BEFORE_S}))'s|(?<=(?<![\\p{L}-])(?:${NAMES_IN_S}))'(?![\\p{L}]))`;
/** Two singular possessives in one phrase, the second followed by what it owns. The grammar test and scripts/checks/sweep.ts use the same pattern. */
export const STACKED_POSSESSIVES = new RegExp(`${SINGULAR} (?:(?!(?:${JOINERS})\\b)[^\\s,;:()]+ )*?(?!(?:${JOINERS})\\b)[\\p{L}-]+${SINGULAR} (?!(?:${JOINERS}|the)\\b)`, "u");
/** The mark of a plural possessive: "Pilgrims'", "Fishermen's". */
const PLURAL = `(?:(?<!(?<![\\p{L}-])(?:${NAMES_IN_S}))(?<=s)'(?![\\p{L}])|(?<=${PLURAL_BEFORE_S})'s)`;
/** §16: three more faults, mended below; scripts/checks/sweep.ts and packages/core/tests/nameShapes.test.ts look for them with these patterns. */
/** A name that ends on a possessive owns nothing ("Shrine of the Hermit's"). An owner alone, "Old" or not, is a house's name and stands ("Old Skuli's"). */
export const UNFINISHED_POSSESSIVE = new RegExp(`^(?!(?:The )?(?:(?:Old|Young) )?[\\p{L}-]+['’]s$).*(?:${SINGULAR}|${PLURAL})(?=(?: \\([^()]*\\))?$)`, "u");
/** The prepositions that open a phrase name ("Near the Woods", "Under the Tamarind Tree"). */
const SPATIAL = "(?:Near|Under|Below|Above|Behind|Beyond|Beside|Within|Among)";
/** A phrase name set inside another name: after a joining word ("Stone of Near the Woods"), or with its owner before what the name is ("Yaroslav's Beyond the Marsh Spring"). */
export const PHRASE_IN_NAME = new RegExp(`\\b(?:of|to|from|at|by|for|and)(?: the)? ${SPATIAL} (?:the|a) |\\b(?:Near|of) [\\p{L}-]+'s ${SPATIAL} the |[\\p{L}-]+'s ${SPATIAL} the [\\p{L}-]+ (?=\\p{Lu})`, "u");
/** A plural possessive in front of a singular one in one phrase ("Pilgrims' Saint's Way"); an owner in front of a plural possessive name stands ("Elvira's Pilgrims' Lodge"). */
export const PLURAL_THEN_SINGULAR = new RegExp(`(?<![^ ])[\\p{L}-]+${PLURAL} (?=(?:(?!(?:${JOINERS}|the)\\b)[^\\s,;:()]+ )*?(?!(?:${JOINERS}|the)\\b)[\\p{L}-]+${SINGULAR} )`, "u");

/** "Holy Spring Near Igor's Beyond the Hills" is "Igor's Holy Spring Beyond the Hills"; a head with an owner of its own keeps that one alone. */
const ownedPhrase = new RegExp(`^(.+?) (?:Near|of) ([\\p{L}-]+'s) (${SPATIAL} the [\\p{L}-]+)$`, "u");
const phraseBeforeHead = new RegExp(`([\\p{L}-]+'s) (${SPATIAL} the [\\p{L}-]+) (\\p{Lu}.*)$`, "u");
const joinedPhrase = new RegExp(`\\b(of|to|from|at|by|for|and)( the)? ${SPATIAL} (the|a) `, "gu");
function mendPhrase(text: string): string {
  if (!PHRASE_IN_NAME.test(text)) return text;
  return text
    .replace(ownedPhrase, (_, head: string, owner: string, phrase: string) => (/(?:'s|s') /.test(head) ? `${head} ${phrase}` : `${owner} ${head} ${phrase}`))
    .replace(phraseBeforeHead, "$1 $3 $2")
    .replace(joinedPhrase, "$1 $3 ");
}
const SINGULAR_END = new RegExp(`${SINGULAR}$`);
const possessiveWord = (token: string): boolean => SINGULAR_END.test(token);
const holdsPossessive = (word: string): boolean => word.split(" ").slice(0, -1).some(possessiveWord);
const joins = (token: string): boolean => new RegExp(`^(?:${JOINERS}|the)$`, "i").test(token) || /[,;:()*]$/.test(token) || token === "-";

/**
 * A place name that holds a singular possessive takes no singular possessive owner in front of it ("Leo's Water Nymph's Vale" is "Water Nymph's Vale"). A plural possessive name may take an
 * owner ("[owner]'s Pilgrims' Lodge" stands). `words` are the words the name drew: where one that holds a singular possessive has, directly in front of it, a phrase with another, that whole
 * phrase goes. A word that comes first
 * in the name ("Skiers' Mountain Above Hamid's Halt") has nothing in front of it.
 */
export function dropOwner(text: string, words: readonly { word?: unknown; w?: unknown }[], shape?: unknown): string {
  // A shape of two slots, the owner's and then the word's ("{holy:poss} {nMountainPeak}"): all that stands before the word came from the owner's slot ("Brother John of God's").
  const ownerSlot = typeof shape === "string" && /^\{[^{}]+\} \{[^{}]+\}$/.test(shape);
  let out = text;
  for (const entry of words) {
    const drawn = entry.word ?? entry.w;
    if (typeof drawn !== "string") continue;
    // A word that is itself a built name with an owner's slot ("[owner]'s Soldiers' Memorial", a monument inside a street name) holds its table word after the slot.
    const word = drawn.replace(/^\[[^\]]+\]'s (?=\S+(?:'s|s') )/, "");
    if (!holdsPossessive(word)) continue;
    const at = out.toLowerCase().indexOf(word.toLowerCase());
    if (at <= 0 || out[at - 1] !== " ") continue;
    const tokens: string[] = out.slice(0, at - 1).match(/\[[^\]]*\]\S*|\S+/g) ?? [];
    let from = ownerSlot ? 0 : tokens.length;
    while (from > 0 && !joins(tokens[from - 1])) from--;
    // "Julius's City of the Lingones's Saint's Fountain": where the words before "of" hold a possessive of their own, the owner is the whole of that longer name.
    let head = from;
    while (head > 0 && /^(?:of|the)$/i.test(tokens[head - 1])) head--;
    if (from < tokens.length && head < from && tokens.slice(0, head).some(possessiveWord)) {
      while (head > 0 && (/^(?:of|the)$/i.test(tokens[head - 1]) || !joins(tokens[head - 1]))) head--;
      from = head;
    }
    if (!tokens.slice(from).some(possessiveWord)) continue;
    const kept = [...tokens.slice(0, from), out.slice(at)].join(" ");
    out = /^\p{Lu}/u.test(out) ? kept.charAt(0).toUpperCase() + kept.slice(1) : kept;
  }
  return out;
}

/** Such words where a name keeps no record of them: the signature frames of groups and sky lore, and a word written into a shape. */
const UNRECORDED = ["Hunter's Belt"].map((word) => ({ word }));

export function grammarFix(text: string): string {
  // "Holy Holy Ghost": said once it would be a divine title, which the craft lists block.
  let out = dropOwner(sayOnce(text.replace(/\bHoly Holy Ghost\b/g, "Holy Cross")), UNRECORDED);
  // "The Gang of Market", "The Dark Court of Lake": a common noun that ends a name after "of" takes "the" ("Year of Frost" is a season, and stands).
  out = out.replace(/\bof (Lake|Sky|Coast|Forest|Mountain|Sea|River|Hearth|Market|Moon|Sun)$/, "of the $1");
  out = pluralApostrophes(out);
  // 5D: a plural after "the" or a number takes an apostrophe alone ("River of the Lions' Holy Rock", "Three Herons' Spring"), a plural being one that ends in -s after any letter but s, i, u, a or o ("the Ibis's", "the Negus's" and "Diodoros's" are singular and stand, as is any given name or surname: "the Blessed Agnes's Bridge"); a name that opens with "the" or "The" is left alone ("the Oakes's Cross") ("The Ras's Troops").
  out = out.replace(/((?<=\S )the|\b(?:Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Twelve|Hundred|Thousand)) ((?:[A-Z][a-z]+ )*?)([A-Z][a-z]*[^\Wsiuao]s)'s(?![\p{L}])/gu, (m, lead: string, before: string, noun: string) => (PERSON_NAMES.has(noun) ? m : `${lead} ${before}${noun}'`));
  if (/'s\b|s'(?= )/.test(out)) {
    if (STACKED_POSSESSIVES.test(out)) out = outerToOf(out);
    out = out.replace(/\b([A-Z][a-z]*(?:ies|ves))'s\b/g, (m, w: string) => (POSSESSIVE_SURNAMES.has(w) ? m : `${w}'`));
  }
  // §16: the plural owner goes, a phrase name takes its place in the name, and an unfinished possessive loses its mark.
  for (let pass = 0; pass < 3 && PLURAL_THEN_SINGULAR.test(out); pass++) out = out.replace(PLURAL_THEN_SINGULAR, "");
  out = mendPhrase(out);
  if (UNFINISHED_POSSESSIVE.test(out)) out = out.replace(/(?:(?<=s)['’]|['’]s)(?=(?: \([^()]*\))?$)/, "");
  out = out.replace(/\b(?!(?:Over|Under|Arch|Sub|Super|Inter|Vice|Pan|Anti)-)([A-Z][a-z]+)-(League|Alliance|Confederacy|Union|Realm|Republic|Kingdom|Territory|Domain|Province|Colony|Commonwealth|Domains|Realms|Kingdoms|City-State)\b/g, "$1 $2");
  out = out.replace(/\bthe (She|He|They) Who\b/g, "$1 Who");
  return out && /^[a-z]/.test(out) && /^[A-Z]/.test(text) ? out.charAt(0).toUpperCase() + out.slice(1) : out;
}

/** "Cuthbert's Way" again is "Old Cuthbert's Way" (then "Long", "High", "Far"): §16, a name that begins with a possessive takes the word in front, as a name with no owner does. */
const APART = ["Old", "Long", "High", "Far"];
/** Nothing that joins two phrases stands before the first possessive ("Saint Chad's Well", not "Road to Saint Chad's Well"). */
const beginsOwned = (text: string): boolean => {
  const at = /(?:'s|s') /.exec(text);
  return !!at && !/^[Tt]he /.test(text) && !text.slice(0, at.index).split(" ").some((w) => new RegExp(`^(?:${JOINERS})$`).test(w));
};
const toldApart = (text: string, word: string): string => (beginsOwned(text) ? `${word} ${text}` : /(?:'s|s') /.test(text) ? text.replace(/^(.*(?:'s|s') )/, `$1${word} `) : /^[Tt]he /.test(text) ? `${text.slice(0, 4)}${word} ${text.slice(4)}` : `${word} ${text}`);

const MENDED_FIELDS = ["text", "sign", "title", "official", "short", "name", "inText"] as const;
/** Mends the names of a finished batch. A name without a fault is returned as it was drawn. */
export function mendBatch<B>(batch: B): B {
  const list = (batch as { names?: unknown }).names;
  if (!Array.isArray(list)) return batch;
  let changed = false;
  const textOf = (n: unknown) => String((n as { text?: unknown }).text ?? "").toLowerCase();
  const drawn = new Set(list.map(textOf));
  const given = new Set<string>();
  const names = list.map((n) => {
    const record = n as Record<string, unknown>;
    let next: Record<string, unknown> | undefined;
    const words = (record as { words?: unknown }).words;
    for (const field of MENDED_FIELDS) {
      const value = record[field];
      if (typeof value !== "string") continue;
      let fixed = grammarFix(Array.isArray(words) ? dropOwner(value, words as { word?: unknown; w?: unknown }[], record.shape) : value);
      // A mended name that would repeat another of its batch is told apart by a plain word, with no new draw.
      const taken = (t: string) => given.has(`${field} ${t.toLowerCase()}`) || (field === "text" && drawn.has(t.toLowerCase()) && t.toLowerCase() !== value.toLowerCase());
      if (fixed !== value && taken(fixed)) {
        const plain = fixed;
        fixed = APART.map((word) => toldApart(plain, word)).find((t) => !taken(t)) ?? fixed;
      }
      given.add(`${field} ${fixed.toLowerCase()}`);
      if (fixed !== value) (next ??= { ...record })[field] = fixed;
    }
    if (next) changed = true;
    return next ?? n;
  });
  return changed ? ({ ...batch, names } as B) : batch;
}
