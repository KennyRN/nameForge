// Brief 6d fixes §3: what the settlement names of the five cultures of batch 6d may not be when they stand as a place inside another name. No Obsidian imports.

export const SIX_D_TOWNS = new Set(["aztec", "maya", "andean", "polynesian", "american"]);
/** A settlement name that is a phrase ("On the Marsh", "Place of Amaranths", "Where the Deer Rises", "Crossing to Yaxun"): it names a place by itself, not inside "Stela of …". */
const PHRASE_TOWN = /^(?:On|In|At|Among|Where|Place of|Crossing to|Mouth of|Seat of|Beyond|Within|Beside)\b/;
/** The 260-day calendar's day signs are calendar words, never settlement names. */
const DAY_SIGN_TOWN = /\b(?:Cipactli|Ehecatl|Calli|Cuetzpalin|Coatl|Miquiztli|Mazatl|Tochtli|Atl|Itzcuintli|Itzcuin|Ozomatli|Malinalli|Acatl|Ocelotl|Cuauhtli|Cozcacuauhtli|Ollin|Tecpatl|Quiahuitl|Xochitl|Matlactli|Imix|Akbal|Chikchan|Kimi|Manik|Lamat|Muluk|Chuwen|Kaban|Etznab|Kawak)\b/;
/** A possessive settlement name ("Balam's Mountain") cannot take another possessive ("Balam's Mountain's Stone"). */
export const unfitTown = (name: string, culture?: string): boolean => PHRASE_TOWN.test(name) || DAY_SIGN_TOWN.test(name) || (!!culture && SIX_D_TOWNS.has(culture) && /'s\b/.test(name));
/** Brief 6d fixes §3: a deity title of the collective kind ("They Who Walk Beneath", "the Five Who Speak Twice") is never the owner of a place: the owner is a person or a place. */
export const collectiveTitle = (title: string): boolean => /^(?:They|Those) Who\b|^the [A-Za-z]+ Who\b/i.test(title.trim());

export const hashText = (t: string): number => {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619) >>> 0;
  return h;
};
/** A town that would read badly inside another name is replaced by one of the culture's fit towns, chosen by the name itself, so that no draw of the batch's stream moves. */
export function fitFor(name: string, pool: readonly string[], culture?: string): string {
  if (!unfitTown(name, culture)) return name;
  const fit = pool.filter((n) => !unfitTown(n, culture) && !n.includes("["));
  return fit.length > 0 ? fit[hashText(name) % fit.length] : name;
}
