// Brief 8 §30.3 (milestone 5C): mountain passes get words of their own for each culture. Every culture drew the same few ("Gap", "Pass", "Col"), so pass names were alike even with no extras ("Bear Gap",
// "Grey Gap", "Crow Gap"). A pool of plain English words, four to six for each culture, replaces the fixed word in the pass shapes (the 5C shapes take the slot the same way, §29.3). No loanword:
// Nick (a narrow gap, Collins), Gap, Pass, Gate, Neck, Saddle, Notch, Cleft, Throat, Door, Step, Stile, Cut, Stair are all English words.
export const PASS_POOL = "nMountainPass";
/** The words each culture draws, in the order of its list: five each, at least two outside the fallback (Pass, Gap, Gate, Neck, Saddle). A culture not named takes the fallback list. */
export const PASS_WORDS = {
  general: ["Pass", "Gap", "Notch", "Saddle", "Col"],
  "norman-british": ["Nick", "Gap", "Pass", "Notch", "Slack"], british: ["Nick", "Gap", "Pass", "Notch", "Slack"], "anglo-saxon": ["Gap", "Nick", "Neck", "Step", "Stile"],
  celtic: ["Pass", "Cut", "Neck", "Notch", "Saddle"], welsh: ["Gap", "Door", "Neck", "Stile", "Pass"], scottish: ["Pass", "Nick", "Door", "Cleft", "Slack"],
  irish: ["Gap", "Cut", "Step", "Pass", "Door"], cornish: ["Gap", "Stile", "Nick", "Gate", "Cut"],
  norse: ["Neck", "Cleft", "Throat", "Pass", "Step"], scandinavian: ["Neck", "Notch", "Cleft", "Gate", "Saddle"], german: ["Saddle", "Pass", "Step", "Notch", "Col"],
  french: ["Gate", "Door", "Notch", "Saddle", "Col"], dutch: ["Gap", "Cut", "Step", "Gate", "Saddle"], spanish: ["Gate", "Door", "Pass", "Throat", "Neck"],
  portuguese: ["Door", "Cut", "Gate", "Notch", "Pass"], iberian: ["Gate", "Door", "Cut", "Neck", "Step"], italian: ["Gate", "Door", "Col", "Notch", "Throat"],
  roman: ["Gate", "Throat", "Step", "Cut", "Pass"], greek: ["Gate", "Door", "Throat", "Pass", "Cleft"], byzantine: ["Gate", "Door", "Pass", "Step", "Throat"],
  "greek-byzantine": ["Gate", "Throat", "Pass", "Step", "Cleft"], slavic: ["Gate", "Saddle", "Neck", "Door", "Cleft"], turkic: ["Throat", "Saddle", "Defile", "Neck", "Step"],
  mongol: ["Neck", "Saddle", "Step", "Defile", "Pass"], steppe: ["Neck", "Saddle", "Step", "Cleft", "Defile"], arabic: ["Defile", "Throat", "Door", "Pass", "Cleft"],
  persian: ["Throat", "Door", "Step", "Defile", "Pass"], "arabic-persian": ["Defile", "Throat", "Door", "Cleft", "Step"], egyptian: ["Defile", "Door", "Throat", "Step", "Cut"],
  ethiopian: ["Gate", "Neck", "Step", "Throat", "Cleft"], bantu: ["Neck", "Saddle", "Step", "Cut", "Gate"], "west-african": ["Neck", "Step", "Cut", "Door", "Gap"],
  indian: ["Gate", "Door", "Step", "Pass", "Notch"], chinese: ["Gate", "Door", "Throat", "Step", "Pass"], japanese: ["Pass", "Step", "Saddle", "Cut", "Notch"],
  korean: ["Pass", "Door", "Step", "Neck", "Notch"], aztec: ["Door", "Step", "Throat", "Cut", "Gate"], maya: ["Door", "Step", "Neck", "Cut", "Cleft"],
  american: ["Gap", "Notch", "Pass", "Cut", "Saddle"],
};
/** The fallback: every culture the table does not name. */
export const PASS_FALLBACK = ["Pass", "Gap", "Gate", "Neck", "Saddle"];
const slug = (s) => s.toLowerCase();

/** The pool's entries, in the form of the old pool files (scripts/tables/source/north5a.json vocab.pools): one entry for each word with the cultures that use it, and the fallback entries for the cultures not named. */
export function passEntries() {
  const byWord = new Map();
  for (const [culture, words] of Object.entries(PASS_WORDS)) for (const w of words) byWord.set(w, [...(byWord.get(w) ?? []), culture]);
  const entries = [...byWord].map(([w, c]) => ({ w, c }));
  // Written as exclusions, which the coverage count reads as open: Polynesian and Andean (the sensitive cultures) take the fallback words without gaining counted ones.
  const named = Object.keys(PASS_WORDS).map((k) => `!${k}`);
  for (const w of PASS_FALLBACK) entries.push({ w, c: named });
  return entries;
}
