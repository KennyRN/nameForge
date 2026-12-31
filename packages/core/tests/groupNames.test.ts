// Group names: orders, companies and factions (Group brief §16).
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  breaksGroupColourRule,
  canFront,
  generateGroupNames,
  GROUP_DATA,
  inSetting,
  GROUP_FAMILIES,
  GROUP_SETTINGS,
  GROUP_TAGS,
  groupHistoryLabel,
  groupPlural,
  groupPossessive,
  groupSetting,
  initialsOf,
  typesInSetting,
  type GroupForm,
  type GroupGenre,
  type GroupName,
  type GroupOptions,
  type GroupSetting,
} from "../src/groups/engine";
import { chooseGroup, DEFAULT_GROUP_STATE, groupSentence, groupSentenceText } from "../src/groups/sentence";
import { modulePresetContent, parseModulePreset } from "../src/presets";
import { TRIBAL_DATA, TRIBAL_TRADITIONS } from "../src/tribes/engine";

const SETTING_OPTIONS: Record<GroupSetting, { genre: GroupGenre; fantastic: boolean }> = {
  FL: { genre: "fantasy", fantastic: false },
  FH: { genre: "fantasy", fantastic: true },
  MR: { genre: "modern", fantastic: false },
  MF: { genre: "modern", fantastic: true },
  SP: { genre: "steam", fantastic: true },
  SF: { genre: "scifi", fantastic: false },
  // Batch 7d.
  DP: { genre: "modern", fantastic: "dieselpunk" },
  CP: { genre: "scifi", fantastic: "cyberpunk" },
  PA: { genre: "modern", fantastic: "post-apocalyptic" },
};
const settingsOf = (family: string) => GROUP_SETTINGS.filter((s) => GROUP_FAMILIES.find((f) => f.key === family)!.types.some((t) => t.settings.includes(s)));
const run = (o: Partial<GroupOptions> & { family: string }, setting: GroupSetting, count: number, seed = 1) =>
  generateGroupNames({ ...SETTING_OPTIONS[setting], count, seed, ...o });
/** A whole word; a hyphenated compound (Hedge-Witches) counts as one word. */
const hasWord = (text: string, word: string) => new RegExp(`(^|[^A-Za-z-])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^A-Za-z-])`).test(text);

const SPECIAL = new Set(["person", "holy", "town", "surname", "house", "initials", "star", "starNumber", "catalogueWorld", "spaceLandPrefixed", "britishPlace", "ordinal", "land", "street", "nickname", "flavourAnimal", "deity"]);
const tokensOf = (p: string) => [...p.matchAll(/\{([^}]+)\}/g)].flatMap((m) => m[1].split(":")[0].split("/"));

// ── §16.1 Data ──────────────────────────────────────────────────────────────

test("group names: seven families and their types, in order", () => {
  assert.deepEqual(
    GROUP_FAMILIES.map((f) => [f.key, f.types.map((t) => t.key)]),
    [
      ["mystic", ["esoteric", "arcane", "holy", "cult", "coven", "school"]],
      ["martial", ["unit", "chivalric", "mercenary", "fleet", "watch", "raiders", "guardians"]],
      ["underworld", ["thieves", "assassins", "gang", "syndicate", "smugglers", "crew"]],
      ["trade", ["craft", "merchant", "chartered", "colonial", "resource", "league", "industrial", "bank", "corp", "union", "caravan"]],
      ["adventure", ["company", "expedition", "hunters"]],
      ["power", ["council", "faction", "secret", "rebels", "league", "agency", "house"]],
      ["supernatural", ["fey", "blood", "pack", "spirit", "undead", "demon", "celestial"]],
    ],
  );
  for (const f of GROUP_FAMILIES) for (const t of f.types) {
    assert.ok(t.settings.length > 0 && t.settings.every((s) => GROUP_SETTINGS.includes(s)), t.key);
    assert.ok(t.weight > 0 && t.description.length > 0, t.key);
  }
});

test("group names: every shape token resolves and every weight is positive", () => {
  const shapes = [
    ...GROUP_FAMILIES.flatMap((f) => f.types.flatMap((t) => t.shapes)),
    ...Object.values(GROUP_DATA.fronts).flatMap((f) => [...f.shapes, ...Object.values(f.typeShapes ?? {}).flat()]),
    ...Object.values(GROUP_DATA.traditions.extraShapes).flatMap((byType) => Object.values(byType).flat()),
    ...GROUP_DATA.nickname.map((n) => ({ ...n, f: "E" as const })),
    ...GROUP_DATA.people.person.map((n) => ({ ...n, f: "E" as const })),
    ...GROUP_DATA.people.sfTown.map((n) => ({ ...n, f: "E" as const })),
    ...Object.values(GROUP_DATA.patterns).flat().map((n) => ({ ...n, f: "E" as const })),
  ];
  for (const s of shapes) {
    assert.ok(s.w > 0, s.p);
    for (const t of tokensOf(s.p)) assert.ok(SPECIAL.has(t) || GROUP_DATA.lists[t] || GROUP_DATA.composites[t] || GROUP_DATA.patterns[t] || t === "personTitle", `${s.p}: ${t}`);
  }
  for (const [name, entries] of Object.entries(GROUP_DATA.lists)) {
    assert.ok(entries.length > 0, name);
    for (const e of entries) assert.ok((e.x ?? 1) > 0, `${name}: ${e.w}`);
  }
});

test("group names: every type has shapes in its settings, and front types have front shapes there", () => {
  for (const f of GROUP_FAMILIES) for (const t of f.types) for (const s of t.settings) {
    assert.ok(t.shapes.some((sh) => inSetting(sh.s, s)), `${t.key} in ${s}`);
    if (!t.front) continue;
    const front = GROUP_DATA.fronts[t.front];
    assert.ok(front, `${t.key}: ${t.front}`);
    assert.ok([...front.shapes, ...(front.typeShapes?.[t.key] ?? [])].some((sh) => inSetting(sh.s, s)), `${t.key} front in ${s}`);
  }
});

// ── §16.2 Determinism and coverage ──────────────────────────────────────────

test("group names: the same options and seed give the same names", () => {
  assert.deepEqual(run({ family: "martial" }, "FH", 30, 9), run({ family: "martial" }, "FH", 30, 9));
});

