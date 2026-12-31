// Drives the package's own definitions the way the plugin's modal is driven (headlessModal.ts), so that the regression snapshot can be replayed against either.
// It draws what a host would draw, no more: segments as links, choices as menu entries, results as lines.
import * as yaml from "../../node_modules/yaml/browser/index.js";
import { createGenerators, type Generators } from "../../packages/core/src/registry/generators";
import type { GenerateResult, ModuleContext, ModuleDefinition, NotesSource, SentenceLink } from "../../packages/core/src/registry/types";
import { renderContents } from "../../src/contents/view";
import type { NameForgeSection } from "../../packages/core/src/sections";
import type { MenuItem } from "../stubs/obsidian";
import { FakeElement } from "./fakeDom";
import { FakeVault, leaves, NAMES_FOLDER, type Run } from "./headlessModal";

const YAML = { parse: (text: string) => yaml.parse(text) as unknown, stringify: (value: unknown) => yaml.stringify(value) as string };
let shared: Generators | undefined;
const generators = () => (shared ??= createGenerators({ yaml: YAML, extraData: [] }));

export class CoreDriver {
  readonly vault: FakeVault;
  private readonly source: NotesSource;
  private readonly states = new Map<NameForgeSection, unknown>();
  private ctx!: ModuleContext;
  private links_: { el: FakeElement; link: SentenceLink }[] = [];
  private loaded: string | undefined;
  private results = new FakeElement("div");
  private statusText = "";
  private pending: string[] = [];
  activeSection: NameForgeSection = "markov";

  constructor(notes: Record<string, string>) {
    this.vault = new FakeVault(notes);
    const ref = (path: string, basename: string) => ({ path, basename, read: async () => this.vault.read(path)! });
    this.source = {
      list: () => this.vault.getFolderByPath(NAMES_FOLDER)!.children.map((f) => ref(f.path, (f as { basename: string }).basename)),
      resolve: (link) => {
        const file = this.vault.resolve(link);
        return file ? ref(file.path, file.basename) : undefined;
      },
    };
  }

  private get module(): ModuleDefinition { return generators().module(this.activeSection); }
  private get state(): unknown {
    if (!this.states.has(this.activeSection)) this.states.set(this.activeSection, this.module.defaultState());
    return this.states.get(this.activeSection);
  }
  private set state(state: unknown) { this.states.set(this.activeSection, state); }

  async section(section: NameForgeSection): Promise<void> {
    this.activeSection = section;
    this.ctx = await this.module.prepare(this.source);
    this.draw();
  }
  private row = new FakeElement("div");
  private draw(): void {
    this.row = new FakeElement("div");
    this.links_ = [];
    for (const line of this.module.sentence(this.state, this.ctx)) {
      const sentence = this.row.createDiv();
      for (const s of line) {
        if (typeof s === "string" || s.fixed) {
          sentence.appendText(typeof s === "string" ? s : s.text);
          continue;
        }
        const el = sentence.createEl("a", { cls: `nameforge-recipe-editor__sentence-link${s.muted ? " nameforge-sentence-link--muted" : ""}`, text: s.text, attr: { title: s.title } });
        this.links_.push({ el, link: s });
      }
    }
  }
  sentence(): string { return this.row.textContent; }
  links(): FakeElement[] { return this.links_.map((l) => l.el); }
  status(): string { return this.statusText; }

  async menu(el: FakeElement): Promise<MenuItem[]> {
    const { link } = this.links_.find((l) => l.el === el)!;
    const items: Partial<MenuItem>[] = [];
    if (link.choices.length === 0) items.push({ title: "No packs found", checked: false, disabled: true });
    for (const c of link.choices) {
      if (c.heading) items.push({ title: c.heading, checked: false, disabled: true });
      items.push({ title: c.label, checked: c.id === link.current, disabled: false, run: () => this.choose(link.field, c.id) });
    }
    if (link.field === "biome" || link.field === "mixLand") items.push({ title: "Edit biomes…", checked: false, disabled: false });
    return items as MenuItem[];
  }
  private choose(field: string, id: string | undefined): void {
    const before = this.state;
    this.state = this.module.choose(before, field, id, this.ctx);
    const notice = this.module.choiceNotice?.(before, this.state);
    if (notice) this.pending.push(notice);
    this.draw();
  }
  async pick(item: MenuItem): Promise<void> { item.run?.(); }

  type(text: string): void {
    const { input } = this.module;
    if (input?.shown(this.state)) this.state = input.set(this.state, text);
  }

