// Shared tables brief §4 and §6: the generated mode. Names are made by the Markov generator, trained
// in memory on the same lists the real mode draws from: given names from `male` and `female`,
// surnames from `surnames`. A model is built once per culture, period and list and kept. A list too
// small for the Breakdown minimum is not offered, and the filler falls back to the real list.
//
// Where Kenny's built-in templates cover a culture and period (Old Cornish, Anglo-Saxon, Victorian,
// England) the model trains on his template, variants included, and then on the table's other names
// (review amendment §12.2); there is no second template for them.

import builtin from "./data/builtin-templates.json";
import { BREAKDOWN_MIN_NAMES, MarkovModel } from "./markov";
import { drawnPeopleTable as peopleTable, type PeopleEntry, type PeoplePeriod } from "./people";

export type GeneratedList = "male" | "female" | "surnames";

type Template = { name: string; sections?: { name: string; items: string[] }[] };
const TEMPLATES = builtin as Template[];

/** Kenny's own templates and the people tables they feed. */
const OWN_TEMPLATE: Record<string, string> = {
  "cornish/historic": "Old Cornish",
  "anglo-saxon/historic": "Anglo-Saxon",
  "norman-british/modern": "Victorian, England",
};

const templateNames = (template: string, list: GeneratedList): string[] =>
  TEMPLATES.find((t) => t.name === template)?.sections?.find((s) => s.name.toLowerCase() === list)?.items ?? [];

/** What a list's model learns from: Kenny's template where there is one, then the table's own names. */
export function trainingNames(culture: string, period: PeoplePeriod, list: GeneratedList): string[] {
  const table = peopleTable(culture, period);
  const entries: PeopleEntry[] = table?.[list] ?? [];
  const own = OWN_TEMPLATE[`${culture}/${period}`];
  const names = [...(own ? templateNames(own, list) : []), ...entries.map((e) => e[0])];
  const seen = new Set<string>();
  return names.filter((n) => (seen.has(n.toLowerCase()) ? false : (seen.add(n.toLowerCase()), true)));
}

/** Whether a list is big enough to train a model (the Breakdown minimum, brief §4). */
export const generationOffered = (culture: string, period: PeoplePeriod, list: GeneratedList): boolean =>
  trainingNames(culture, period, list).length >= BREAKDOWN_MIN_NAMES;

const MODELS = new Map<string, MarkovModel | null>();

/** The cached model for a list, or undefined when the list is too small. */
export function generatedModel(culture: string, period: PeoplePeriod, list: GeneratedList): MarkovModel | undefined {
  const key = `${culture}/${period}/${list}`;
  if (!MODELS.has(key)) {
    const names = trainingNames(culture, period, list);
    MODELS.set(key, names.length >= BREAKDOWN_MIN_NAMES ? MarkovModel.build(names) : null);
  }
  return MODELS.get(key) ?? undefined;
}

/** How many models are built (for the cache test). */
export const generatedModelCount = (): number => [...MODELS.values()].filter((m) => m).length;

/**
 * One generated name, drawing its seed from the batch's stream; names in `avoid` are skipped. Undefined
 * when the list has no model: the filler then uses the real list.
 */
/** Cultures whose generated names are whole without the people dial (Aztec, Brief 8 follow-up 1; Maya, §24.5). */
const WHOLE_BY_DEFAULT: ReadonlySet<string> = new Set(["aztec", "maya"]);
export function generatedName(culture: string, period: PeoplePeriod, list: GeneratedList, rng: () => number, avoid: ReadonlySet<string> = new Set(), wholeWords = WHOLE_BY_DEFAULT.has(culture)): string | undefined {
  const model = generatedModel(culture, period, list);
  if (!model) return undefined;
  const words = wholeWords ? trainingWords(culture, period, list) : undefined;
  for (let attempt = 0; attempt < (words ? 24 : 6); attempt++) {
    const seed = Math.floor(rng() * 0x7fffffff);
    const [name] = model.generate({ count: 1, seed });
    if (name && !avoid.has(name) && !FUNCTION_WORD.test(name) && (!words || wholeName(name, words, list))) return name;
  }
  return undefined;
}

/** A model can cut a name short at an English function word ("Theodora" to "The"), which then reads as an article in "The The's Hoopoe". */
const FUNCTION_WORD = /^(?:the|a|an|of|and|or|to|in|on|at|by|for)$/i;

const WORDS = new Map<string, Set<string>>();
/** The words (split at spaces) of a list's training names. */
function trainingWords(culture: string, period: PeoplePeriod, list: GeneratedList): Set<string> {
  const key = `${culture}/${period}/${list}`;
  let set = WORDS.get(key);
  if (!set) WORDS.set(key, (set = new Set(trainingNames(culture, period, list).flatMap((n) => n.split(/\s+/)))));
  return set;
}
/**
 * Brief 8 (M4 close and follow-up): a generated name made of several words is whole. In a given name every word is a word of the training names;
 * in a surname the words after the first are, or start with a capital ("Van de Grouwer").
 * A fragment such as "Ce Toni Ol" (the Markov model joining the pieces of "Ome Tochtli" and "Chicuace Xochitl") is not drawn. By default only Aztec and Maya are held to this; the people dial holds every culture to it.
 */
function wholeName(name: string, words: ReadonlySet<string>, list: GeneratedList): boolean {
  const made = name.split(/\s+/);
  if (made.length === 1) return true;
  return list === "surnames" ? made.slice(1).every((w) => words.has(w) || (/^\p{Lu}/u.test(w) && w.length > 2)) : made.every((w) => words.has(w));
}
