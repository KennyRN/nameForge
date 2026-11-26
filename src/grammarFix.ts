// Brief 6d fixes §3: mends the grammar faults of a finished name that no word list can prevent. Pure; no Obsidian imports.
//
// A double possessive turns its outer possessive into "of", so the owner stays ("Amadou's Camp's Sacred Grove" is "Sacred Grove of Amadou's Camp"); a plural noun takes an apostrophe alone
// ("Gate of Olives'"); a stray hyphen between a noun and a form of government ("Hanse-League") becomes a space; a singular deity title takes no article ("of the She Who Remembers").

const SMALL = new Set(["of", "the", "and", "to", "from", "in", "at", "by", "on", "for"]);
const POSSESSIVE_SURNAMES = new Set(["Davies", "Alves", "Goncalves", "Gonçalves", "Menzies", "Vries", "Reeves", "Graves", "Eaves", "Hodges", "Mathies", "Ives", "Moves"]);

const POSSESSIVE = /(?:'s|s')$/;
const OUTER = /^[A-Z][A-Za-z-]*(?:'s|s')$/;
/** The words that end the thing owned: what follows them stays after the new "of" phrase. */
const ENDS_HEAD = new Set([...SMALL, "near", "above", "below", "beyond", "behind", "under", "over", "off", "past", "upon", "with"]);

/** "A's B's C" becomes "C of A's B": the outer possessive turns into "of". A bracket label ("[holy person]'s") is one word. */
function outerToOf(text: string): string {
  let words: string[] = text.match(/\[[^\]]*\]\S*|\S+/g) ?? [];
  for (let pass = 0; pass < 3; pass++) {
    const i = words.findIndex((w, k) => POSSESSIVE.test(w) && k + 2 < words.length && OUTER.test(words[k + 1]) && !ENDS_HEAD.has(words[k + 2].toLowerCase()));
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

export function grammarFix(text: string): string {
  let out = text;
  if (/'s\b|s'(?= )/.test(out)) {
    if (/(?:'s|s') [A-Z][A-Za-z-]*(?:'s|s') /.test(out)) out = outerToOf(out);
    out = out.replace(/\b([A-Z][a-z]*(?:ies|ves))'s\b/g, (m, w: string) => (POSSESSIVE_SURNAMES.has(w) ? m : `${w}'`));
  }
  out = out.replace(/\b(?!(?:Over|Under|Arch|Sub|Super|Inter|Vice|Pan|Anti)-)([A-Z][a-z]+)-(League|Alliance|Confederacy|Union|Realm|Republic|Kingdom|Territory|Domain|Province|Colony|Commonwealth|Domains|Realms|Kingdoms|City-State)\b/g, "$1 $2");
  out = out.replace(/\bthe (She|He|They) Who\b/g, "$1 Who");
  return out && /^[a-z]/.test(out) && /^[A-Z]/.test(text) ? out.charAt(0).toUpperCase() + out.slice(1) : out;
}

const MENDED_FIELDS = ["text", "sign", "title", "official", "short", "name", "inText"] as const;
/** Mends the names of a finished batch. A name without a fault is returned as it was drawn. */
export function mendBatch<B>(batch: B): B {
  const list = (batch as { names?: unknown }).names;
  if (!Array.isArray(list)) return batch;
  let changed = false;
  const names = list.map((n) => {
    const record = n as Record<string, unknown>;
    let next: Record<string, unknown> | undefined;
    for (const field of MENDED_FIELDS) {
      const value = record[field];
      if (typeof value !== "string") continue;
      const fixed = grammarFix(value);
      if (fixed !== value) (next ??= { ...record })[field] = fixed;
    }
    if (next) changed = true;
    return next ?? n;
  });
  return changed ? ({ ...batch, names } as B) : batch;
}