test("group names: every module, setting, form, front and people mode fills a batch of 20", () => {
  for (const f of GROUP_FAMILIES) for (const s of settingsOf(f.key)) for (const form of ["any", "formal", "everyday"] as GroupForm[]) {
    const fronts = typesInSetting(f, s).some(canFront) ? (["say", "hide"] as const) : (["say"] as const);
    for (const front of fronts) for (const people of ["placeholders", "invented"] as const) {
      const batch = run({ family: f.key, form, front, people }, s, 20, 4);
      assert.equal(batch.names.length, 20, `${f.key} ${s} ${form} ${front} ${people}: ${batch.notices.join(" ")}`);
      for (const n of batch.names) {
        assert.ok(n.text.length > 0);
        const counted = n.text.split(" ").filter((w, i) => w !== "&" && !(i === 0 && w === "the") && !["of", "the", "and", "for", "in", "at", "by", "on", "to", "from"].includes(w.toLowerCase()));
        assert.ok(counted.length <= (n.form === "E" ? 5 : 8), n.text);
      }
    }
  }
});

// ── §16.3 Setting gating ────────────────────────────────────────────────────

/** Words whose every entry carries settings within `tag`, and that appear nowhere untagged. */
function exclusive(tag: GroupSetting[]): string[] {
  const settings = new Map<string, Set<string>>();
  for (const entries of Object.values(GROUP_DATA.lists)) {
    // Each word counts with every entry it is part of: Ice in "Southern Ice" too.
    for (const e of entries) for (const w of new Set([e.w, ...e.w.split(" ")])) {
      const s = settings.get(w) ?? new Set<string>();
      for (const code of e.s ?? GROUP_SETTINGS) s.add(code);
      settings.set(w, s);
    }
  }
  // A word the brief also writes into a shape's own text isn't exclusive to a list's tag.
  const literal = new Set(
    [...JSON.stringify([GROUP_DATA.families, GROUP_DATA.fronts]).replace(/\{[^}]*\}/g, " ").matchAll(/[A-Z][a-z]+/g)].map((m) => m[0]),
  );
  return [...settings].filter(([w, s]) => !literal.has(w) && [...s].every((code) => tag.includes(code as GroupSetting))).map(([w]) => w);
}

test("group names: words stay in their settings", () => {
  const checks: [GroupSetting[], GroupSetting[]][] = [
    [GROUP_TAGS.H, ["FL", "MR"]],
    [GROUP_TAGS.S, ["FL", "FH", "MR", "MF"]],
    [GROUP_TAGS.P, ["MR", "MF", "SF"]],
    [GROUP_TAGS.M, ["FL", "FH"]],
  ];
  for (const [tag, outside] of checks) {
    const words = exclusive(tag);
    for (const f of GROUP_FAMILIES) for (const s of outside) {
      if (!settingsOf(f.key).includes(s)) continue;
      for (const n of run({ family: f.key }, s, 2000, 11).names) {
        // Deities brief §10.3: a deity's title comes from the deities engine, not GN's tagged lists.
        if (n.shape.includes("{deity}")) continue;
        for (const w of words) assert.ok(!hasWord(n.text, w), `${f.key} ${s}: “${n.text}” has ${w}`);
      }
    }
  }
  assert.throws(() => run({ family: "supernatural" }, "MR", 5));
  assert.throws(() => run({ family: "supernatural" }, "SF", 5));
});

// ── §16.4 Form, front and people ────────────────────────────────────────────

test("group names: form, front and people", () => {
  for (const f of GROUP_FAMILIES) {
    const s = settingsOf(f.key)[0];
    for (const n of run({ family: f.key, form: "formal" }, s, 300, 2).names) {
      const type = f.types.find((t) => t.key === n.type)!;
      const hasFormal = type.shapes.some((sh) => sh.f !== "E" && (!sh.s || sh.s.includes(s)));
      if (hasFormal && !type.borrow) assert.ok(n.form !== "E", `${n.text} (${n.shape})`);
    }
    if (typesInSetting(f, s).some(canFront)) {
      for (const n of run({ family: f.key, front: "hide" }, s, 300, 2).names) assert.ok(n.front, n.text);
    }
    for (const n of run({ family: f.key, front: "say" }, s, 300, 2).names) assert.ok(!n.front, n.text);
    assert.ok(run({ family: f.key }, s, 500, 3).names.some((n) => n.text.includes("[")), `${f.key}: no placeholder`);
    for (const n of run({ family: f.key, people: "invented" }, s, 2000, 3).names) assert.ok(!n.text.includes("["), n.text);
  }
  // Surnames and houses never appear with East Asian invented people (words found nowhere else).
  const others = new Set(Object.entries(GROUP_DATA.lists).filter(([k]) => k !== "surname" && k !== "house").flatMap(([, v]) => v.map((e) => e.w)));
  const family = [...GROUP_DATA.lists.surname, ...GROUP_DATA.lists.house].map((e) => e.w).filter((w) => !others.has(w));
  for (const f of GROUP_FAMILIES) for (const s of settingsOf(f.key)) {
    for (const n of run({ family: f.key, tradition: "eastAsian", people: "invented" }, s, 300, 5).names) {
      for (const w of family) assert.ok(!hasWord(n.text, w), `${n.text} has ${w}`);
    }
  }
});

// ── §16.5 Safeguards ────────────────────────────────────────────────────────

test("group names: block list, banned words, flag list, colour rule and initials", () => {
  const norm = (s: string) => s.toLowerCase().replace(/^the /, "");
  const block = new Set(GROUP_DATA.safeguards.block.map(norm));
  const flag = new Set(GROUP_DATA.safeguards.flag.map(norm));
  const banned = [...TRIBAL_DATA.safeguards.banned, ...GROUP_DATA.safeguards.banned];
  for (const flagListBlocks of [false, true]) {
    for (const f of GROUP_FAMILIES) {
      const all: GroupName[] = [];
      for (const s of settingsOf(f.key)) all.push(...run({ family: f.key, safeguards: { block: GROUP_DATA.safeguards.block, flag: GROUP_DATA.safeguards.flag, flagListBlocks } }, s, Math.ceil(5000 / settingsOf(f.key).length), 6).names);
      for (const n of all) {
        assert.ok(!block.has(norm(n.text)), n.text);
        if (flagListBlocks) assert.ok(!flag.has(norm(n.text)), n.text);
        for (const b of banned) assert.ok(!hasWord(n.text.toLowerCase(), b.toLowerCase()), `${n.text}: ${b}`);
        assert.ok(!breaksGroupColourRule(n.text), n.text);
        assert.ok(!GROUP_DATA.safeguards.blockedInitials.includes(n.text), n.text);
      }
    }
  }
  assert.ok(breaksGroupColourRule("White Brotherhood"));
  assert.ok(!breaksGroupColourRule("the Grey Friars"));
});