  packs(): string[] { return (this.ctx.picker ?? []).map((p) => p.label); }
  async load(name: string): Promise<void> {
    if (this.activeSection !== "markov") return;
    this.loaded = `${NAMES_FOLDER}/${name}.md`;
    this.ctx = await this.module.prepare(this.source);
    this.state = this.module.choose(this.state, "pack", this.loaded, this.ctx);
    this.statusText = this.ctx.picker?.find((p) => p.path === this.loaded)?.notice ?? "";
    this.draw();
  }
  private note() {
    const path = this.loaded!;
    return { path, basename: path.split("/").pop()!.replace(/\.md$/, ""), read: async () => this.vault.read(path)! };
  }

  async generate(seed: number, count = 12): Promise<Run> {
    const request = { count, seed, notes: this.source, faithfulness: 2, strictness: 3 };
    let result: GenerateResult;
    this.statusText = "";
    try {
      result = await this.module.generate(this.state, request);
    } catch (error) {
      return { lines: [], status: "", notices: [], history: "", failed: error instanceof Error ? error.message : String(error) };
    }
    if (result.state !== undefined && this.activeSection !== "markov") this.state = result.state;
    if (!result.stopped) this.show(result);
    this.statusText = result.notices.join(" ");
    const lis = this.results.querySelectorAll("li");
    return {
      lines: lis.length > 0 ? lis.map((el) => (el.children.length > 0 ? leaves(el).join(" ¦ ") : el.textContent)) : leaves(this.results),
      status: this.statusText,
      notices: (result.alerts ?? []).map((a) => `nameForge: ${a}`),
      history: result.history ? `${result.history} ${result.ageing ? "" : `(${result.count}) `}${result.seed}` : "",
      ...(result.document && result.history ? { block: result.document.block } : {}),
    };
  }

  private show(result: GenerateResult): void {
    this.results = new FakeElement("div");
    const text = (el: FakeElement, t: string) => {
      for (const part of t.split(/(\[[^\]]+\])/)) if (part) part.startsWith("[") ? el.createSpan({ text: part }) : el.appendText(part);
    };
    const { kit, contents } = result;
    if (contents) {
      renderContents(this.results as never, contents, { setIcon: () => undefined, text: (el, t) => text(el as never, t), icons: { redo: "", keep: "" }, change: () => undefined });
      return;
    }
    if (!kit) {
      for (const item of result.items) {
        const li = this.results.createEl("li");
        if (item.from !== undefined) {
          for (const t of [item.from, " → ", item.text]) li.createSpan({ text: t });
          continue;
        }
        if (item.tag !== undefined || this.activeSection === "calendarNames" || this.activeSection === "skyNames") {
          li.appendText(item.text);
          if (item.tag) li.createSpan({ text: ` · ${item.tag}` });
          continue;
        }
        text(li.createDiv(), item.text);
        if (item.etymology) li.createDiv({ text: item.etymology });
      }
      if (result.items.length === 0) this.results.createEl("li", { text: result.message ?? "No names generated." });
      return;
    }
    this.results.createDiv({ text: kit.context.town });
    this.results.createDiv({ text: `${kit.summary.charAt(0).toUpperCase()}${kit.summary.slice(1)}.` });
    if (kit.ruler) {
      const ruler = this.results.createDiv();
      ruler.createSpan({ text: "Ruler: " });
      text(ruler, kit.ruler);
    }
    for (const section of kit.sections) {
      if (section.entries.length === 0) continue;
      this.results.createDiv().createSpan({ text: section.title });
      const list = this.results.createEl("ul");
      for (const e of section.entries) {
        const li = list.createEl("li");
        if (e.role) li.createSpan({ text: `${e.role}: ` });
        text(li, e.text);
        if (e.through) li.createSpan({ text: " (through the town)" });
      }
    }
  }

  async savePreset(name: string): Promise<{ suggested: string; description: string; note: string } | undefined> {
    const { preset } = this.module;
    if (!preset || preset.available?.(this.state) === false) return undefined;
    const description = this.module.sentenceText(this.state, this.ctx);
    const note = preset.write(this.state, name, description, this.ctx);
    this.vault.write(`${NAMES_FOLDER}/${name}.md`, note);
    return { suggested: preset.suggestedName(this.state, this.ctx), description, note };
  }

  async openInModule(): Promise<void> {
    const { module, state, contents } = await generators().parsePreset(this.note(), this.source, (id) => this.states.get(id));
    if (!module) return;
    this.states.set(module, state);
    await this.section(module);
    if (contents) this.show(await generators().contents.show(contents, { count: 0, notes: this.source, faithfulness: 2, strictness: 3 }));
  }
}
