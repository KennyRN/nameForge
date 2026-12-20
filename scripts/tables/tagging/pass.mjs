// Brief 8 §30.3 (milestone 5C): mountain passes get words of their own for each culture. Every culture drew the same few ("Gap", "Pass", "Col"), so pass names were alike even with no extras ("Bear Gap",
// "Grey Gap", "Crow Gap"). A pool of plain English words, four to six for each culture, replaces the fixed word in the pass shapes (the 5C shapes take the slot the same way, §29.3). No loanword:
// Nick (a narrow gap, Collins), Gap, Pass, Gate, Neck, Saddle, Notch, Cleft, Throat, Door, Step, Stile, Cut, Stair are all English words.
export const PASS_POOL = "nMountainPass";
const E = ["Nick", "Gap", "Pass", "Gate", "Neck"];
/** The words each culture draws, in the order of its list. A culture not named takes the fallback list. */
export const PASS_WORDS = {
  "norman-british": E, british: E, "anglo-saxon": ["Gap", "Gate", "Neck", "Nick", "Step"], celtic: ["Pass", "Gap", "Neck", "Saddle", "Gate"], welsh: ["Gap", "Pass", "Neck", "Door", "Saddle"],
  scottish: ["Pass", "Gap", "Neck", "Gate", "Door"], irish: ["Gap", "Pass", "Neck", "Door", "Gate"], cornish: ["Gap", "Pass", "Neck", "Stile", "Gate"], general: ["Pass", "Gap", "Gate", "Saddle", "Notch"],
  norse: ["Neck", "Gate", "Pass", "Saddle", "Cleft"], scandinavian: ["Neck", "Gate", "Pass", "Saddle", "Throat"], german: ["Saddle", "Pass", "Gate", "Neck", "Step"], french: ["Gate", "Neck", "Saddle", "Notch", "Pass"],
  spanish: ["Gate", "Door", "Pass", "Neck", "Saddle"], portuguese: ["Door", "Gate", "Neck", "Pass", "Cut"], iberian: ["Gate", "Door", "Neck", "Pass", "Cut"], italian: ["Gate", "Door", "Saddle", "Notch", "Pass"],
  roman: ["Gate", "Door", "Throat", "Pass", "Step"], greek: ["Gate", "Door", "Throat", "Pass", "Neck"], byzantine: ["Gate", "Door", "Pass", "Step", "Throat"], "greek-byzantine": ["Gate", "Door", "Throat", "Pass", "Step"],
  dutch: ["Gap", "Gate", "Saddle", "Step", "Pass"], slavic: ["Gate", "Saddle", "Neck", "Pass", "Door"], turkic: ["Gate", "Throat", "Saddle", "Neck", "Pass"], mongol: ["Neck", "Saddle", "Pass", "Gate", "Step"],
  steppe: ["Neck", "Saddle", "Gate", "Pass", "Step"], arabic: ["Gate", "Throat", "Door", "Pass", "Neck"], persian: ["Gate", "Throat", "Pass", "Door", "Step"], "arabic-persian": ["Gate", "Throat", "Door", "Pass", "Step"],
  egyptian: ["Gate", "Door", "Throat", "Step", "Pass"], ethiopian: ["Gate", "Neck", "Step", "Throat", "Pass"], bantu: ["Neck", "Gate", "Saddle", "Step", "Pass"], "west-african": ["Neck", "Gate", "Step", "Cut", "Pass"],
  indian: ["Gate", "Door", "Step", "Pass", "Saddle"], chinese: ["Gate", "Door", "Pass", "Throat", "Step"], japanese: ["Pass", "Gate", "Saddle", "Neck", "Step"], korean: ["Pass", "Gate", "Door", "Neck", "Step"],
  aztec: ["Door", "Step", "Neck", "Throat", "Gate"], maya: ["Door", "Step", "Neck", "Gate", "Cut"],
  american: ["Gap", "Notch", "Pass", "Saddle", "Gate"],
};
/** The fallback: every culture the table does not name. */
export const PASS_FALLBACK = ["Pass", "Gap", "Gate", "Neck", "Saddle"];
const slug = (s) => s.toLowerCase();

/** The pool's entries, in the form of the old pool files (src/data/north5a.json vocab.pools): one entry for each word with the cultures that use it, and the fallback entries for the cultures not named. */
export function passEntries() {
  const byWord = new Map();
  for (const [culture, words] of Object.entries(PASS_WORDS)) for (const w of words) byWord.set(w, [...(byWord.get(w) ?? []), culture]);
  const entries = [...byWord].map(([w, c]) => ({ w, c }));
  // Written as exclusions, which the coverage count reads as open: Polynesian and Andean (the sensitive cultures) take the fallback words without gaining counted ones.
  const named = Object.keys(PASS_WORDS).map((k) => `!${k}`);
  for (const w of PASS_FALLBACK) entries.push({ w, c: named });
  return entries;
}