// ── §16.6 Traditions and rendering ──────────────────────────────────────────

test("group names: East Asian mystic orders use its signature words", () => {
  const names = run({ family: "mystic", tradition: "eastAsian" }, "FL", 1000, 8).names;
  assert.ok(names.some((n) => ["School", "Sect", "Hall", "Gate", "Pavilion"].some((w) => hasWord(n.text, w))));
});

test("group names: General adds no signature-only word; South Asian trade uses General vocabulary", () => {
  // Words in a list, or written into a shape, aren't signature-only.
  const shapeText = JSON.stringify([GROUP_DATA.families, GROUP_DATA.fronts]);
  const inLists = new Set([...Object.values(GROUP_DATA.lists).flatMap((v) => v.map((e) => e.w)), ...[...shapeText.matchAll(/[A-Z][a-z]+/g)].map((m) => m[0])]);
  const signatureOnly = Object.values(GROUP_DATA.traditions.signatures)
    .flatMap((byList) => Object.values(byList).flat())
    .map((s) => (typeof s === "string" ? s : s[0]))
    .filter((w) => !inLists.has(w));
  for (const f of GROUP_FAMILIES) for (const n of run({ family: f.key }, settingsOf(f.key)[0], 1000, 12).names) {
    for (const w of signatureOnly) assert.ok(!hasWord(n.text, w), `${n.text} has ${w}`);
  }
  const southAsian = TRIBAL_TRADITIONS.find((t) => t.key === "southAsian")!;
  const flavour = Object.values(southAsian.flavour).flat().filter((w) => !inLists.has(w));
  for (const n of run({ family: "trade", tradition: "southAsian" }, "FL", 2000, 13).names) {
    for (const w of flavour) assert.ok(!hasWord(n.text, w), `${n.text} has ${w}`);
  }
});

test("group names: possessives, plurals, initials and en dashes", () => {
  assert.equal(groupPossessive("Glovers", true), "Glovers'");
  assert.equal(groupPossessive("Woolmen", true), "Woolmen's");
  assert.equal(groupPossessive("Ross", false), "Ross's");
  assert.equal(groupPossessive("[commander]", false), "[commander]'s");
  assert.equal(groupPlural("Wolf"), "Wolves");
  assert.equal(initialsOf("Northfield Heavy Industries"), "NHI");
  const partners = run({ family: "trade", type: "corp", people: "invented" }, "MR", 300, 14).names.filter((n) => n.shape === "{surname}–{surname}");
  assert.ok(partners.length > 0);
  for (const n of partners) assert.ok(n.text.includes("–") && !n.text.includes("-"), n.text);
  assert.equal(groupSetting("scifi", true), "SF");
});

// ── §16.7 Sentence ──────────────────────────────────────────────────────────

const family = (key: string) => GROUP_FAMILIES.find((f) => f.key === key)!;
const fields = (key: string, state = DEFAULT_GROUP_STATE) => groupSentence(state, family(key)).flatMap((s) => (typeof s === "string" ? [] : [s.field]));

test("group sentence: the default mystic sentence, and which links show", () => {
  assert.equal(
    groupSentenceText(groupSentence(DEFAULT_GROUP_STATE, family("mystic"))),
    "General-themed orders and faiths of any kind of the pre-industrial era, in a historic or low fantasy world, using formal or everyday names of any tone that say what they are, with real-world names for people and places.",
  );
  assert.ok(!fields("martial").includes("front"));
  // The future has two worlds (style tables brief, batch 7b), and two more (batch 7d), so its world is a link too.
  const sciFiWorld = groupSentence({ ...DEFAULT_GROUP_STATE, genre: "scifi" }, family("mystic")).find((s) => typeof s !== "string" && s.field === "fantastic");
  assert.ok(typeof sciFiWorld === "object" && sciFiWorld.fixed === undefined && sciFiWorld.text === "science fiction");
  assert.deepEqual(typeof sciFiWorld === "object" && sciFiWorld.choices.map((c) => c.label), ["science fiction", "space opera", "cyberpunk", "post-apocalyptic"]);
});

test("group sentence: resets", () => {
  // Thieves' guilds don't exist in the real modern world: the type resets to Any.
  const thieves = chooseGroup(DEFAULT_GROUP_STATE, "type", "thieves", family("underworld"));
  assert.equal(chooseGroup(thieves, "genre", "modern", family("underworld")).type, undefined);
  // Supernatural: fantasy and modern only; modern sets the fantastic switch.
  const era = groupSentence(DEFAULT_GROUP_STATE, family("supernatural")).find((s) => typeof s !== "string" && s.field === "era");
  assert.deepEqual(typeof era === "object" ? era.choices.map((c) => c.id) : [], ["pre-industrial", "industrial and modern"]);
  assert.equal(chooseGroup(DEFAULT_GROUP_STATE, "genre", "modern", family("supernatural")).fantastic, true);
  const modern = chooseGroup(DEFAULT_GROUP_STATE, "era", "industrial and modern", family("supernatural"));
  assert.deepEqual([modern.genre, modern.fantastic], ["modern", true]);
  // In a modern world the world link offers contemporary fantasy alone (plain text).
  const world = groupSentence(modern, family("supernatural")).find((s) => typeof s !== "string" && s.field === "fantastic");
  assert.ok(typeof world === "object" && world.fixed === true && world.text === "contemporary fantasy");
  // A type that can't take a front resets the front.
  const hiding = { ...DEFAULT_GROUP_STATE, front: "hide" as const };
  assert.equal(chooseGroup(hiding, "type", "holy", family("mystic")).front, "say");
  assert.equal(groupHistoryLabel(family("martial"), "fantasy", true, "germanic"), "armies and martial orders · high or epic fantasy · Germanic & Norse");
});

// ── §16.8 Presets ───────────────────────────────────────────────────────────

