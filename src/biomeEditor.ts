// The biome editor (biome editor brief): one window for every biome, a box for each of its lists in
// tabs. Choosing a biome only shows it; Save writes the lists that changed to the biome's own note
// in the names folder (biomeEditing.ts holds the rules). Duplicate makes a linked copy; Reset moves
// the user's version of a built-in to the trash.

import { App, Modal, normalizePath, Notice, setIcon, TFile } from "obsidian";
import {
  BIOME_TABS,
  type BiomeEdits,
  type BiomeFieldId,
  biomePicks,
  builtInNote,
  defaultGuide,
  duplicateNote,
  duplicateProblem,
  editBiomeNote,
  fieldBlocks,
  fieldCount,
  fieldIsTable,
  fieldKey,
  fieldLabel,
  fieldProblem,
  fieldText,
  fieldTip,
  isShapeField,
  newTerrain,
  ownSectionCount,
  suggestedPhrase,
  terrainFields,
  terrainRows,
  type TerrainRow,
  terrainsKey,
} from "nameforge-core/internal/biomeEditing";
import { type Biome, type BiomeCatalogue, biomeCatalogue, biomeChoiceId, BUILT_IN_BIOMES } from "nameforge-core/internal/biomes";
import { folderNotes, readBiomeFolder } from "./folderNames";
import { sanitizePackNameForFilename } from "nameforge-core/internal/nameParser";
import { nameClash, type NoteName, phraseProblem } from "nameforge-core/internal/noteNames";
import { ensureVaultFolder } from "./paths";

export interface BiomeEditorOptions {
  /** The names folder, where biome notes are kept. */
  folder: () => string;
  /** The biome to open on: a built-in's id or a note's path; Temperate if there's none. */
  start?: string;
  /** Called after a note is written, copied or removed. */
  onSaved?: () => void;
}

const DEFAULT_BIOME = "temperate";

export class BiomeEditorModal extends Modal {
  private catalogue: BiomeCatalogue = BUILT_IN_BIOMES;
  private bases = new Map<string, Biome>();
  private notes: NoteName[] = [];
  private current: Biome;
  private base: Biome;

  // What the user has typed since the biome was loaded.
  private texts = new Map<BiomeFieldId, string>();
  private terrains: TerrainRow[] = [];
  private guide = "";
  private phrase = "";
  private universalWords = true;

  private tab = BIOME_TABS[0].id;
  private terrainId = "";
  private select!: HTMLSelectElement;
  private resetButton!: HTMLButtonElement;
  private tabsEl!: HTMLElement;
  private bodyEl!: HTMLElement;
  private statusEl!: HTMLElement;
  private saveButton!: HTMLButtonElement;
  private busy = false;
  private closing = false;

  constructor(
    app: App,
    private readonly options: BiomeEditorOptions,
  ) {
    super(app);
    this.current = this.base = BUILT_IN_BIOMES.find(DEFAULT_BIOME)!;
  }

  onOpen() {
    this.modalEl.addClass("nameforge-biome-window");
    this.titleEl.setText("Biomes");
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("nameforge-biome-editor");

    const head = contentEl.createDiv({ cls: "nameforge-biome-editor__head" });
    this.select = head.createEl("select", { cls: "dropdown", attr: { "aria-label": "Biome" } });
    this.select.addEventListener("change", () => void this.choose(this.select.value));
    this.iconButton(head, "copy", "Duplicate this biome", () => void this.duplicate());
    this.resetButton = this.iconButton(head, "rotate-ccw", "Reset to the built-in biome", () => void this.reset());

    this.tabsEl = contentEl.createDiv({ cls: "nameforge-biome-editor__tabs", attr: { role: "tablist" } });
    this.bodyEl = contentEl.createDiv({ cls: "nameforge-biome-editor__body", attr: { role: "tabpanel" } });

    const foot = contentEl.createDiv({ cls: "nameforge-biome-editor__foot" });
    this.statusEl = foot.createDiv({ cls: "nameforge-biome-editor__status", attr: { "aria-live": "polite" } });
    this.saveButton = foot.createEl("button", { text: "Save", attr: { type: "button" } });
    this.saveButton.addEventListener("click", () => void this.save());
    foot.createEl("button", { text: "Close", attr: { type: "button" } }).addEventListener("click", () => this.close());

    void this.load(this.options.start);
  }

  onClose() {
    this.contentEl.empty();
  }

