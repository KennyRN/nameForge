// Runs the plugin's own modal without a screen: a names folder in memory, the real NameForgeModal over tests/stubs/obsidian.ts, and helpers to read its sentence, click its links and generate.
// The regression snapshot (tests/fixtures/coreSnapshot.ts) is taken through this, so it records what the plugin does and not a second copy of its glue.
// The browser build is an ES module, which the test bundle needs.
import * as yaml from "../../node_modules/yaml/browser/index.js";
import { NameForgeModal, type NameForgeSettings } from "../../src/modal";
import { type NameForgeSection, RETIRED_SECTIONS } from "../../packages/core/src/sections";
import { headless, type MenuItem, TFile, TFolder } from "../stubs/obsidian";
import { FakeElement } from "./fakeDom";

export const NAMES_FOLDER = "Names";

/** A folder of notes in memory, with the parts of Obsidian's vault and link resolver nameForge uses. */
export class FakeVault {
  private files = new Map<string, TFile>();
  private folders = new Map<string, TFolder>();
  adapter = { exists: async (path: string) => this.files.has(path) || this.folders.has(path) };
  constructor(notes: Record<string, string>) {
    this.folders.set(NAMES_FOLDER, new TFolder(NAMES_FOLDER));
    for (const [name, content] of Object.entries(notes)) this.write(`${NAMES_FOLDER}/${name}.md`, content);
  }
  write(path: string, content: string): TFile {
    let file = this.files.get(path);
    if (!file) {
      file = new TFile(path);
      this.files.set(path, file);
      this.folders.get(path.slice(0, path.lastIndexOf("/")))?.children.push(file);
    }
    file.content = content;
    file.stat.mtime++;
    return file;
  }
  read(path: string): string | undefined { return this.files.get(path)?.content; }
  cachedRead = async (file: TFile) => file.content;
  modify = async (file: TFile, content: string) => void this.write(file.path, content);
  create = async (path: string, content: string) => this.write(path, content);
  createFolder = async (path: string) => void this.folders.set(path, new TFolder(path));
  getFileByPath = (path: string) => this.files.get(path) ?? null;
  getFolderByPath = (path: string) => this.folders.get(path) ?? null;
  getAbstractFileByPath = (path: string) => this.files.get(path) ?? this.folders.get(path) ?? null;
  getMarkdownFiles = () => [...this.files.values()];
  /** A link by path or by file name, as Obsidian finds it where names are unique. */
  resolve = (link: string) => this.files.get(link) ?? this.files.get(`${link}.md`) ?? [...this.files.values()].find((f) => f.basename === link) ?? null;
}

let ready = false;
function installGlobals(): void {
  if (ready) return;
  ready = true;
  headless.yaml = { parse: (text) => yaml.parse(text), stringify: (value) => yaml.stringify(value) };
  const g = globalThis as Record<string, unknown>;
  g.window = { requestAnimationFrame: (run: () => void) => setImmediate(run), setTimeout: (run: () => void) => setImmediate(run) };
  g.createDiv = (options?: object) => new FakeElement("div").createDiv(options);
  g.activeDocument = new FakeElement("body");
  g.ResizeObserver = class { observe() {} disconnect() {} };
}

/** Lets everything the last click started finish: the vault answers at once, so a run of idle turns is enough. */
const settle = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setImmediate(r)); };

/** The modal's members the harness reads. Private in the modal, and the same after the package move. */
interface Inside {
  contextRowEl: FakeElement;
  sectionSentenceEl: FakeElement;
  resultsEl: FakeElement;
  statusEl: FakeElement;
  seedInputEl: FakeElement;
  seedLocked: boolean;
  generationCount: number;
  ageingSourceInput: FakeElement | null;
  packDropdownMenuEl: FakeElement;
  openPresetButton: FakeElement;
  activeSection: NameForgeSection;
  switchSection(section: NameForgeSection): void;
  refreshPackDropdown(): Promise<void>;
  loadPack(path: string): Promise<void>;
  generateSelectedCount(): Promise<void>;
  openSavePreset(): Promise<void>;
  openPresetInModule(): Promise<void>;
}

export interface Run { lines: string[]; status: string; notices: string[]; history: string; block?: string; /** The error, where the run threw. */ failed?: string }
export interface MenuEntry { title: string; checked: boolean; disabled: boolean }

export class Headless {
  readonly vault: FakeVault;
  readonly settings: NameForgeSettings = { folderPath: NAMES_FOLDER, namesFilePath: "", packName: "", faithfulness: 2, strictness: 3 };
  private inside!: Inside;

  constructor(notes: Record<string, string>) {
    installGlobals();
    this.vault = new FakeVault(notes);
  }

  async open(): Promise<this> {
    const app = { vault: this.vault, metadataCache: { getFirstLinkpathDest: (link: string) => this.vault.resolve(link) }, workspace: {} };
    const plugin = { app, settings: this.settings, saveSettings: async () => undefined };
    const modal = new NameForgeModal(app as never, plugin as never, this.settings);
    this.plugin = plugin;
    this.inside = modal as unknown as Inside;
    modal.open();
    await settle();
    return this;
  }
  private plugin!: { settings: NameForgeSettings };