test("group presets: round trip, unknown family, unknown genre", () => {
  const preset = {
    packName: "Border Regiments",
    setting: "",
    description: "Germanic & Norse-themed regular units for a fantasy world of historic or low fantasy.",
    family: "martial",
    tradition: "germanic",
    groupType: "unit",
    genre: "fantasy" as const,
    fantastic: false,
    form: "any" as const,
    front: "say" as const,
    people: "invented" as const,
    tone: "any" as const,
    series: false,
  };
  const parsed = parseModulePreset(modulePresetContent(preset), "x");
  assert.deepEqual(parsed.problems, []);
  assert.deepEqual(parsed.group, preset);
  assert.equal(parsed.preset, undefined);
  const unknown = parseModulePreset("---\ntype: module-preset\nmodule: group-names\nfamily: pirates\n---\n", "P");
  assert.deepEqual(unknown.problems, ["Unknown family “pirates”."]);
  assert.equal(unknown.group, undefined);
  const genre = parseModulePreset("---\ntype: module-preset\nmodule: group-names\nfamily: mystic\ngenre: steampunk\n---\n", "P");
  assert.deepEqual(genre.problems, ["Unknown genre “steampunk”."]);
  assert.equal(genre.group!.genre, "fantasy");
});

// ── Tone and series brief §9 ────────────────────────────────────────────────

import { readFileSync } from "node:fs";
import { GROUP_TONES, shapeTones, TONE_OPPOSITES, type GroupTone, type GroupToneChoice } from "../src/groups/engine";

const TONE_BRIEF = readFileSync("docs/group-tone-and-series-brief.md", "utf8");
const briefSection = (from: string, to: string) => TONE_BRIEF.slice(TONE_BRIEF.indexOf(from), TONE_BRIEF.indexOf(to));
const TYPE_BY_KEY = new Map(GROUP_FAMILIES.flatMap((f) => f.types.map((t) => [t.key, t] as const)));

// §9.1 Data

test("tone: no stray fragments; words start with a capital (bar brandEnd, townSuffix and a leading 'the')", () => {
  for (const [name, entries] of Object.entries(GROUP_DATA.lists)) {
    for (const e of entries) {
      assert.ok(!/[()§×]/.test(e.w), `${name}: ${e.w}`);
      if (name === "brandEnd" || name === "townSuffix") continue;
      const first = e.w.replace(/^the /, "");
      assert.ok(!/^[a-z]/.test(first), `${name}: ${e.w}`);
    }
  }
  assert.ok(!GROUP_DATA.lists.creatures.some((e) => e.w === "elsewhere)"));
  assert.ok(!GROUP_DATA.lists.nickTrait.some((e) => e.w === "§12)"));
});

test("tone: every tag is a tone, and every listTones key names a list", () => {
  const ok = (ts: string[] | undefined) => (ts ?? []).every((t) => (GROUP_TONES as string[]).includes(t));
  for (const [name, ts] of Object.entries(GROUP_DATA.listTones)) {
    assert.ok(GROUP_DATA.lists[name], name);
    assert.ok(ok(ts), name);
  }
  for (const [name, entries] of Object.entries(GROUP_DATA.lists)) for (const e of entries) assert.ok(ok(e.t), `${name}: ${e.w}`);
  const shapes = [...GROUP_FAMILIES.flatMap((f) => f.types.flatMap((t) => t.shapes)), ...Object.values(GROUP_DATA.fronts).flatMap((f) => [...f.shapes, ...Object.values(f.typeShapes ?? {}).flat()])];
  for (const s of shapes) assert.ok(ok(s.t), s.p);
});