  /** Closing with unsaved changes asks first, whichever way the window is closed. */
  close() {
    if (this.closing || !this.isDirty()) {
      super.close();
      return;
    }
    void this.settleChanges().then((ok) => {
      if (!ok) return;
      this.closing = true;
      super.close();
    });
  }

  private iconButton(parent: HTMLElement, icon: string, label: string, run: () => void): HTMLButtonElement {
    const button = parent.createEl("button", { cls: "clickable-icon", attr: { type: "button", "aria-label": label } });
    setIcon(button, icon);
    button.addEventListener("click", run);
    return button;
  }

  // ── Loading ───────────────────────────────────────────────────────────────

  /** Reads the names folder and shows a biome. */
  private async load(id: string | undefined, status = "") {
    const { biomes, bases, notes } = await readBiomeFolder(this.app, folderNotes(this.app, this.options.folder()));
    this.catalogue = biomeCatalogue(biomes);
    this.bases = bases;
    this.notes = notes;
    this.select.empty();
    for (const group of biomePicks(this.catalogue)) {
      const el = this.select.createEl("optgroup", { attr: { label: group.heading } });
      for (const item of group.items) el.createEl("option", { text: item.label, value: item.id });
    }
    this.show(this.catalogue.find(id) ?? this.catalogue.find(DEFAULT_BIOME)!);
    this.statusEl.setText(status);
  }

  /** Shows a biome as it's saved. Nothing is written. */
  private show(biome: Biome) {
    this.current = biome;
    this.base = (biome.custom && this.bases.get(biome.custom.path)) || biome;
    this.texts.clear();
    this.terrains = terrainRows(biome);
    this.guide = this.savedGuide();
    this.phrase = biome.phrase;
    this.universalWords = biome.universalWords !== false;
    if (!this.terrains.some((t) => t.id === this.terrainId)) this.terrainId = (this.terrains.find((t) => t.weight > 0) ?? this.terrains[0])?.id ?? "";
    this.select.value = biomeChoiceId(biome);
    this.resetButton.toggle(!!biome.custom?.overrides);
    this.statusEl.setText("");
    this.renderTabs();
    this.renderBody();
    this.refresh();
  }

  private async choose(id: string) {
    const next = this.catalogue.find(id);
    if (!next || next === this.current) return;
    // Until the changes are settled the menu still names the biome on show.
    this.select.value = biomeChoiceId(this.current);
    if (!(await this.settleChanges())) return;
    this.show(this.catalogue.find(id) ?? next);
  }

  // ── What has changed ──────────────────────────────────────────────────────

  private get ctx() {
    return { current: this.current, base: this.base };
  }

  /** A biome of the user's own: a copy, or a note that isn't a version of a built-in. */
  private get isOwn() {
    return !!this.current.custom && !this.current.custom.overrides;
  }

  /** The description the note itself gives; an inherited one shows as the box's placeholder. */
  private savedGuide(): string {
    return this.current.guide === defaultGuide(this.current, this.base) ? "" : this.current.guide;
  }

  private textOf(id: BiomeFieldId): string {
    return this.texts.get(id) ?? fieldText(this.current, id);
  }

  private keyOf(id: BiomeFieldId, text: string): string {
    return fieldKey(id, text, fieldIsTable(this.ctx, id));
  }

  /** Changed since it was loaded. */
  private isFieldDirty(id: BiomeFieldId): boolean {
    const text = this.texts.get(id);
    return text !== undefined && this.keyOf(id, text) !== this.keyOf(id, fieldText(this.current, id));
  }

  /** Different from what the biome is based on, saved or not. */
  private isFieldOwn(id: BiomeFieldId): boolean {
    return this.keyOf(id, this.textOf(id)) !== this.keyOf(id, fieldText(this.base, id));
  }

  private areTerrainsDirty(): boolean {
    return terrainsKey(this.terrains) !== terrainsKey(terrainRows(this.current));
  }

  private edits(): BiomeEdits {
    // A terrain taken out takes its boxes with it.
    const live = (id: BiomeFieldId) => !id.includes("/") || this.terrains.some((t) => id.startsWith(`${t.id}/`));
    const fields = new Map([...this.texts].filter(([id]) => live(id) && this.isFieldDirty(id)));
    return {
      ...(fields.size > 0 ? { fields } : {}),
      ...(this.areTerrainsDirty() ? { terrains: this.terrains } : {}),
      ...(this.guide.trim() !== this.savedGuide().trim() ? { guide: this.guide } : {}),
      ...(this.isOwn && this.phrase.trim() !== this.current.phrase ? { phrase: this.phrase } : {}),
      ...(this.universalWords !== (this.current.universalWords !== false) ? { universalWords: this.universalWords } : {}),
    };
  }

