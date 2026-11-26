// Brief 6d fixes §3: mends the grammar faults of a finished name that no word list can prevent. Pure; no Obsidian imports.
//
// A double possessive ("Saint Bede's Saint's Way", "Godgyth's Fishermen's Arms") keeps the second, the noun's own ("Saint's Way", "Fishermen's Arms"); a plural noun takes an apostrophe alone
// ("Gate of Olives'"); a stray hyphen between a noun and a form of government ("Hanse-League") becomes a space; a singular deity title takes no article ("of the She Who Remembers").

const SMALL = new Set(["of", "the", "and", "to", "from", "in", "at", "by", "on", "for"]);
const POSSESSIVE_SURNAMES = new Set(["Davies", "Alves", "Goncalves", "Gonçalves", "Menzies", "Vries", "Reeves", "Graves", "Eaves", "Hodges", "Mathies", "Ives", "Moves"]);

export function grammarFix(text: string): string {
  let out = text;
  if (/'s\b/.test(out)) {
    const words = out.split(" ");
    for (let i = 0; i + 1 < words.length; i++) {
      if (/(?:'s|s')$/.test(words[i]) && /^[A-Z][a-z]+'s$/.test(words[i + 1])) {
        let from = i;
        while (from > 0 && !SMALL.has(words[from - 1].toLowerCase()) && /^(?:\[|[A-Z])/.test(words[from - 1])) from--;
        words.splice(from, i - from + 1);
        break;
      }
    }
    out = words.join(" ").replace(/^\s+/, "");
    out = out.replace(/\b([A-Z][a-z]*(?:ies|ves))'s\b/g, (m, w: string) => (POSSESSIVE_SURNAMES.has(w) ? m : `${w}'`));
  }
  out = out.replace(/\b(?!(?:Over|Under|Arch|Sub|Super|Inter|Vice|Pan|Anti)-)([A-Z][a-z]+)-(League|Alliance|Confederacy|Union|Realm|Republic|Kingdom|Territory|Domain|Province|Colony|Commonwealth|Domains|Realms|Kingdoms)\b/g, "$1 $2");
  out = out.replace(/\bthe (She|He|They) Who\b/g, "$1 Who");
  return out && /^[a-z]/.test(out) && /^[A-Z]/.test(text) ? out.charAt(0).toUpperCase() + out.slice(1) : out;
}
