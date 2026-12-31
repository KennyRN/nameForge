// Batch 7c: where steampunk is offered. Realms' steam age (brief §6.3): its era, its forms and the two invented ones; and the steampunk setting (SP) of the group modules. Changes
// objects in place, so the files keep their layout. Run: node scripts/style7c/steam-age.mjs. Idempotent.
import { readFileSync, writeFileSync } from "node:fs";
import { span } from "../style7a/insert.mjs";
import { dataPath } from "../tables/source/index.mjs";

/** Rewrites the value at each path, in the layout (one line or many) the value had. */
function rewrite(file, changes) {
  const url = new URL(`../../${dataPath(file)}`, import.meta.url);
  let text = readFileSync(url, "utf8");
  let changed = 0;
  for (const [path, change] of changes(JSON.parse(text))) {
    const [from, to] = span(text, path);
    const old = text.slice(from, to + 1);
    const next = change(JSON.parse(old));
    if (JSON.stringify(next) === JSON.stringify(JSON.parse(old))) continue;
    const indent = /\n( *)[\]}]$/.exec(old)?.[1];
    const written = indent === undefined ? JSON.stringify(next).replace(/":/g, '": ').replace(/,"/g, ', "') : JSON.stringify(next, null, 1).replace(/\n/g, `\n${indent}`);
    text = text.slice(0, from) + written + text.slice(to + 1);
    changed++;
  }
  JSON.parse(text);
  writeFileSync(url, text);
  console.log(file, changed, "changed");
}

const ERAS = ["AN", "MD", "EM", "ST", "MO", "NF", "IS"];
/** A list of eras with the steam age in its place. */
const withSteam = (eras) => ERAS.filter((e) => e === "ST" || eras.includes(e));

/** §6.3: each form's weight in the steam age: empires and their colonies, republics and federations. A form not listed has none. */
const WEIGHTS = {
  Kingdom: 14, Realm: 1, Empire: 20, Dominion: 12, Principality: 5, Duchy: 4, "Grand Duchy": 5, March: 1, Electorate: 1, "City-State": 2, "Free City": 4, Republic: 24, Commonwealth: 10, State: 6, "Free State": 5,
  League: 5, Confederation: 10, Confederacy: 5, Union: 9, Federation: 10, Compact: 2, Coalition: 2, Alliance: 4, Protectorate: 14, Territory: 10, Colony: 16, Province: 7, Directorate: 2, Nation: 15,
};
/** The two invented forms, steampunk's alone. */
const FORMS = [["Concert", "Concerts", 14, ["grand"]], ["Convention", "Conventions", 12]].map(([w, pl, x, t]) => ({
  w, pl, g: "federal", era: Object.fromEntries(ERAS.map((e) => [e, e === "ST" ? x : 0])), ...(t ? { t } : {}), sty: ["steampunk"],
}));
/** Ideologies later than the steam age. */
const LATER = ["People's", "Democratic", "Workers'", "Popular"];

rewrite("realms.json", (d) => {
  const out = [];
  const eras = (path, value) => value.eras?.includes("MO") && out.push([`${path}/eras`, withSteam]);
  out.push(["eras", (list) => (list.some((e) => e.code === "ST") ? list : ERAS.flatMap((code) => (code === "ST" ? [{ key: "steamAge", label: "steam age", code }] : list.filter((e) => e.code === code))))]);
  d.forms.forEach((f, i) => f.sty || out.push([`forms/${i}/era`, (era) => Object.fromEntries(ERAS.map((e) => [e, e === "ST" ? WEIGHTS[f.w] ?? 0 : era[e]]))]));
  for (const [key, c] of Object.entries(d.cultures)) (c.forms ?? []).forEach((f, i) => eras(`cultures/${key}/forms/${i}`, f));
  for (const key of ["military", "corporate"]) d.characterShapes[key].shapes.forEach((s, i) => /Corporate Authority/.test(s.p) || eras(`characterShapes/${key}/shapes/${i}`, s));
  d.modifiers.forEach((m, i) => {
    eras(`modifiers/${i}`, m);
    if (m.w === "Grand") out.push([`modifiers/${i}/with`, (w) => [...new Set([...w, "Concert", "Convention"])]]);
  });
  eras("ideology", d.ideology);
  d.ideology.words.forEach((w, i) => LATER.includes(w.w) && out.push([`ideology/words/${i}`, (e) => ({ ...e, eras: ["MO", "NF", "IS"] })]));
  // Chartered companies: company-states are commoner.
  out.push([`characters/${d.characters.findIndex((c) => c.key === "corporate")}/eraMult`, (m) => ({ ...m, ST: 1.5 })]);
  // The new forms last, so that the paths above still hold.
  out.push(["forms", (list) => [...list, ...FORMS.filter((f) => !list.some((e) => e.w === f.w))]]);
  return out;
});

/** Every group type and commodity of the modern world is offered in steampunk, but the supernatural courts and the corporation. */
const steampunkToo = (settings) => (settings.includes("SP") ? settings : settings.flatMap((s) => (s === settings.find((x) => x === "MR" || x === "MF") ? ["SP", s] : [s])));
rewrite("group-names.json", (d) => [
  ...d.families.flatMap((f, i) => (f.section === "supernaturalCourts" ? [] : f.types.flatMap((t, k) => (t.settings && t.key !== "corp" ? [[`families/${i}/types/${k}/settings`, steampunkToo]] : [])))),
  ...d.commodities.map((_, i) => [`commodities/${i}/settings`, steampunkToo]),
]);