  private isDirty(): boolean {
    return Object.keys(this.edits()).length > 0;
  }

  /** The first thing that stops a save, as the message to show. */
  private problem(edits: BiomeEdits): string | undefined {
    for (const [id, text] of edits.fields ?? []) {
      const table = fieldIsTable(this.ctx, id);
      if (!fieldBlocks(id, text, this.base, table)) continue;
      const terrain = this.terrains.find((t) => id.startsWith(`${t.id}/`));
      return `${terrain ? `${terrain.label}, ` : ""}${fieldLabel(id)}: ${fieldProblem(id, text, this.base, false)}`;
    }
    if (!this.terrains.some((t) => t.weight > 0)) return "Give at least one terrain a weight above 0.";
    if (edits.phrase !== undefined) {
      if (!edits.phrase.trim()) return "Give the biome a phrase.";
      return phraseProblem(edits.phrase, [...this.catalogue.all, ...this.catalogue.space], { editingPath: this.current.custom?.path });
    }
    return undefined;
  }

  // ── Drawing ───────────────────────────────────────────────────────────────

  /** The fields a tab's change mark stands for. */
  private tabFields(id: string): BiomeFieldId[] {
    return id === "terrains" ? this.terrains.flatMap(terrainFields) : BIOME_TABS.find((t) => t.id === id)!.fields;
  }

  private tabIsDirty(id: string, edits: BiomeEdits): boolean {
    if (id === "about") return edits.guide !== undefined || edits.phrase !== undefined || edits.universalWords !== undefined;
    return (id === "terrains" && !!edits.terrains) || this.tabFields(id).some((f) => edits.fields?.has(f));
  }

  private renderTabs() {
    this.tabsEl.empty();
    for (const tab of BIOME_TABS) {
      const button = this.tabsEl.createEl("button", { cls: "nameforge-biome-editor__tab", text: tab.label, attr: { type: "button", role: "tab", "data-tab": tab.id } });
      button.addEventListener("click", () => {
        this.tab = tab.id;
        this.renderBody();
        this.refresh();
      });
    }
  }

  private renderBody() {
    this.bodyEl.empty();
    if (this.tab === "about") this.renderAbout();
    else if (this.tab === "terrains") this.renderTerrains();
    else this.renderFields(this.bodyEl, this.tabFields(this.tab));
  }

  /** Save, the tab marks and the footer, after any change. */
  private refresh() {
    const edits = this.edits();
    const dirty = Object.keys(edits).length > 0;
    this.saveButton.disabled = !dirty || this.busy;
    this.saveButton.toggleClass("mod-cta", dirty);
    for (const button of Array.from(this.tabsEl.children) as HTMLElement[]) {
      const id = button.dataset.tab!;
      button.toggleClass("is-active", id === this.tab);
      button.setAttribute("aria-selected", String(id === this.tab));
      button.toggleClass("is-changed", this.tabIsDirty(id, edits));
    }
  }

  private changed() {
    this.statusEl.setText("");
    this.refresh();
  }

  private renderFields(parent: HTMLElement, ids: readonly BiomeFieldId[]) {
    const grid = parent.createDiv({ cls: "nameforge-biome-editor__grid" });
    for (const id of ids) this.renderField(grid, id);
  }

  private renderField(grid: HTMLElement, id: BiomeFieldId) {
    const field = grid.createDiv({ cls: "nameforge-biome-editor__field" });
    const head = field.createDiv({ cls: "nameforge-biome-editor__field-head" });
    head.createSpan({ cls: "nameforge-biome-editor__field-name", text: fieldLabel(id), attr: { title: fieldTip(id) } });
    const count = head.createSpan({ cls: "nameforge-biome-editor__count" });
    const mark = head.createSpan({ cls: "nameforge-biome-editor__mark" });
    const box = field.createEl("textarea", {
      cls: "nameforge-biome-editor__box",
      attr: { "aria-label": fieldLabel(id), spellcheck: "false", placeholder: isShapeField(id) ? (id.endsWith("groups") ? "woodland (2)" : "plain-grassland (2)") : "One entry per line" },
    });
    const problem = field.createDiv({ cls: "nameforge-biome-editor__problem" });
    const revert = this.iconButton(head, "undo-2", `Revert to ${this.base.custom || this.current.custom ? this.base.label : "the built-in list"}`, () => {
      box.value = fieldText(this.base, id);
      update();
    });
    const paint = () => {
      const text = this.textOf(id);
      count.setText(String(fieldCount(id, text)));
      const dirty = this.isFieldDirty(id);
      const own = this.isFieldOwn(id);
      mark.toggle(dirty || own);
      mark.toggleClass("is-unsaved", dirty);
      mark.setAttribute("aria-label", dirty ? "Changed, not saved yet" : "Your own list");
      revert.style.visibility = own ? "" : "hidden";
      const message = (dirty && fieldProblem(id, text, this.base, fieldIsTable(this.ctx, id))) || "";
      problem.setText(message);
      problem.toggle(!!message);
    };
    const update = () => {
      this.texts.set(id, box.value);
      paint();
      this.changed();
    };
    box.value = this.textOf(id);
    box.addEventListener("input", update);
    paint();
  }