  async section(section: NameForgeSection): Promise<void> {
    this.inside.switchSection(section);
    await settle();
  }
  get activeSection(): NameForgeSection { return this.inside.activeSection; }
  private sentenceEl(): FakeElement { return this.inside.activeSection === "markov" ? this.inside.sectionSentenceEl : this.inside.contextRowEl; }
  /** Whether the sentence is on show. A retired module builds its sentence but no screen shows it; its presets still run, so it is read all the same. */
  private sentenceShown(): boolean { return this.sentenceEl().isShown() || RETIRED_SECTIONS.includes(this.inside.activeSection); }
  sentence(): string { return this.sentenceShown() ? this.sentenceEl().textContent : ""; }
  links(): FakeElement[] { return this.sentenceShown() ? this.sentenceEl().querySelectorAll("a") : []; }
  status(): string { return this.inside.statusEl.textContent; }

  /** Opens a link's menu and gives its entries. */
  async menu(link: FakeElement): Promise<MenuItem[]> {
    headless.menu = undefined;
    link.click();
    await settle();
    return ((headless.menu as { items: (MenuItem | "separator")[] } | undefined)?.items ?? []).filter((i): i is MenuItem => i !== "separator");
  }
  async pick(item: MenuItem): Promise<void> {
    item.run?.();
    await settle();
  }

  /** Types into the module's own text box, where it has one. */
  type(text: string): void {
    const box = this.inside.activeSection === "nameAgeing" ? this.inside.ageingSourceInput : this.inside.contextRowEl.querySelector("textarea");
    if (!box) return;
    box.value = text;
    box.trigger("input");
    box.trigger("change");
  }

  packs(): string[] { return this.inside.packDropdownMenuEl.children.map((c) => c.textContent); }
  async load(name: string): Promise<void> {
    await this.inside.loadPack(`${NAMES_FOLDER}/${name}.md`);
    await settle();
  }

  async generate(seed: number, count = 12): Promise<Run> {
    this.inside.generationCount = count;
    this.inside.seedLocked = true;
    this.inside.seedInputEl.value = String(seed);
    const before = headless.notices.length;
    this.plugin.settings.previousGenerations = [];
    this.plugin.settings.ageingHistory = [];
    this.inside.statusEl.textContent = "";
    let failed: string | undefined;
    try {
      await this.inside.generateSelectedCount();
    } catch (error) {
      // In the plugin a run that throws leaves the last results on show and says nothing; here it is part of the record.
      failed = error instanceof Error ? error.message : String(error);
    }
    if (failed !== undefined) return { lines: [], status: this.inside.statusEl.textContent, notices: headless.notices.slice(before), history: "", failed };
    const entry = this.plugin.settings.previousGenerations[0];
    const aged = this.plugin.settings.ageingHistory[0];
    const lis = this.inside.resultsEl.querySelectorAll("li");
    const parts = (el: FakeElement) => (el.children.length > 0 ? leaves(el).join(" ¦ ") : el.textContent);
    return {
      lines: lis.length > 0 ? lis.map(parts) : leaves(this.inside.resultsEl),
      status: this.inside.statusEl.textContent,
      notices: headless.notices.slice(before),
      history: entry ? `${entry.packName} (${entry.count}) ${entry.seed}` : aged ? `${aged.label} ${aged.seed}` : "",
      ...(entry?.block ? { block: entry.block } : {}),
    };
  }

  /** Saves the module's setup as a preset under `name` and gives what the save box offered and the note it wrote; undefined where the module has no presets. */
  async savePreset(name: string): Promise<{ suggested: string; description: string; note: string } | undefined> {
    const before = headless.modals.length;
    await this.inside.openSavePreset();
    await settle();
    const box = headless.modals[before] as unknown as { name: string; description: string; onSave(name: string, description: string): Promise<boolean> } | undefined;
    if (!box) return undefined;
    await box.onSave(name, box.description);
    await settle();
    return { suggested: box.name, description: box.description, note: this.vault.read(`${NAMES_FOLDER}/${name}.md`) ?? "" };
  }

  /** "Open in …": the loaded preset, opened in its own module. */
  async openInModule(): Promise<void> {
    await this.inside.openPresetInModule();
    await settle();
  }
}

/** The text of every innermost element, in reading order, leaving out the buttons and boxes. */
export function leaves(el: FakeElement): string[] {
  if (["BUTTON", "INPUT", "SELECT"].includes(el.tagName)) return [];
  if (el.children.length === 0) return el.textContent ? [el.textContent] : [];
  const own = el.children.flatMap(leaves);
  const inner = el.children.map((c) => c.textContent).join("");
  return el.textContent !== inner ? [el.textContent] : own;
}
