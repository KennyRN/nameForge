// Brief 8 §44.6 (5D): a word of a culture's own folklore in the town modules ("Mountain Spirit Green", "Nixie Lane") stands at the head of its name. A shape that
// puts a person, a trade, a place or an adjective in front of it ("Meier Mountain Spirit Green", "Butchers' Nixie Lane", "the Old Marsh Dragon Inn") loses that word,
// keeping "the" and anything after the folklore word ("Gargoyle Tavern of Gautier" stands). A name that would then repeat another of its batch takes a plain word ("Old Nixie Lane"). Pure.

import { BUILT_IN_VOCAB } from "./settlement/vocab";

const TOWN_POOL = /^nb(?:Street|Inn|Build|Mon)/;
let folklore: Set<string> | undefined;
/** Whether a word drawn from a pool is one of the town modules' folklore words (a fantastic word of a culture's own list). */
function isTownFolklore(pool: string, word: string): boolean {
  folklore ??= new Set(
    Object.entries(BUILT_IN_VOCAB.pools)
      .filter(([name]) => TOWN_POOL.test(name))
      .flatMap(([name, p]) => p.entries.filter((e) => (e as { sty?: unknown[] }).sty?.length).map((e) => `${name}|${e.w}`)),
  );
  return folklore.has(`${pool}|${word}`);
}

const TEXT_FIELDS = ["text", "sign", "site", "plain"] as const;
type DrawnWord = { pool?: string; word?: string };

/** The text with whatever stands before the folklore word taken away ("the" stays), or with a plain word in its place where the batch has the name already. */
function headed(text: string, word: string, apart = ""): string {
  const at = text.indexOf(word);
  if (at <= 0) return text;
  const lead = /^the /i.exec(text)?.[0] ?? "";
  if (at === lead.length) return text;
  return lead + (apart ? `${apart} ` : "") + text.slice(at);
}
/** The plain words that tell two such names apart, as the batch mending does ("Old Nixie Lane"). */
const APART = ["", "Old", "Far", "Long"];

/** The batch with each folklore word brought to the head of its name. */
export function folkloreFirst<B>(batch: B): B {
  const list = (batch as { names?: unknown }).names;
  if (!Array.isArray(list)) return batch;
  const taken = new Set(list.map((n) => String((n as { text?: unknown }).text ?? "").toLowerCase()));
  let changed = false;
  const names = list.map((n) => {
    const record = n as Record<string, unknown>;
    const words = (Array.isArray(record.words) ? record.words : []) as DrawnWord[];
    const folk = words.find((w) => w.pool && w.word && isTownFolklore(w.pool, w.word));
    const text = typeof record.text === "string" ? record.text : undefined;
    if (!folk || !text) return n;
    const apart = APART.find((a) => !taken.has(headed(text, folk.word!, a).toLowerCase()));
    if (apart === undefined) return n;
    const next = headed(text, folk.word!, apart);
    if (next === text) return n;
    taken.add(next.toLowerCase());
    const out: Record<string, unknown> = { ...record };
    for (const field of TEXT_FIELDS) if (typeof record[field] === "string") out[field] = headed(record[field] as string, folk.word!, apart);
    out.words = words.filter((w) => w === folk || !w.word || next.includes(w.word));
    if (Array.isArray(record.uses)) out.uses = (record.uses as string[]).filter((u) => !/^(?:trade|founder|owner):/.test(u) || next.includes(u.slice(u.indexOf(":") + 1)));
    changed = true;
    return out;
  });
  return changed ? ({ ...batch, names } as B) : batch;
}