  /** The terrains in a row, each with its weight; the one picked shows its boxes. */
  private renderTerrains() {
    const row = this.bodyEl.createDiv({ cls: "nameforge-biome-editor__terrains" });
    for (const t of this.terrains) {
      const chip = row.createEl("button", { cls: "nameforge-biome-editor__terrain", attr: { type: "button", "aria-pressed": String(t.id === this.terrainId) } });
      chip.createSpan({ text: t.label });
      chip.createSpan({ cls: "nameforge-biome-editor__count", text: String(t.weight) });
      chip.toggleClass("is-active", t.id === this.terrainId);
      chip.toggleClass("is-off", t.weight === 0);
      chip.addEventListener("click", () => {
        this.terrainId = t.id;
        this.renderBody();
      });
    }
    this.iconButton(row, "plus", "Add a terrain of your own", () => this.addTerrain(row));

    const picked = this.terrains.find((t) => t.id === this.terrainId);
    if (!picked) return;
    const settings = this.bodyEl.createDiv({ cls: "nameforge-biome-editor__weight" });
    const label = settings.createEl("label", { text: "Weight" });
    const input = label.createEl("input", { attr: { type: "number", min: "0", step: "1" } });
    input.value = String(picked.weight);
    const hint = settings.createSpan({ cls: "nameforge-biome-editor__hint" });
    const paint = () => {
      const total = this.terrains.reduce((sum, t) => sum + t.weight, 0);
      const now = this.terrains.find((t) => t.id === picked.id)!.weight;
      hint.setText(now > 0 ? `About ${Math.max(1, Math.round((100 * now) / total))}% of this biome` : "Not in this biome");
    };
    input.addEventListener("input", () => {
      const weight = Math.max(0, Number(input.value) || 0);
      this.terrains = this.terrains.map((t) => (t.id === picked.id ? { ...t, weight } : t));
      const chip = row.querySelector(".nameforge-biome-editor__terrain.is-active");
      chip?.toggleClass("is-off", weight === 0);
      chip?.querySelector(".nameforge-biome-editor__count")?.setText(String(weight));
      paint();
      this.changed();
    });
    paint();
    if (picked.custom) {
      this.iconButton(settings, "trash-2", `Remove ${picked.label}`, () => {
        this.terrains = this.terrains.filter((t) => t.id !== picked.id);
        for (const id of [...this.texts.keys()]) if (id.startsWith(`${picked.id}/`)) this.texts.delete(id);
        this.terrainId = this.terrains[0]?.id ?? "";
        this.renderBody();
        this.changed();
      });
    }
    this.renderFields(this.bodyEl, terrainFields(picked));
  }

  /** Swaps the "+" for a name box: Enter adds the terrain, Escape puts the "+" back. */
  private addTerrain(row: HTMLElement) {
    row.lastElementChild?.remove();
    const input = row.createEl("input", { attr: { type: "text", placeholder: "Terrain name, then Enter", "aria-label": "New terrain's name" } });
    input.addEventListener("keydown", (evt) => {
      if (evt.key === "Escape") {
        evt.preventDefault();
        evt.stopPropagation();
        this.renderBody();
      }
      if (evt.key !== "Enter") return;
      evt.preventDefault();
      const { row: added, problem } = newTerrain(input.value, this.terrains);
      if (!added) {
        this.statusEl.setText(problem ?? "");
        return;
      }
      this.terrains = [...this.terrains, added];
      this.terrainId = added.id;
      this.renderBody();
      this.changed();
    });
    input.focus();
  }

