// Brief 8 §36.2 (milestone 5C, group 2): the words of a square or junction, for each culture. `{jw}` held little more than Cross and Green, so Cross took three names in ten. Each culture now draws
// six plain English words from Square, Market, Green, Cross, Yard, Court, Close, Circus, Place, Parade and Plain (§38/5D: Close, a cathedral close, is given to Norman & British, British and Scottish in place of Yard; it is also a street word, so the monument test reads a name ending in it as either), at least two beyond Cross and Green. None is a loanword (all are in Collins and the OED
// as English words); `docs/loanwords.md` is unchanged. The eras a word fits stay as they were: Cross and Green are old, Square, Place and Parade early modern, Circus Georgian to modern.
export const SQUARE_POOL = "junctionWord";
export const SQUARE_WORDS = {
  general: ["Cross", "Green", "Market", "Square", "Yard", "Court"],
  "norman-british": ["Green", "Cross", "Market", "Close", "Square", "Court"], british: ["Green", "Cross", "Market", "Close", "Square", "Court"], "anglo-saxon": ["Green", "Cross", "Market", "Yard", "Plain", "Court"],
  celtic: ["Green", "Cross", "Plain", "Yard", "Market", "Court"], welsh: ["Green", "Market", "Cross", "Yard", "Court", "Plain"], scottish: ["Cross", "Close", "Market", "Green", "Court", "Square"],
  irish: ["Green", "Cross", "Market", "Square", "Plain", "Yard"], cornish: ["Cross", "Green", "Market", "Plain", "Court", "Yard"],
  norse: ["Market", "Yard", "Green", "Plain", "Cross", "Court"], scandinavian: ["Market", "Square", "Yard", "Green", "Court", "Plain"], german: ["Market", "Square", "Court", "Yard", "Cross", "Green"],
  french: ["Place", "Cross", "Market", "Court", "Square", "Green"], dutch: ["Market", "Square", "Yard", "Green", "Cross", "Court"], spanish: ["Square", "Market", "Cross", "Court", "Green", "Plain"],
  portuguese: ["Square", "Market", "Cross", "Court", "Yard", "Green"], iberian: ["Square", "Market", "Court", "Cross", "Yard", "Plain"], italian: ["Square", "Market", "Court", "Cross", "Plain", "Circus"],
  roman: ["Market", "Court", "Square", "Circus", "Plain", "Cross"], greek: ["Market", "Square", "Court", "Plain", "Cross", "Green"], byzantine: ["Market", "Court", "Square", "Cross", "Circus", "Plain"],
  "greek-byzantine": ["Market", "Square", "Court", "Circus", "Cross", "Plain"], slavic: ["Market", "Square", "Yard", "Green", "Cross", "Court"], turkic: ["Market", "Plain", "Yard", "Court", "Square", "Green"],
  mongol: ["Plain", "Market", "Yard", "Square", "Green", "Court"], steppe: ["Plain", "Market", "Yard", "Green", "Court", "Cross"], arabic: ["Market", "Court", "Square", "Yard", "Plain", "Cross"],
  persian: ["Court", "Market", "Square", "Yard", "Plain", "Green"], "arabic-persian": ["Market", "Court", "Square", "Yard", "Plain", "Green"], egyptian: ["Court", "Market", "Yard", "Square", "Plain", "Cross"],
  ethiopian: ["Market", "Yard", "Plain", "Court", "Cross", "Green"], bantu: ["Market", "Yard", "Plain", "Green", "Court", "Square"], "west-african": ["Market", "Yard", "Court", "Square", "Green", "Plain"],
  indian: ["Market", "Court", "Yard", "Square", "Green", "Plain"], chinese: ["Square", "Market", "Court", "Yard", "Green", "Plain"], japanese: ["Market", "Yard", "Square", "Court", "Green", "Plain"],
  korean: ["Market", "Court", "Square", "Yard", "Green", "Plain"], aztec: ["Market", "Plain", "Court", "Square", "Yard", "Green"], maya: ["Plain", "Market", "Court", "Square", "Yard", "Green"],
  american: ["Square", "Green", "Market", "Place", "Parade", "Court"],
};
/** The words every other culture draws (the sensitive cultures among them). */
export const SQUARE_FALLBACK = ["Cross", "Green", "Market", "Square", "Yard"];
/** Where each word fits, as in the old pool: Cross and Green are old; Square, Place and Parade are early modern on; Circus is Georgian to modern. Market, Yard, Court and Plain fit every era but the ancient (the ancient era has no junction word, as before). */
const LATER = ["MD", "EM", "ST", "MO", "NF", "IS"];
export const SQUARE_ERAS = { Close: LATER, Market: LATER, Yard: LATER, Court: LATER, Plain: LATER, Cross: ["MD", "EM"], Green: ["MD", "EM", "ST"], Square: ["EM", "ST", "MO", "NF", "IS"], Place: ["EM", "ST", "MO", "NF", "IS"], Parade: ["EM", "ST", "MO"], Circus: ["ST", "MO"] };
/** The pool's entries for the culture lists above, in the form of settlement-vocab.json (the modern general words are kept by the patch script). */
export function squareEntries() {
  const byWord = new Map();
  for (const [c, ws] of Object.entries(SQUARE_WORDS)) for (const w of ws) byWord.set(w, [...(byWord.get(w) ?? []), c]);
  const named = Object.keys(SQUARE_WORDS).map((k) => `!${k}`);
  const out = [];
  for (const [w, c] of byWord) out.push({ w, c, ...(SQUARE_ERAS[w] ? { e: SQUARE_ERAS[w] } : {}), ...(w === "Green" ? { th: ["rural"] } : {}) });
  for (const w of SQUARE_FALLBACK) out.push({ w, c: named, ...(SQUARE_ERAS[w] ? { e: SQUARE_ERAS[w] } : {}), ...(w === "Green" ? { th: ["rural"] } : {}) });
  return out;
}