test("tone: every shape in §2.8 carries its tag, as the brief lists it", () => {
  const sec = briefSection("### 2.8", "### 2.9");
  const [typesPart, frontsPart] = sec.split("**Fronts**");
  let rows = 0;
  for (const m of typesPart.matchAll(/^\| ([\w, ]+?) \| `(.+?)` \| (\w+)/gm)) {
    if (m[1] === "Type") continue;
    for (const key of m[1].split(",").map((x) => x.trim())) {
      const shape = TYPE_BY_KEY.get(key)!.shapes.find((s) => s.p === m[2]);
      assert.ok(shape, `${key}: ${m[2]}`);
      assert.deepEqual(shape!.t, [m[3]], `${key}: ${m[2]}`);
      rows++;
    }
  }
  for (const m of frontsPart.matchAll(/^\| (\w+)(?: \((\w+)\))? \| (.+?) \| (\w+)/gm)) {
    if (m[1] === "Front") continue;
    const front = GROUP_DATA.fronts[m[1]];
    const pool = m[2] ? front.typeShapes![m[2]] : front.shapes;
    const hits = m[3] === "all shapes" ? pool : m[3] === "all other shapes" ? pool.filter((s) => s.t?.[0] === m[4]) : pool.filter((s) => s.p === m[3].replace(/`/g, ""));
    assert.ok(hits.length > 0, `${m[1]}: ${m[3]}`);
    for (const s of hits) assert.ok(s.t?.includes(m[4] as GroupTone), `${m[1]}: ${s.p}`);
    rows++;
  }
  assert.ok(rows > 200);
});

test("tone: the §2.7 word tags are in the lists", () => {
  const sec = briefSection("### 2.7", "### 2.8");
  for (const line of sec.split("\n")) {
    const m = line.match(/^\| `(\w+)`(?: †)? \| (.*) \|$/);
    if (!m) continue;
    m[2].split(" | ").forEach((cell, i) => {
      if (cell === "–" || cell === "(list tag)") return;
      for (const w of cell.split(",").map((x) => x.trim())) {
        const hits = GROUP_DATA.lists[m[1]].filter((e) => e.w === w);
        assert.ok(hits.length > 0 && hits.every((e) => e.t?.includes(GROUP_TONES[i])), `${m[1]}: ${w}`);
      }
    });
  }
});

// §9.2 Tone weighting

test("tone: Any gives exactly the batches from before the brief", () => {
  const fixture = JSON.parse(readFileSync("packages/core/tests/fixtures/group-snapshots.json", "utf8")) as Record<string, string[]>;
  const extras: Partial<GroupOptions>[] = [{}, { people: "invented", front: "may", tradition: "celtic" }, { form: "everyday", front: "hide" }];
  for (const f of GROUP_FAMILIES) for (const s of settingsOf(f.key)) {
    extras.forEach((extra, i) => {
      const names = run({ family: f.key, ...extra, tone: "any" }, s, 30, 100 + i).names.map((n) => n.text);
      assert.deepEqual(names, fixture[`${f.key} ${s} ${i}`], `${f.key} ${s} ${i}`);
    });
  }
});

test("tone: each tone lifts its own share ×1.5 and lowers its opposites", () => {
  const share = (names: GroupName[], t: GroupTone) => names.filter((n) => n.tones.includes(t)).length / Math.max(1, names.length);
  for (const f of GROUP_FAMILIES) {
    const s: GroupSetting = settingsOf(f.key).includes("FH") ? "FH" : "MF";
    const shapes = typesInSetting(f, s).flatMap((t) => t.shapes).filter((sh) => !sh.s || sh.s.includes(s));
    // 2,000 names as 20 batches of 100: one batch of 2,000 runs out of unique names for small
    // shapes ("Friends of [founder]" appears once), which caps the share whatever the weights.
    const sample = (tone: GroupToneChoice) => Array.from({ length: 20 }, (_, i) => run({ family: f.key, tone }, s, 100, 21 + i).names).flat();
    const base = sample("any");
    for (const tone of GROUP_TONES) {
      const toned = sample(tone);
      if (shapes.some((sh) => shapeTones(sh).includes(tone))) {
        assert.ok(share(toned, tone) >= 1.5 * share(base, tone), `${f.key} ${tone}: ${share(toned, tone)} vs ${share(base, tone)}`);
      }
      for (const o of TONE_OPPOSITES[tone]) {
        if (share(base, o) > 0) assert.ok(share(toned, o) < share(base, o), `${f.key} ${tone} opposes ${o}`);
      }
    }
  }
});

// §9.3 Tone never empties

test("tone: every module, setting, form, front, people mode and tone fills a batch of 20", () => {
  for (const f of GROUP_FAMILIES) for (const s of settingsOf(f.key)) for (const form of ["any", "formal", "everyday"] as GroupForm[]) {
    const fronts = typesInSetting(f, s).some(canFront) ? (["say", "hide"] as const) : (["say"] as const);
    for (const front of fronts) for (const people of ["placeholders", "invented"] as const) for (const tone of ["any", ...GROUP_TONES] as GroupToneChoice[]) {
      const batch = run({ family: f.key, form, front, people, tone }, s, 20, 4);
      assert.equal(batch.names.length, 20, `${f.key} ${s} ${form} ${front} ${people} ${tone}`);
      assert.equal(new Set(batch.names.map((n) => n.text.toLowerCase())).size, 20);
    }
  }
});

// §9.4 Series

const seriesOf = (family: string, type: string, s: GroupSetting, count: number, seed: number, extra: Partial<GroupOptions> = {}) =>
  run({ family, type, series: true, ...extra }, s, count, seed);
const familyOf = (type: string) => GROUP_FAMILIES.find((f) => f.types.some((t) => t.key === type))!.key;
const includesWord = (text: string, value: string) => {
  const t = text.toLowerCase();
  return t.includes(value.toLowerCase()) || t.includes(groupPlural(value).toLowerCase());
};

test("series: needs a type", () => {
  assert.throws(() => run({ family: "martial", series: true }, "FH", 5), /Series needs a type/);
});

test("series: a counter counts upwards with the rest locked", () => {
  let found = 0;
  for (let seed = 1; seed < 3000 && found < 5; seed++) {
    const batch = seriesOf("martial", "unit", "FH", 5, seed, { people: "invented" });
    if (batch.names[0]?.shape !== "{ordinal} {town} {arm}") continue;
    found++;
    const parts = batch.names.map((n) => n.text.match(/^(\d+)(?:st|nd|rd|th) (.+)$/)!);
    assert.ok(parts.every((p) => p && p[2] === parts[0][2]), batch.names.map((n) => n.text).join(" / "));
    for (let i = 1; i < parts.length; i++) assert.ok(Number(parts[i][1]) > Number(parts[i - 1][1]));
    assert.ok(batch.names.every((n) => n.series?.counter === "ordinal"));
  }
  assert.ok(found > 0);
});

test("series: every name keeps the first shape or the anchor value, across types and settings", () => {
  for (const f of GROUP_FAMILIES) for (const s of settingsOf(f.key)) for (const type of typesInSetting(f, s)) {
    for (let seed = 1; seed <= 200; seed++) {
      const batch = seriesOf(f.key, type.key, s, 5, seed);
      const first = batch.names[0];
      if (!first) continue;
      for (const n of batch.names) {
        const value = n.series?.value;
        assert.ok(n.shape === first.shape || (value && includesWord(n.text, value)), `${type.key} ${s} ${seed}: ${n.text} (${first.text})`);
        if (n.series?.anchor && value) assert.ok(includesWord(n.text, value), `${type.key} ${s} ${seed}: ${n.text} lacks ${value}`);
      }
    }
  }
});

test("series: in placeholder mode no anchor is a placeholder owner token", () => {
  for (const f of GROUP_FAMILIES) for (const s of settingsOf(f.key)) for (const type of typesInSetting(f, s)) {
    for (let seed = 1; seed <= 40; seed++) {
      const anchor = seriesOf(f.key, type.key, s, 5, seed).names[0]?.series?.anchor;
      assert.ok(!anchor || !["town", "surname", "house"].includes(anchor), `${type.key} ${s} ${seed}: ${anchor}`);
    }
  }
});

test("series: syndicate families top up with fronts that share the surname", () => {
  let series = 0;
  let withFront = 0;
  for (let seed = 1; seed < 20000 && series < 200; seed++) {
    const batch = seriesOf("underworld", "syndicate", "FH", 5, seed, { front: "may", people: "invented" });
    if (batch.names[0]?.shape !== "the {surname} Family") continue;
    series++;
    const surname = batch.names[0].series!.value!;
    if (batch.names.some((n) => n.front && n.text.includes(surname))) withFront++;
  }
  assert.ok(series >= 50, `only ${series} family series`);
  assert.ok(withFront / series >= 0.25, `${withFront} of ${series}`);
});

test("series: with tone Any the first shape's tone holds for the series", () => {
  for (const type of ["unit", "syndicate", "holy", "fey", "corp"]) {
    const family = familyOf(type);
    const s: GroupSetting = TYPE_BY_KEY.get(type)!.settings[0];
    for (let seed = 1; seed <= 30; seed++) {
      const batch = seriesOf(family, type, s, 5, seed);
      if (batch.names.length === 0) continue;
      const shape = [...TYPE_BY_KEY.get(type)!.shapes, ...Object.values(GROUP_DATA.fronts).flatMap((fr) => [...fr.shapes, ...Object.values(fr.typeShapes ?? {}).flat()])].find((sh) => sh.p === batch.names[0].shape);
      const expected = (shape ? shapeTones(shape)[0] : undefined) ?? "any";
      assert.equal(batch.seriesTone, expected, `${type} ${seed}`);
    }
  }
  assert.equal(seriesOf("martial", "unit", "FH", 5, 1, { tone: "grim" }).seriesTone, "grim");
});

test("series: an {ordinalWord} series of 20 stops at the end of the list, with the notice", () => {
  let found = false;
  for (let seed = 1; seed < 5000 && !found; seed++) {
    const batch = seriesOf("martial", "unit", "FH", 20, seed);
    if (batch.names[0]?.series?.counter !== "ordinalWord") continue;
    found = true;
    assert.ok(batch.names.length <= 13);
    assert.ok(batch.notices.includes(`Only ${batch.names.length} names could be generated.`));
  }
  assert.ok(found);
});

// §9.5 Sentence

test("tone sentence: default text, tone between form and front, series only with a type", () => {
  assert.equal(
    groupSentenceText(groupSentence(DEFAULT_GROUP_STATE, family("mystic"))),
    "General-themed orders and faiths of any kind of the pre-industrial era, in a historic or low fantasy world, using formal or everyday names of any tone that say what they are, with real-world names for people and places.",
  );
  const order = fields("underworld", { ...DEFAULT_GROUP_STATE, type: "syndicate" });
  assert.deepEqual(order.slice(order.indexOf("form"), order.indexOf("form") + 3), ["form", "tone", "front"]);
  assert.ok(!fields("martial").includes("series"));
  assert.equal(order.at(-1), "series");
  const unit = { ...DEFAULT_GROUP_STATE, type: "unit", series: true, tone: "grim" as const };
  assert.ok(
    groupSentenceText(groupSentence(unit, family("martial"))).endsWith("names with a grim edge, with real-world names for people and places, as one related set."),
  );
  assert.equal(chooseGroup(unit, "type", undefined, family("martial")).series, false);
  assert.equal(chooseGroup(unit, "type", undefined, family("martial")).tone, "grim");
  assert.equal(chooseGroup(DEFAULT_GROUP_STATE, "series", "on", family("martial")).series, false);
});

// §9.6 Presets and history

test("tone presets: round trip, series without a type, older presets", () => {
  const preset = {
    packName: "Grim Rifles",
    setting: "",
    description: "x",
    family: "martial",
    tradition: "general",
    groupType: "unit",
    genre: "fantasy" as const,
    fantastic: false,
    form: "any" as const,
    front: "say" as const,
    people: "placeholders" as const,
    tone: "grim" as const,
    series: true,
  };
  const parsed = parseModulePreset(modulePresetContent(preset), "x");
  assert.deepEqual(parsed.problems, []);
  assert.deepEqual(parsed.group, preset);
  const anyType = parseModulePreset(modulePresetContent({ ...preset, groupType: "any" }), "x");
  assert.deepEqual(anyType.problems, ["Series needs a type."]);
  assert.equal(anyType.group!.series, false);
  const older = parseModulePreset("---\ntype: module-preset\nmodule: group-names\nfamily: mystic\n---\n", "P");
  assert.deepEqual(older.problems, []);
  assert.equal(older.group!.tone, "any");
  assert.equal(older.group!.series, false);
  const odd = parseModulePreset("---\ntype: module-preset\nmodule: group-names\nfamily: mystic\ntone: jolly\n---\n", "P");
  assert.deepEqual(odd.problems, ["Unknown tone “jolly”."]);
});

test("tone history: ' · grim · series' only when set", () => {
  assert.equal(
    groupHistoryLabel(family("martial"), "fantasy", false, "germanic", "grim", true),
    "armies and martial orders · historic or low fantasy · Germanic & Norse · grim · series",
  );
  assert.equal(groupHistoryLabel(family("martial"), "fantasy", false, "germanic", "any", false), "armies and martial orders · historic or low fantasy · Germanic & Norse");
});

// ── Companies and trading powers brief §12 ──────────────────────────────────

import { historySection, SECTION_LABELS } from "../src/sections";

const CO_BRIEF = readFileSync("docs/companies-and-trading-powers-brief.md", "utf8");
const coSection = (from: string, to: string) => CO_BRIEF.slice(CO_BRIEF.indexOf(from), CO_BRIEF.indexOf(to));
const TRADE = family("trade");
const NEW_TRADE_TYPES = ["chartered", "colonial", "resource", "league", "industrial"];
// Type keys repeat across families (power's league); look trade types up in the trade family.
const TRADE_TYPE = new Map(TRADE.types.map((t) => [t.key, t] as const));
const CODES: Record<string, GroupSetting[] | undefined> = { all: undefined, "FL FH MR MF": ["FL", "FH", "MR", "MF"], "MR MF": ["MR", "MF"], "MR MF SF": ["MR", "MF", "SF"], SF: ["SF"], "FL FH SF": ["FL", "FH", "SF"] };

// §12.1 Data

test("companies: the trade family's eleven types, label and any phrase", () => {
  assert.equal(TRADE.label, "guilds, companies, and trade");
  assert.equal(TRADE.any, "guilds and companies of any kind");
  const rows = [...coSection("## 2. Type line-up", "**Descriptions").matchAll(/^\| `(\w+)` \| (.+?) \| (.+?) \| (.+?) \| (\d+) \| – \| (\w+) \| (yes|no) \|$/gm)];
  assert.deepEqual(TRADE.types.map((t) => t.key), rows.map((r) => r[1]));
  for (const [, key, menu, sentence, settings, weight, person, commodity] of rows) {
    const t = TRADE.types.find((x) => x.key === key)!;
    assert.deepEqual([t.menu, t.sentence, t.weight, t.person, !!t.commodity], [menu, sentence, Number(weight), person, commodity === "yes"], key);
    // Batch 7c: steampunk offers every type that the real modern world has, but for the present day's corporation.
    const steam = key !== "corp";
    // Batch 7d: so do dieselpunk and the post-apocalyptic world; cyberpunk offers every type that the real modern world or the future has.
    const offers = (s: GroupSetting): boolean => {
      const from = CODES[settings] ?? GROUP_SETTINGS;
      if (s === "SP" || s === "DP" || s === "PA") return steam && from.includes("MR");
      return s === "CP" ? from.includes("MR") || from.includes("SF") : from.includes(s);
    };
    assert.deepEqual(t.settings, GROUP_SETTINGS.filter(offers), key);
  }
});

test("companies: every list and shape in §3–§4 exists, as the brief gives it", () => {
  for (const m of coSection("## 3. Shared lists", "### 3.5").matchAll(/^\| `(\w+)`/gm)) {
    assert.ok(GROUP_DATA.lists[m[1]] || GROUP_DATA.patterns[m[1]], m[1]);
  }
  assert.ok(GROUP_DATA.lists.resGoods && GROUP_DATA.lists.resGoodsMetal && GROUP_DATA.patterns.mineLandPlace);
  const sections: [string, string, string | undefined][] = [
    ["### 4.1", "### 4.2", "chartered"],
    ["### 4.2", "### 4.3", "colonial"],
    ["### 4.3", "### 4.4", "resource"],
    ["### 4.4", "### 4.5", "league"],
    ["### 4.5", "### 4.6", "industrial"],
    ["### 4.6", "### 4.7", undefined],
  ];
  let count = 0;
  for (const [from, to, typeKey] of sections) {
    for (const line of coSection(from, to).split("\n")) {
      const cells = line.split(" | ").map((c) => c.replace(/^\| ?|\s*\|$/g, "").trim());
      if (!line.startsWith("| ") || !line.includes("`")) continue;
      const [key, ...rest] = typeKey ? [typeKey, ...cells] : cells;
      const [p, f, w, s, t] = rest;
      const shape = TRADE_TYPE.get(key)!.shapes.find((x) => x.p === p.replace(/`/g, ""));
      assert.ok(shape, `${key}: ${p}`);
      assert.deepEqual([shape!.f, shape!.w, shape!.s, shape!.t?.[0]], [f, Number(w), CODES[s], t === "–" ? undefined : t], `${key}: ${p}`);
      count++;
    }
  }
  assert.equal(count, 56);
  for (const [, entries] of Object.entries(GROUP_DATA.lists)) for (const e of entries) assert.ok((e.x ?? 1) > 0);
  for (const [, ps] of Object.entries(GROUP_DATA.patterns)) for (const p of ps) assert.ok(p.w > 0);
});

test("companies: no word holds a stray mark", () => {
  for (const [name, entries] of Object.entries(GROUP_DATA.lists)) for (const e of entries) assert.ok(!/[()§×?→]/.test(e.w), `${name}: ${e.w}`);
});

test("companies: every §4.7 series anchor names a token in its shape", () => {
  let rows = 0;
  for (const m of coSection("### 4.7", "## 5.").matchAll(/^\| (\w+) \| `(.+?)` \| `(\w+)` \|$/gm)) {
    const shape = TRADE_TYPE.get(m[1])!.shapes.find((s) => s.p === m[2])!;
    assert.ok(shape, m[2]);
    assert.equal(shape.sa, m[3]);
    assert.ok(tokensOf(shape.p).includes(m[3]), m[2]);
    rows++;
  }
  assert.equal(rows, 10);
});

// §12.2 Coverage

/** With placeholders the brief's shapes allow fewer than 20 names here: colonial everyday shapes give
 * 4 frontiers, 9 new lands and three "[place]" names; industrial formal shapes in the past give
 * "[place] Industrial Syndicate/Consortium" and "[place] Canal/Water Works/Turnpike Company". */
const PLACEHOLDER_CEILINGS: Record<string, number> = {
  ...Object.fromEntries(["FL", "FH", "SP", "MR", "MF", "DP", "PA", "CP"].map((s) => [`colonial ${s} everyday`, 16])),
  "industrial FL formal": 5,
  "industrial FH formal": 5,
};

test("companies: every new type, setting, form, people mode and tone fills a batch of 20", () => {
  for (const [key, ceiling] of Object.entries(PLACEHOLDER_CEILINGS)) {
    const [type, s, form] = key.split(" ") as [string, GroupSetting, GroupForm];
    assert.equal(run({ family: "trade", type, form }, s, 100, 4).names.length, ceiling, key);
  }
  for (const type of NEW_TRADE_TYPES) for (const s of TRADE_TYPE.get(type)!.settings) for (const form of ["any", "formal", "everyday"] as GroupForm[]) {
    for (const people of ["placeholders", "invented"] as const) for (const tone of ["any", ...GROUP_TONES] as GroupToneChoice[]) {
      if (people === "placeholders" && PLACEHOLDER_CEILINGS[`${type} ${s} ${form}`]) continue;
      const batch = run({ family: "trade", type, form, people, tone }, s, 20, 4);
      assert.equal(batch.names.length, 20, `${type} ${s} ${form} ${people} ${tone}: ${batch.notices.join(" ")}`);
      assert.equal(new Set(batch.names.map((n) => n.text.toLowerCase())).size, 20);
      for (const n of batch.names) {
        const counted = n.text.split(" ").filter((w, i) => w !== "&" && !(i === 0 && w === "the") && !["of", "the", "and", "for", "in", "at", "by", "on", "to", "from"].includes(w.toLowerCase()));
        assert.ok(counted.length <= (n.form === "E" ? 5 : 8), n.text);
      }
    }
  }
});

// §12.3 Rename and history

test("companies: the renamed label, and history rows under either label", () => {
  assert.equal(SECTION_LABELS.tradeGuilds, "guilds, companies, and trade");
  assert.equal(historySection("guilds and trading houses · historic or low fantasy · General"), "tradeGuilds");
  assert.equal(historySection("guilds, companies, and trade · historic or low fantasy · General"), "tradeGuilds");
  assert.equal(groupHistoryLabel(TRADE, "fantasy", false, "general"), "guilds, companies, and trade · historic or low fantasy · General");
});

// §12.4 Realms-only words

test("companies: the trade family never says Territory, Dominion, Authority and the rest", () => {
  const words = ["Territory", "Territories", "Dominion", "Authority", "Directorate", "Charter Zone", "Governance Zone", "Protectorate"];
  for (const type of TRADE.types) {
    const names = type.settings.flatMap((s, i) => run({ family: "trade", type: type.key, people: "invented" }, s, Math.ceil(5000 / type.settings.length), 30 + i).names);
    for (const n of names) for (const w of words) assert.ok(!hasWord(n.text, w), `${type.key}: ${n.text}`);
  }
});

// §12.5 Commodity

import { findCommodity, GROUP_COMMODITIES } from "../src/groups/engine";

const COMMODITY_TYPES = ["merchant", "chartered", "resource", "league", "industrial", "caravan"];
const hasCommodityWord = (text: string, key: string) => findCommodity(key)!.words.some((e) => hasWord(text, e.w));

test("companies sentence: the commodity link shows for Any and the types that deal in goods", () => {
  assert.ok(fields("trade").includes("commodity"));
  for (const t of TRADE.types) {
    const state = { ...DEFAULT_GROUP_STATE, genre: "modern" as const, type: t.key };
    assert.equal(fields("trade", state).includes("commodity"), COMMODITY_TYPES.includes(t.key), t.key);
  }
  assert.ok(!fields("martial").includes("commodity"));
  const spice = chooseGroup({ ...DEFAULT_GROUP_STATE, type: "chartered" }, "commodity", "spice", TRADE);
  assert.ok(groupSentenceText(groupSentence(spice, TRADE)).startsWith("General-themed chartered companies dealing in spices and dyes, of the pre-industrial era"));
  assert.equal(chooseGroup(spice, "genre", "scifi", TRADE).commodity, "any");
  assert.equal(chooseGroup(spice, "type", "colonial", TRADE).commodity, "any");
  assert.equal(chooseGroup(spice, "type", "merchant", TRADE).commodity, "spice");
});

test("companies: a commodity narrows {goods} and lifts the shapes that name goods", () => {
  const names = Array.from({ length: 100 }, (_, i) => run({ family: "trade", type: "chartered", commodity: "spice" }, "FL", 20, 50 + i).names).flat();
  assert.equal(names.length, 2000);
  for (const n of names.filter((x) => x.shape.includes("{goods}"))) assert.ok(hasCommodityWord(n.text, "spice"), n.text);
  assert.ok(names.filter((n) => hasCommodityWord(n.text, "spice")).length / names.length >= 0.3);
  // Type Any draws only the types that deal in goods.
  for (const s of ["FL", "MR", "SF"] as GroupSetting[]) {
    const commodity = s === "SF" ? "ore" : "metals";
    for (const n of run({ family: "trade", commodity }, s, 500, 51).names) assert.ok(COMMODITY_TYPES.includes(n.type), `${s}: ${n.type}`);
  }
  // Spices share nothing with resGoods: no shape that uses it.
  for (const s of ["FL", "MR"] as GroupSetting[]) {
    for (const n of run({ family: "trade", type: "resource", commodity: "spice" }, s, 300, 52).names) assert.ok(!/\{resGoods|\{mineLandPlace/.test(n.shape), n.shape);
  }
  const unavailable = run({ family: "trade", type: "chartered", commodity: "ice" }, "FL", 5, 53);
  assert.ok(unavailable.notices.includes("Commodity “ice” isn't available here."));
});

test("companies: no commodity or goods list holds a word that is never a commodity", () => {
  const never = /\b(people|slaves?|opium|ivory|sugar|tobacco|rubber)\b/i;
  for (const c of GROUP_COMMODITIES) for (const e of c.words) assert.ok(!never.test(e.w), `${c.key}: ${e.w}`);
  for (const list of ["goods", "resGoods", "resGoodsMetal", "regionQual"]) for (const e of GROUP_DATA.lists[list]) assert.ok(!never.test(e.w), `${list}: ${e.w}`);
});

// §12.6 Sister companies

test("companies series: sister companies hold the compass word across types", () => {
  let series = 0;
  let mixed = 0;
  for (let seed = 1; seed < 20000 && series < 200; seed++) {
    const batch = run({ family: "trade", type: "chartered", series: true }, "FL", 5, seed);
    if (batch.names[0]?.shape !== "{compass} {seaWord} {tradeActivity} Company") continue;
    series++;
    const compass = batch.names[0].text.split(" ")[0];
    assert.equal(batch.names.length, 5);
    for (const n of batch.names) assert.ok(hasWord(n.text, compass), `${n.text} lacks ${compass}`);
    if (batch.names.some((n) => n.type !== "chartered")) mixed++;
  }
  assert.equal(series, 200);
  assert.ok(mixed / series >= 0.25, `${mixed} of ${series}`);
});

test("companies series: with a town anchor every name holds the town", () => {
  for (const type of TRADE.types) for (const s of type.settings) {
    let found = 0;
    for (let seed = 1; seed < 400 && found < 10; seed++) {
      const batch = run({ family: "trade", type: type.key, series: true, people: "invented" }, s, 5, seed);
      if (batch.names[0]?.series?.anchor !== "town") continue;
      found++;
      const town = batch.names[0].series.value!;
      for (const n of batch.names) assert.ok(n.text.toLowerCase().includes(town.toLowerCase()), `${type.key} ${s}: ${n.text} lacks ${town}`);
    }
  }
});

// §12.7 Safeguards and presets

test("companies: no block-list match or banned word in 5,000 names per new type", () => {
  const norm = (s: string) => s.toLowerCase().replace(/^the /, "");
  const block = new Set(GROUP_DATA.safeguards.block.map(norm));
  const banned = [...TRIBAL_DATA.safeguards.banned, ...GROUP_DATA.safeguards.banned];
  for (const type of NEW_TRADE_TYPES) {
    const settings = TRADE_TYPE.get(type)!.settings;
    const names = settings.flatMap((s, i) => run({ family: "trade", type, people: "invented" }, s, Math.ceil(5000 / settings.length), 60 + i).names);
    for (const n of names) {
      assert.ok(!block.has(norm(n.text)), n.text);
      for (const b of banned) assert.ok(!hasWord(n.text.toLowerCase(), b.toLowerCase()), `${n.text}: ${b}`);
    }
  }
});

test("companies presets: commodity round trip, unavailable commodity, older presets", () => {
  const preset = {
    packName: "Metal Traders",
    setting: "",
    description: "x",
    family: "trade",
    tradition: "general",
    groupType: "resource",
    genre: "fantasy" as const,
    fantastic: false,
    form: "any" as const,
    front: "say" as const,
    people: "placeholders" as const,
    tone: "any" as const,
    series: false,
    commodity: "metals",
  };
  const parsed = parseModulePreset(modulePresetContent(preset), "x");
  assert.deepEqual(parsed.problems, []);
  assert.deepEqual(parsed.group, preset);
  const ice = parseModulePreset(modulePresetContent({ ...preset, commodity: "ice" }), "x");
  assert.deepEqual(ice.problems, ["Commodity “ice” isn't available here."]);
  assert.equal(ice.group!.commodity, "any");
  const older = parseModulePreset("---\ntype: module-preset\nmodule: group-names\nfamily: trade\n---\n", "P");
  assert.deepEqual(older.problems, []);
  assert.equal(older.group!.commodity, "any");
  // Read only for the trade family.
  const martial = parseModulePreset("---\ntype: module-preset\nmodule: group-names\nfamily: martial\ncommodity: metals\n---\n", "P");
  assert.equal(martial.group!.commodity, undefined);
});