  private renderAbout() {
    const about = this.bodyEl.createDiv({ cls: "nameforge-biome-editor__about" });
    const line = (label: string) => {
      const el = about.createEl("label", { cls: "nameforge-biome-editor__line" });
      el.createSpan({ text: label });
      return el;
    };
    const phrase = line("Phrase").createEl("input", { attr: { type: "text" } });
    phrase.value = this.phrase;
    phrase.disabled = !this.isOwn;
    phrase.title = this.isOwn ? "How the biome reads in a sentence" : "A built-in biome keeps its phrase; a duplicate can have its own";
    phrase.addEventListener("input", () => {
      this.phrase = phrase.value;
      this.changed();
    });
    const guide = line("Description").createEl("textarea", { attr: { rows: "4", placeholder: defaultGuide(this.current, this.base) } });
    guide.value = this.guide;
    guide.addEventListener("input", () => {
      this.guide = guide.value;
      this.changed();
    });
    line("Based on").createSpan({
      cls: "nameforge-biome-editor__based-on",
      text: !this.isOwn && this.base.id === this.current.id ? `The built-in ${this.base.label} biome` : `${this.base.label}: any list you haven't changed follows it`,
    });
    const universal = about.createEl("label", { cls: "nameforge-biome-editor__check" });
    const box = universal.createEl("input", { attr: { type: "checkbox" } });
    box.checked = this.universalWords;
    universal.createSpan({ text: "Also use the words every biome shares, such as “hill” and “spring”" });
    box.addEventListener("change", () => {
      this.universalWords = box.checked;
      this.changed();
    });
  }

  // ── Saving ────────────────────────────────────────────────────────────────

  /** Unsaved changes: save them, drop them, or stay. False stays. */
  private async settleChanges(): Promise<boolean> {
    if (!this.isDirty()) return true;
    const answer = await ask(this.app, `Save your changes to ${this.current.label}?`, ["Save", "Discard"]);
    if (answer === "Discard") {
      this.show(this.current);
      return true;
    }
    return answer === "Save" ? this.save() : false;
  }

  /** Writes the changed lists to the biome's own note, making the note if it's a built-in's first change. */
  private async save(): Promise<boolean> {
    const edits = this.edits();
    if (this.busy || Object.keys(edits).length === 0) return false;
    const problem = this.problem(edits);
    if (problem) {
      this.statusEl.setText(problem);
      return false;
    }
    const { label } = this.current;
    const ctx = this.ctx;
    let own = 0;
    const edit = (content: string) => {
      const next = editBiomeNote(content, ctx, edits);
      own = ownSectionCount(next);
      return next;
    };
    const done = await this.write(async () => {
      const path = this.current.custom?.path;
      if (path) {
        const file = this.app.vault.getFileByPath(path);
        if (!(file instanceof TFile)) throw new Error(`The note “${path}” is no longer there.`);
        await this.app.vault.process(file, edit);
      } else await this.createNote(label, edit(builtInNote(this.current)));
    });
    if (!done) return false;
    await this.load(biomeChoiceId(this.current), `Saved. ${own === 1 ? "1 list is" : `${own} lists are`} your own; the rest ${own === 1 ? "comes" : "come"} from ${ctx.base.label}.`);
    this.options.onSaved?.();
    return true;
  }

  /** A new note in the names folder; never written over another. */
  private async createNote(name: string, content: string): Promise<string> {
    const folder = this.options.folder();
    const path = normalizePath(`${folder}/${sanitizePackNameForFilename(name)}.md`);
    await ensureVaultFolder(this.app, folder);
    const taken = nameClash(name, (await readBiomeFolder(this.app, folderNotes(this.app, folder))).notes);
    if (taken || this.app.vault.getFileByPath(path)) throw new Error(`There's already a note called “${name}” in the names folder. Rename it, then save again.`);
    await this.app.vault.create(path, content);
    return path;
  }

  private async write(run: () => Promise<void>): Promise<boolean> {
    this.busy = true;
    this.refresh();
    try {
      await run();
      return true;
    } catch (error) {
      this.statusEl.setText(`Not saved. ${error instanceof Error ? error.message : String(error)}`);
      return false;
    } finally {
      this.busy = false;
      this.refresh();
    }
  }

  private async duplicate() {
    if (!(await this.settleChanges())) return;
    const source = this.current;
    new DuplicateBiomeModal(this.app, source, (name, phrase) => duplicateProblem(name, phrase, this.notes, this.catalogue), async (name, phrase) => {
      let path = "";
      const done = await this.write(async () => {
        path = await this.createNote(name, duplicateNote(source, name, phrase));
      });
      if (!done) return this.statusEl.textContent ?? "";
      await this.load(path, `“${name}” is ready to edit. Any list you don't change follows ${source.label}.`);
      this.options.onSaved?.();
      return undefined;
    }).open();
  }

  /** The user's version of a built-in goes to the trash, and the built-in is back. */
  private async reset() {
    const path = this.current.custom?.path;
    const { id, label } = this.current;
    if (!path || !this.current.custom?.overrides) return;
    const answer = await ask(this.app, `Put ${label} back to the built-in biome? Your version, “${path}”, moves to the trash, so you can get it back.`, ["Reset"], true);
    if (answer !== "Reset") return;
    const done = await this.write(async () => {
      const file = this.app.vault.getFileByPath(path);
      if (file instanceof TFile) await this.app.vault.trash(file, true);
    });
    if (!done) return;
    await this.load(id, `${label} is the built-in biome again.`);
    new Notice(`nameForge: your version of ${label} is in the trash.`);
    this.options.onSaved?.();
  }
}

/** A question with its answers as buttons, then Cancel; resolves undefined when it's cancelled or closed. */
function ask<T extends string>(app: App, question: string, answers: readonly T[], warning = false): Promise<T | undefined> {
  return new Promise((resolve) => {
    const modal = new (class extends Modal {
      private answer: T | undefined;
      onOpen() {
        this.contentEl.createEl("p", { text: question });
        const row = this.contentEl.createDiv({ cls: "modal-button-container" });
        answers.forEach((answer, i) => {
          row.createEl("button", { text: answer, cls: i === 0 ? (warning ? "mod-warning" : "mod-cta") : "" }).addEventListener("click", () => {
            this.answer = answer;
            this.close();
          });
        });
        row.createEl("button", { text: "Cancel" }).addEventListener("click", () => this.close());
      }
      onClose() {
        this.contentEl.empty();
        resolve(this.answer);
      }
    })(app);
    modal.open();
  });
}

/** Duplicate: the copy's name and phrase. */
class DuplicateBiomeModal extends Modal {
  constructor(
    app: App,
    private readonly source: Biome,
    private readonly check: (name: string, phrase: string) => string | undefined,
    /** Makes the copy; resolves to what went wrong, or undefined. */
    private readonly create: (name: string, phrase: string) => Promise<string | undefined>,
  ) {
    super(app);
  }

  onOpen() {
    this.titleEl.setText(`Duplicate ${this.source.label}`);
    const { contentEl } = this;
    contentEl.addClass("nameforge-biome-editor__about");
    const line = (label: string) => {
      const el = contentEl.createEl("label", { cls: "nameforge-biome-editor__line" });
      el.createSpan({ text: label });
      return el.createEl("input", { attr: { type: "text" } });
    };
    const name = line("Name");
    name.placeholder = `${this.source.label} (North America)`;
    const phrase = line("Phrase");
    phrase.placeholder = suggestedPhrase(this.source, name.placeholder);
    phrase.title = "How the biome reads in a sentence";
    const problem = contentEl.createDiv({ cls: "nameforge-biome-editor__problem" });
    const values = () => ({ name: name.value.trim().replace(/\s+/g, " "), phrase: phrase.value.trim() || suggestedPhrase(this.source, name.value) });
    const paint = () => {
      phrase.placeholder = suggestedPhrase(this.source, name.value || name.placeholder);
      problem.setText((name.value.trim() && this.check(values().name, values().phrase)) || "");
    };
    name.addEventListener("input", paint);
    phrase.addEventListener("input", paint);
    const row = contentEl.createDiv({ cls: "modal-button-container" });
    const make = row.createEl("button", { text: "Duplicate", cls: "mod-cta", attr: { type: "button" } });
    const submit = async () => {
      const v = values();
      const wrong = this.check(v.name, v.phrase);
      if (wrong) {
        problem.setText(wrong);
        return;
      }
      make.disabled = true;
      const failed = await this.create(v.name, v.phrase);
      if (failed === undefined) this.close();
      else {
        make.disabled = false;
        problem.setText(failed);
      }
    };
    make.addEventListener("click", () => void submit());
    row.createEl("button", { text: "Cancel", attr: { type: "button" } }).addEventListener("click", () => this.close());
    for (const input of [name, phrase]) {
      input.addEventListener("keydown", (evt) => {
        if (evt.key !== "Enter" || make.disabled) return;
        evt.preventDefault();
        void submit();
      });
    }
    name.focus();
  }

  onClose() {
    this.contentEl.empty();
  }
}
