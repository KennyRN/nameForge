import { type App, type Editor, Menu, type MenuItem, Modal, normalizePath, Notice, setIcon, TFile, type TFolder } from "obsidian";
import { AGEING_INSERT_FORMATS, type AgeingInsertFormat, DEFAULT_AGEING_INSERT_FORMAT, formatAgedName, TRAIL_SEPARATOR } from "nameforge-core/internal/ageing/format";
import { BiomeEditorModal } from "./biomeEditor";
import { addEditBiomesItem } from "nameforge-core/internal/biomeMenus";
import { type Biome, biomeCatalogue } from "nameforge-core/internal/biomes";
import type { Contents } from "nameforge-core/internal/contents/engine";
import { renderContents } from "./contents/view";
import { type Configuration, historyTimestamp, MAX_HISTORY_ENTRIES, parseSeedInput } from "nameforge-core/internal/registry/config";
import { packTypeIconId } from "nameforge-core/internal/registry/packIcons";
import type { PickerEntry, PickerType } from "nameforge-core/internal/registry/picker";
import type { GeneratedItem, GenerateRequest, GenerateResult, ModuleContext, SentenceLink } from "nameforge-core/internal/registry/types";
import { EnterFolderPathModal } from "./folderModal";
import { folderNoteNames, folderNotes, readBiomeFolder } from "./folderNames";
import {
  ICON_ADJUSTMENTS, ICON_BIOME, ICON_BREAKDOWN_PACK, ICON_BULLET_INSERT, ICON_CANCEL, ICON_CHECKLIST_INSERT, ICON_COMPOUND_BREAKDOWN_PACK, ICON_CREATE_PACKS, ICON_DICE,
  ICON_GENERIC_PLACE_NAMES, ICON_INFO, ICON_LIST_PACK, ICON_LIST_TREE, ICON_MIX_PACK, ICON_PLACE_PACK, ICON_PLUS_SQUARE, ICON_PREVIOUS_GENERATIONS, ICON_SAVE, ICON_SAVE_PRESET,
  ICON_SEED_COPY, ICON_SEED_LOCK, ICON_TEXT_INSERT,
} from "./icons";
import { renderLoading, waitForPaint, waitForTask } from "./loading";
import { extractNamesFromMarkdown } from "nameforge-core/internal/markov";
import { ModuleHost } from "./moduleHost";
import {
  createCompoundNamesFileContent, createMixNamesFileContent, createNamesFileContent, isCompoundPack, isValidNamePackContent, type MixPackIndexEntry, type MixSourceRef, packNameFromBody,
  parseNamesFileContent, parseTemplateFields, type PlaceGenerator, sanitizePackNameForFilename,
} from "nameforge-core/internal/nameParser";
import { clashMessage, folderNameProblems, nameClash, nameProblem, newNameProblem, type NoteName } from "nameforge-core/internal/noteNames";
import {
  type CompoundGenerator, type CompoundPart, type CompoundPartGenerator, type CompoundUse, COMPOUND_USE_PHRASES, COMPOUND_USES, compoundPartData, compoundPartFromText, partIsBreakdown,
  serialiseCompoundPart,
} from "nameforge-core/internal/packs/compound";
import { type PlacePartKeys, placePartKeys } from "nameforge-core/internal/packs/placeParts";
import { parseNameSections, shortBreakdownLists, shortListsSaveNotice } from "nameforge-core/internal/packs/sections";
import { DEFAULT_NAMES_FOLDER, ensureVaultFolder, resolveNamesFolderPath } from "./paths";
import { GENERIC_PLACE_NAMES_HISTORY_NAME } from "nameforge-core/internal/placeShapes";
import { confirmReplace, PresetSaveModal } from "./presetModal";
import { GROUP_ICONS, SECTION_ICONS } from "nameforge-core/internal/sectionIcons";
import { GROUP_LABELS, historySection, type NameForgeSection, SECTION_GROUPS, SECTION_LABELS, type SectionGroup, sectionGroup, SWITCHER_ORDER } from "nameforge-core/internal/sections";
import type { Kit, KitSectionKey } from "nameforge-core/internal/settlement/kit";
import { freeNotePath, kitMarkdown, kitNoteContent, type KitNoteSettings } from "nameforge-core/internal/settlement/kitFormat";
import { chooseKit } from "nameforge-core/internal/settlement/kitSentence";
import { TakeoverView } from "./takeoverView";
import { builtinTemplates, templateNameCount, templatePartTexts, templateText, type TemplateType, templateTypeFor } from "nameforge-core/internal/templates";
import { HyperspaceGuideModal } from "./waters/guide";

/** The kinds of name pack, apart from recipes and presets. */
type PackType = Extract<PickerType, "breakdownPack" | "listPack" | "compoundPack" | "placePack" | "mixPack">;
const PACK_TYPES: readonly PickerType[] = ["breakdownPack", "listPack", "compoundPack", "placePack", "mixPack"] satisfies PackType[];
const isPackType = (type: PickerType): type is PackType => PACK_TYPES.includes(type);

/** A note's file name, from its path. */
const fileName = (path: string) => path.split("/").pop()?.replace(/\.md$/i, "") || path;

/** A module's label in the box beside the trigger: "Native place names". */
const moduleLabel = (section: NameForgeSection) => SECTION_LABELS[section].charAt(0).toUpperCase() + SECTION_LABELS[section].slice(1);

/** Place modules split brief §9.3: the heading over a retired module's preset. */
const RETIRED_PRESET_HEADING = "From a retired module: runs as saved";

/** The folder clashes already shown this session, so each is named once. */
const shownFolderClashes = new Set<string>();

/** Shown in the pack box on the first open of each Obsidian session; the arrow points at the section trigger. */
const SESSION_HINT = "← click here for specialist modules, or here for your name packs";
let sessionHintShown = false;

/** Compound brief §5.1: the pack sentence's bracketed example for each parts and joining. */
const COMPOUND_EXAMPLES: Record<string, string> = {
  "2-joined": "Wulf+stan = Wulfstan",
  "2-spaced": "Lofty+Tiger = Lofty Tiger",
  "3-joined": "Æthel+wulf+stan = Æthelwulfstan",
  "3-spaced": "Julius+Octavia+Caesar = Julius Octavia Caesar",
};

/** A sentence phrase that opens a menu of choices (as the generate view's sentenceLink, for the editor). */
function menuLink(
  sentence: HTMLElement,
  text: string,
  title: string,
  choices: { id: string; label: string }[],
  current: string,
  choose: (id: string) => void,
) {
  const a = sentence.createEl("a", { cls: "nameforge-recipe-editor__sentence-link", text, attr: { href: "#", role: "button", title } });
  a.addEventListener("click", (event) => {
    event.preventDefault();
    const menu = new Menu();
    for (const c of choices) menu.addItem((item) => item.setTitle(c.label).setChecked(c.id === current).onClick(() => choose(c.id)));
    menu.showAtMouseEvent(event);
  });
}

/** Place generators brief §4.3: the compound place sentence's examples. */
const PLACE_COMPOUND_EXAMPLES: Record<string, string> = {
  "2-joined": "Ash+ford = Ashford",
  "2-spaced": "Kings+Bridge = Kings Bridge",
  "3-joined": "Ash+wick+ham = Ashwickham",
  "3-spaced": "Old+Kings+Bridge = Old Kings Bridge",
};

/** A template in the Create Pack templates pane: names (or a box's text), or compound parts. */
interface TemplateEntry {
  name: string;
  names?: string[];
  parts?: string[][];
  partTexts?: string[];
  text?: string;
  count?: number;
  placeGenerator?: PlaceGenerator;
}

/**
 * Compound brief §5, Place generators brief §4.3: the compound pack sentence with its bracketed
 * example, a sentence above each part box, and the part boxes (which keep `## title` lines).
 * Shared by people compound packs and compound place packs; only the examples differ.
 */
class CompoundPartsEditor {
  private count: 2 | 3 = 2;
  private generator: CompoundGenerator = "breakdown";
  private joining: "joined" | "spaced" = "joined";
  private partUse: CompoundUse[] = ["all", "all", "all"];
  private partGenerators: CompoundPartGenerator[] = ["breakdown", "breakdown", "breakdown"];
  private sentenceEl: HTMLElement;
  private partSentenceEls: HTMLElement[] = [];
  private textareas: HTMLTextAreaElement[] = [];
  private wrappers: HTMLElement[] = [];

  constructor(container: HTMLElement, private examples: Record<string, string>, placeholderExample: string) {
    this.sentenceEl = container.createDiv({ cls: "nameforge-recipe-editor__sentence nameforge-modal__compound-sentence" });
    const boxes = container.createDiv({ cls: "nameforge-modal__part-boxes" });
    for (let i = 0; i < 3; i++) {
      const wrapper = boxes.createDiv({ cls: "nameforge-modal__part-box" });
      this.partSentenceEls.push(wrapper.createDiv({ cls: "nameforge-modal__part-label" }));
      this.textareas.push(
        wrapper.createEl("textarea", {
          cls: "nameforge-modal__textarea",
          attr: {
            placeholder: `Paste name elements as CSV, one per line, or space-separated. Start a line with # to name the pack, and with ## to add a separator.\n\n${placeholderExample}\n\n---\n\n# pack name\nThe name of the pack. Put it in any part box; it's used instead of the Pack Name box, which can be left empty. Without it, the Pack Name box (or YAML packName) names the pack.\n\n# Part N\nThe heading nameForge writes above each part (# Part 1, # Part 2, # Part 3) in a saved pack. It's never read as the pack name.\n\n## pack separator\nThe pack separator is used to divide a part into titles such as male, female or child.`,
            rows: "6",
          },
        }),
      );
      this.wrappers.push(wrapper);
    }
    this.render();
  }

  /** The values to save: parts (with titles), generator, joining and the per-part settings. */
  values() {
    return {
      parts: this.textareas.slice(0, this.count).map((t) => compoundPartFromText(t.value || "")),
      generator: this.generator,
      joining: this.joining,
      partUse: this.partUse.slice(0, this.count),
      partGenerators: this.generator === "combined" ? this.partGenerators.slice(0, this.count) : undefined,
    };
  }

  /** The first `# Name` line across the part boxes in use. */
  packName(): string | undefined {
    for (const t of this.textareas.slice(0, this.count)) {
      const name = packNameFromBody(t.value || "");
      if (name) return name;
    }
    return undefined;
  }

  hasText(count: number): boolean {
    return this.textareas.slice(0, count).some((t) => t.value.trim());
  }

  /** Fills the part boxes and sets the parts count to match. */
  fill(texts: string[]) {
    texts.forEach((text, i) => (this.textareas[i].value = text));
    this.count = texts.length >= 3 ? 3 : 2;
    this.render();
  }

  private render() {
    const sentence = this.sentenceEl;
    sentence.empty();
    sentence.appendText("Names have ");
    menuLink(sentence, String(this.count), "How many parts each name has", ["2", "3"].map((v) => ({ id: v, label: v })), String(this.count), (id) => {
      this.count = id === "3" ? 3 : 2;
      this.render();
    });
    sentence.appendText(" parts, built as ");
    menuLink(
      sentence,
      this.generator,
      "Breakdown makes new parts from the lists; list uses them as written; combined sets each part",
      (["breakdown", "list", "combined"] as const).map((v) => ({ id: v, label: v })),
      this.generator,
      (id) => {
        this.generator = id as CompoundGenerator;
        this.render();
      },
    );
    sentence.appendText(" and ");
    menuLink(sentence, this.joining, "Joined into one word, or spaced as separate words", ["joined", "spaced"].map((v) => ({ id: v, label: v })), this.joining, (id) => {
      this.joining = id === "spaced" ? "spaced" : "joined";
      this.render();
    });
    sentence.appendText(` (${this.examples[`${this.count}-${this.joining}`]})`);
    this.partSentenceEls.forEach((el, i) => {
      el.empty();
      el.appendText(`Part ${i + 1} is used `);
      menuLink(el, COMPOUND_USE_PHRASES[this.partUse[i]], "How often this part is in a name", COMPOUND_USES.map((u) => ({ id: u, label: COMPOUND_USE_PHRASES[u] })), this.partUse[i], (id) => {
        this.partUse[i] = id as CompoundUse;
        this.render();
      });
      if (this.generator !== "combined") return;
      el.appendText(", and is a ");
      menuLink(el, this.partGenerators[i], "Breakdown makes new parts from the list; list uses them as written", ["breakdown", "list"].map((v) => ({ id: v, label: v })), this.partGenerators[i], (id) => {
        this.partGenerators[i] = id === "list" ? "list" : "breakdown";
        this.render();
      });
    });
    this.wrappers[2]?.toggle(this.count === 3);
  }
}

/** A results row's name, without any list tag (Compound brief §1.3). */
function resultName(el: Element): string {
  return el.getAttribute("data-name") ?? el.textContent ?? "";
}

/** The settings and histories the configuration note holds. */
export type NameForgeSettings = Configuration;

interface NameForgePluginLike {
  app: App;
  settings: NameForgeSettings;
  saveSettings(): Promise<void>;
}

/** One module's own results area, seed state and status line (see NameForgeModal.sectionViews). */
interface SectionView {
  resultsEl: HTMLElement;
  currentSeed: number | null;
  seedLocked: boolean;
  seedInputEl: HTMLInputElement | null;
  seedLockButton: HTMLButtonElement | null;
  status: string;
}

export class NameForgeModal extends Modal {
  public plugin: NameForgePluginLike;
  /** The generators' definitions over the names folder, with each module's choices for the session. */
  private readonly host: ModuleHost;
  private resultsEl: HTMLElement | null = null;
  private statusEl: HTMLElement | null = null;
  private packDropdownEl: HTMLElement | null = null;
  private packDropdownTrigger: HTMLButtonElement | null = null;
  private packDropdownIconEl: HTMLElement | null = null;
  private packDropdownLabelEl: HTMLElement | null = null;
  private packDropdownMenuEl: HTMLElement | null = null;
  private isPackDropdownOpen = false;
  /** Never persisted — every open starts on the markov generator. */
  private activeSection: NameForgeSection = "markov";
  private sectionTriggerEl: HTMLElement | null = null;
  private sectionMenuEl: HTMLElement | null = null;
  private isSectionMenuOpen = false;
  /** The module dropdown shown beside the trigger in a group. */
  private regionDropdownEl: HTMLElement | null = null;
  private regionTriggerEl: HTMLButtonElement | null = null;
  private regionLabelEl: HTMLElement | null = null;
  private regionMenuEl: HTMLElement | null = null;
  private isRegionMenuOpen = false;
  /** The user's biome packs, as last resolved (Land brief §9.5). */
  private customBiomes: Biome[] = [];
  private biomeStamp = "";
  /** The kit on show. */
  private currentKit: Kit | null = null;
  /** Set while a preset opens the module, so selected results don't overwrite its names. */
  private skipPeopleFill = false;
  /** Each switcher group's last-used module (session only). */
  private groupModule: Record<SectionGroup, NameForgeSection> = { placeNames: "lands", urban: "settlementNames", seasCoasts: "seasLakes", wildLands: "mountainNames", groupNames: "tribalNames", bynames: "epithets", vehicles: "ships", namedThings: "armsNames", advanced: "nameAgeing" };
  /** The place-name modules' etymology toggle: off by default (river brief §2, §3). Session only. */
  private moduleEtymology = false;
  private contextRowEl: HTMLElement | null = null;
  private quantityToggleEl: HTMLElement | null = null;
  private generatePillEl: HTMLElement | null = null;
  private generateButtonEl: HTMLButtonElement | null = null;
  /** Name ageing's controls. */
  private ageingControlsEl: HTMLElement | null = null;
  private ageingQuantityEl: HTMLElement | null = null;
  private ageingSourceInput: HTMLInputElement | null = null;
  private ageingFormat: AgeingInsertFormat = DEFAULT_AGEING_INSERT_FORMAT;
  /** Name takeover's results (takeoverView.ts). */
  private readonly takeoverView = new TakeoverView({
    buildSeedControls: (container) => this.buildSeedControls(container),
    insertPlainText: (text) => this.insertPlainText(text),
    insertNamesAsList: (lines, listType) => this.insertNamesAsList(lines, listType),
    setClearSelection: (clear) => {
      this.clearResultsSelection = clear;
    },
  });
  private guideButton: HTMLButtonElement | null = null;
  private quantityButtons: HTMLButtonElement[] = [];
  private createPacksButton: HTMLButtonElement | null = null;
  /** True while the once-per-session hint covers the pack box label. */
  private showSessionHint = false;
  private clearResultsSelection: () => void = () => {};
  /** The kind of pack last loaded or saved, which the pack editor opens on. */
  public currentPackType: PickerType = "breakdownPack";
  /** The pack, recipe or preset loaded in the markov generator. */
  private loadedEntry: PickerEntry | undefined = undefined;
  /** The markov generator's sentence: which of a pack's lists to use, or a retired module's saved sentence. */
  private sectionSentenceEl: HTMLElement | null = null;
  private openPresetButton: HTMLButtonElement | null = null;
  private savePresetButton: HTMLButtonElement | null = null;
  private recipeEtymology: boolean | undefined = undefined;
  private generationCount = 25;
  private currentSeed: number | null = null;
  private seedLocked = false;
  private seedInputEl: HTMLInputElement | null = null;
  private seedLockButton: HTMLButtonElement | null = null;
  /**
   * Each module keeps its own results, seed, seed lock and status line; switching modules parks the
   * current set here and brings back the other module's. Session only.
   */
  private sectionViews = new Map<NameForgeSection, SectionView>();
  /** True when mounted into a host panel (Forge) rather than opened as a Modal. */
  private panelMode = false;
  private rootEl: HTMLElement | null = null;

  constructor(app: App, plugin: NameForgePluginLike, settings: NameForgeSettings = {}) {
    super(app);
    this.plugin = plugin;
    this.plugin.settings = { ...this.plugin.settings, ...settings };
    this.host = new ModuleHost(app, () => this.getFolderPath());
  }

  /**
   * Mount the nameForge UI into a host container (storyForge Forge panel).
   * No Modal chrome / overlay — returns a disposer for the host.
   */
  static mountPanel(containerEl: HTMLElement, app: App, plugin: NameForgePluginLike): () => void {
    const ui = new NameForgeModal(app, plugin);
    ui.panelMode = true;
    ui.mount(containerEl);
    return () => ui.unmount();
  }

  onOpen() {
    this.modalEl.addClass("nameforge-main-modal");
    this.mount(this.contentEl);
  }

  onClose() {
    this.unmount();
  }

  private mount(root: HTMLElement) {
    this.rootEl = root;
    root.empty();
    root.addClass("nameforge-modal");
    if (this.panelMode) {
      root.addClass("nameforge-modal--panel");
    }

    // The selector boxes' hover is tracked here rather than with :hover, which can stay stuck on a
    // box after a pick; a pick clears it until the pointer next enters the box.
    const triggerOf = (evt: Event) => (evt.target as HTMLElement | null)?.closest?.(".nameforge-modal__pack-dropdown-trigger");
    root.addEventListener("mouseover", (evt) => triggerOf(evt)?.addClass("is-hovered"));
    root.addEventListener("mouseout", (evt) => triggerOf(evt)?.removeClass("is-hovered"));
    root.addEventListener("click", (evt) => {
      if (!(evt.target as HTMLElement | null)?.closest?.(".nameforge-modal__pack-dropdown-menu")) return;
      root.querySelectorAll(".nameforge-modal__pack-dropdown-trigger.is-hovered").forEach((el) => el.removeClass("is-hovered"));
    });

    const optionsList = root.createDiv({ cls: "nameforge-modal__options-list" });

    const createPacksRow = optionsList.createDiv({ cls: "nameforge-modal__option-row nameforge-modal__pack-row" });
    // The binder icon doubles as the section switcher's trigger, as in titleForge.
    const sectionTrigger = createPacksRow.createSpan({
      cls: "nameforge-modal__icon-decoration nameforge-modal__icon-decoration--lg nameforge-modal__icon-decoration--clickable",
      attr: { role: "button", tabindex: "0", "aria-label": "change section", title: "change section", "aria-expanded": "false" },
    });
    setIcon(sectionTrigger, SECTION_ICONS[this.activeSection]);
    sectionTrigger.addEventListener("click", () => this.toggleSectionMenu());
    sectionTrigger.addEventListener("keydown", (evt) => {
      if (evt.key === "Enter" || evt.key === " ") {
        evt.preventDefault();
        this.toggleSectionMenu();
      }
    });
    this.sectionTriggerEl = sectionTrigger;
    this.packDropdownEl = createPacksRow.createDiv({ cls: "nameforge-modal__pack-dropdown" });
    this.packDropdownTrigger = this.packDropdownEl.createEl("button", {
      cls: "nameforge-modal__pack-dropdown-trigger",
      attr: { type: "button", "aria-haspopup": "listbox", "aria-expanded": "false" },
    });
    this.packDropdownIconEl = this.packDropdownTrigger.createSpan({ cls: "nameforge-modal__pack-dropdown-icon" });
    this.packDropdownLabelEl = this.packDropdownTrigger.createSpan({
      cls: "nameforge-modal__pack-dropdown-label",
      text: "No packs found",
    });
    this.packDropdownTrigger.addEventListener("click", (evt) => {
      evt.stopPropagation();
      void this.togglePackDropdown();
    });

    this.packDropdownMenuEl = this.packDropdownEl.createDiv({ cls: "nameforge-modal__pack-dropdown-menu" });
    this.packDropdownMenuEl.hide();
    if (!sessionHintShown) {
      sessionHintShown = true;
      this.showSessionHint = true;
      this.renderPackTrigger();
    }

    // A group's module picker, built from the pack dropdown's own box and menu.
    this.regionDropdownEl = createPacksRow.createDiv({ cls: "nameforge-modal__pack-dropdown" });
    this.regionTriggerEl = this.regionDropdownEl.createEl("button", {
      cls: "nameforge-modal__pack-dropdown-trigger",
      attr: { type: "button", "aria-haspopup": "listbox", "aria-expanded": "false" },
    });
    this.regionLabelEl = this.regionTriggerEl.createSpan({ cls: "nameforge-modal__pack-dropdown-label" });
    this.regionTriggerEl.addEventListener("click", (evt) => {
      evt.stopPropagation();
      this.setRegionMenuOpen(!this.isRegionMenuOpen);
    });
    this.regionMenuEl = this.regionDropdownEl.createDiv({ cls: "nameforge-modal__pack-dropdown-menu" });
    this.regionMenuEl.hide();
    this.regionDropdownEl.hide();
    this.updateRegionLabel();

    activeDocument.addEventListener("click", this.handlePackDropdownOutsideClick);
    if (!this.panelMode) {
      const createPacksButton = (this.createPacksButton = createPacksRow.createEl("button", {
        cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
        attr: { type: "button", title: "Create name packs" },
      }));
      setIcon(createPacksButton, ICON_CREATE_PACKS);
      createPacksButton.addEventListener("click", () => {
        new NameForgeEditorModal(this.app, this, "", "").open();
      });
    }
    // Presets brief §9: open the loaded tribal preset in tribal names.
    this.openPresetButton = createPacksRow.createEl("button", {
      cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
      attr: { type: "button", title: "Open in tribes and kin groups" },
    });
    setIcon(this.openPresetButton, ICON_ADJUSTMENTS);
    this.openPresetButton.addEventListener("click", () => void this.openPresetInModule());
    this.openPresetButton.hide();
    // Presets brief §8.1: save the module's current setup as a preset.
    this.savePresetButton = createPacksRow.createEl("button", {
      cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
      attr: { type: "button", title: "Save as preset" },
    });
    setIcon(this.savePresetButton, ICON_SAVE_PRESET);
    this.savePresetButton.addEventListener("click", () => void this.openSavePreset());
    this.savePresetButton.hide();

    // Seas and coasts brief §12.1: hyperspace charts have a guide of their own.
    this.guideButton = createPacksRow.createEl("button", {
      cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
      attr: { type: "button", title: "Hyperspace guide" },
    });
    setIcon(this.guideButton, ICON_INFO);
    this.guideButton.addEventListener("click", () => new HyperspaceGuideModal(this.app).open());
    this.guideButton.hide();

    // A plain flow block under the pack row, not a floating overlay — same as titleForge's.
    this.sectionMenuEl = optionsList.createDiv({ cls: "nameforge-modal__section-menu" });
    this.sectionMenuEl.hide();

    // Compound brief §1: the pack's sections as a sentence, for packs that have `##` headings.
    this.sectionSentenceEl = optionsList.createDiv({ cls: "nameforge-modal__tribal-sentence nameforge-modal__section-sentence" });
    this.sectionSentenceEl.hide();

    // The active module's sentence.
    this.contextRowEl = optionsList.createDiv({ cls: "nameforge-modal__toggle-panel nameforge-modal__context-toggle" });
    this.contextRowEl.hide();

    // One combined pill: the quantity box (40px) joined straight onto the top of the generate
    // button (48px). Where a module has no quantity choice, the button stands alone.
    const generatePill = optionsList.createDiv({ cls: "nameforge-modal__generate-pill" });
    this.generatePillEl = generatePill;
    // Name ageing's rows sit at the top of the same pill; they only show in that section.
    this.buildAgeingControls(generatePill);
    const quantityToggle = generatePill.createDiv({ cls: "nameforge-modal__toggle-panel nameforge-modal__quantity-toggle" });
    this.quantityToggleEl = quantityToggle;
    this.quantityButtons = [10, 15, 25, 50, 100].map((value) => {
      const button = quantityToggle.createEl("button", {
        cls: "nameforge-modal__toggle-button" + (value === this.generationCount ? " is-active" : ""),
        text: String(value),
      });
      button.setAttribute("aria-pressed", value === this.generationCount ? "true" : "false");
      button.addEventListener("click", () => {
        this.generationCount = value;
        this.updateQuantityButtons();
      });
      return button;
    });

    const generateButton = this.createIconButton(generatePill, ICON_DICE, "Generate names");
    this.generateButtonEl = generateButton;
    generateButton.addClass("nameforge-modal__generate-button");
    generateButton.addEventListener("click", () => {
      void this.generateSelectedCount();
    });
    generateButton.addEventListener("mouseenter", () => generatePill.addClass("is-generate-hover"));
    generateButton.addEventListener("mouseleave", () => generatePill.removeClass("is-generate-hover"));

    this.resultsEl = root.createDiv({ cls: "nameforge-modal__results" });
    this.statusEl = root.createDiv({ cls: "nameforge-modal__status" });
    this.renderResults([]);
    this.syncGeneratePill();

    void this.refreshPackDropdown();
  }

  private toggleSectionMenu() {
    this.setSectionMenuOpen(!this.isSectionMenuOpen);
  }

  /** Opens/closes the section switcher. While open, the is-section-menu-open class hides every
   * control between the pack row and the results (CSS only, so each control's own shown/hidden
   * state is untouched and comes straight back on close). --nf-section-menu-height is the net
   * change in the options list's height (measured, so gaps/margins in modal vs panel mode are
   * included) and may be negative: the results pane shrinks when the menu is taller than the
   * controls it replaces and grows when it's shorter, so the modal itself keeps its size. */
  private setSectionMenuOpen(open: boolean) {
    const menu = this.sectionMenuEl;
    if (!menu) return;
    this.isSectionMenuOpen = open;
    const optionsList = menu.parentElement;
    const before = optionsList?.offsetHeight ?? 0;
    if (open) {
      this.closePackDropdown();
      this.setRegionMenuOpen(false);
      this.renderSectionMenu();
    }
    menu.toggle(open);
    this.rootEl?.toggleClass("is-section-menu-open", open);
    const added = open ? (optionsList?.offsetHeight ?? 0) - before : 0;
    this.rootEl?.style.setProperty("--nf-section-menu-height", `${added}px`);
    this.sectionTriggerEl?.setAttribute("aria-expanded", String(open));
  }

  /** The section switcher, opened by clicking the binder icon — a port of titleForge's
   * renderSectionPicker. Rebuilt on each open so the active item's highlight is current. */
  private renderSectionMenu() {
    const menu = this.sectionMenuEl;
    if (!menu) return;
    menu.empty();
    const current = sectionGroup(this.activeSection) ?? this.activeSection;
    for (const entry of SWITCHER_ORDER) {
      const group = entry in SECTION_GROUPS ? (entry as SectionGroup) : undefined;
      const label = group ? GROUP_LABELS[group] : SECTION_LABELS[entry as NameForgeSection];
      const item = menu.createDiv({
        cls: "nameforge-modal__section-menu-item" + (entry === current ? " is-active" : ""),
        attr: { role: "button", tabindex: "0", "aria-label": label },
      });
      setIcon(item.createSpan({ cls: "nameforge-modal__section-menu-icon" }), group ? GROUP_ICONS[group] : SECTION_ICONS[entry as NameForgeSection]);
      item.createSpan({ text: label });
      // A group opens the module last used in it.
      const go = () => this.switchSection(group ? this.groupModule[group] : (entry as NameForgeSection));
      item.addEventListener("click", go);
      item.addEventListener("keydown", (evt) => {
        if (evt.key === "Enter" || evt.key === " ") {
          evt.preventDefault();
          go();
        }
      });
    }
  }

  /** Shows a module: its box beside the section trigger, its sentence and its own results. */
  private switchSection(section: NameForgeSection) {
    // Prefill: leaving the markov generator with exactly one result selected carries it over.
    if (section === "nameAgeing" && this.activeSection === "markov") {
      const selected = this.resultsEl?.querySelectorAll("li.is-selected") ?? [];
      if (selected.length === 1 && this.ageingSourceInput) {
        this.ageingSourceInput.value = resultName(selected[0]);
      }
    }
    // Peoples and tongues §2.3: names selected in the results fill the typed box, and the source becomes names I type.
    if (section === "peoplesTongues" && this.activeSection !== "peoplesTongues" && !this.skipPeopleFill) {
      const selected = Array.from(this.resultsEl?.querySelectorAll("li.is-selected") ?? []).map(resultName).filter(Boolean);
      const peoples = this.host.module(section);
      if (selected.length > 0 && peoples.input) {
        const typed = peoples.choose(this.host.state(section), "source", "typed", this.host.known(section));
        this.host.setState(section, peoples.input.set(typed, selected.join("\n")));
      }
    }
    this.setSectionMenuOpen(false);
    this.setRegionMenuOpen(false);
    this.swapSectionView(section);
    this.activeSection = section;
    const group = sectionGroup(section);
    if (group) this.groupModule[group] = section;
    const markov = section === "markov";
    this.packDropdownEl?.toggle(markov);
    this.regionDropdownEl?.toggle(!markov);
    this.renderSectionSentence();
    this.refreshOpenPreset();
    // Pack creation belongs to the markov generator. In name ageing and name takeover the button keeps its space.
    this.createPacksButton?.toggle(markov || this.host.module(section).kind === "tool");
    this.createPacksButton?.toggleClass("is-placeholder", !markov);
    this.guideButton?.toggle(section === "hyperspaceCharts");
    this.clearSessionHint();
    this.updateRegionLabel();
    this.renderContextRow();
    this.syncGeneratePill();
    const action = section === "nameAgeing" ? "Age" : section === "nameTakeover" ? "Take over" : "Generate names";
    this.generateButtonEl?.setAttribute("title", action);
    this.generateButtonEl?.setAttribute("aria-label", action);
    // The trigger wears the active section's icon, as titleForge's leading icon does.
    if (this.sectionTriggerEl) setIcon(this.sectionTriggerEl, SECTION_ICONS[section]);
  }

  /**
   * Land brief §9.5: the user's biome packs in the names folder, resolved (base chains merged),
   * cached by the files' modification times.
   */
  public async loadCustomBiomes(): Promise<Biome[]> {
    const files = folderNotes(this.app, this.getFolderPath() || DEFAULT_NAMES_FOLDER);
    const stamp = files.map((f) => `${f.path}:${f.stat.mtime}`).join("|");
    if (stamp === this.biomeStamp) return this.customBiomes;
    const { biomes, notes } = await readBiomeFolder(this.app, files);
    this.customBiomes = biomes;
    this.folderNotes = notes;
    this.biomeStamp = stamp;
    this.reportFolderClashes();
    return biomes;
  }

  /** The names folder's notes as last loaded, for the name checks (pack names and biome marks brief §2). */
  private folderNotes: NoteName[] = [];

  /** §2.2: the clashes already in the folder, named once per session in the status line. Never changes a note. */
  private reportFolderClashes() {
    const catalogue = biomeCatalogue(this.customBiomes);
    const messages = folderNameProblems(this.folderNotes, [...catalogue.all, ...catalogue.space]);
    const fresh = messages.filter((m) => !shownFolderClashes.has(m));
    if (fresh.length === 0) return;
    for (const m of fresh) shownFolderClashes.add(m);
    this.setStatus(fresh.join(" "));
  }

  /**
   * A new note's name, or undefined after saying why not in the status line: empty, "nameForge", or
   * the name of a note already in the folder (the note being edited may keep its own name).
   */
  public async checkNewName(raw: string | undefined, editingPath?: string): Promise<string | undefined> {
    await this.loadCustomBiomes();
    const problem = newNameProblem(raw, this.folderNotes, editingPath);
    if (problem) {
      this.setStatus(problem);
      return undefined;
    }
    return raw!.trim();
  }

  /** The biome editor, on the biome a menu is using. Every menu and sentence reads the notes afresh after a save. */
  public openBiomeEditor(start?: string) {
    new BiomeEditorModal(this.app, {
      folder: () => this.getFolderPath() || DEFAULT_NAMES_FOLDER,
      start,
      onSaved: () => void this.loadCustomBiomes().then(() => this.renderContextRow()),
    }).open();
  }

  private setRegionMenuOpen(open: boolean) {
    this.isRegionMenuOpen = open;
    if (open) {
      this.closePackDropdown();
      this.renderRegionMenu();
    }
    this.regionMenuEl?.toggle(open);
    this.regionTriggerEl?.setAttribute("aria-expanded", String(open));
  }

  /** The group's modules. */
  private renderRegionMenu() {
    const menu = this.regionMenuEl;
    if (!menu) return;
    menu.empty();
    const group = sectionGroup(this.activeSection);
    for (const section of group ? SECTION_GROUPS[group] : []) {
      const item = menu.createEl("button", {
        cls: "nameforge-modal__pack-dropdown-item" + (section === this.activeSection ? " is-active" : ""),
        attr: { type: "button" },
      });
      setIcon(item.createSpan({ cls: "nameforge-modal__section-menu-icon" }), SECTION_ICONS[section]);
      item.createSpan({ cls: "nameforge-modal__pack-dropdown-label", text: moduleLabel(section) });
      item.addEventListener("click", () => this.switchSection(section));
    }
  }

  private updateRegionLabel() {
    if (this.regionLabelEl) this.regionLabelEl.textContent = moduleLabel(this.activeSection);
    this.regionTriggerEl?.setAttribute("title", "Module");
  }

  /** The module's sentence, and its own text box where it has one. The markov generator's sentence is drawn by `renderSectionSentence`. */
  private renderContextRow() {
    const row = this.contextRowEl;
    if (!row) return;
    row.empty();
    const section = this.activeSection;
    const sentenced = section !== "markov";
    row.toggleClass("is-sentence", sentenced);
    row.toggle(sentenced);
    this.refreshSavePreset();
    if (sentenced) {
      this.drawSentence(section, () => row.createDiv({ cls: "nameforge-modal__tribal-sentence" }));
      this.drawInput(row, section);
      void this.refreshContext(section);
    }
    this.syncPillSpacing();
  }

  /** Reads the notes again and redraws the sentence if they changed, so that it never shows a stale list. */
  private async refreshContext(section: NameForgeSection) {
    const before = this.host.known(section);
    const now = await this.host.context(section);
    if (now !== before && this.activeSection === section) this.renderContextRow();
    await this.loadCustomBiomes();
  }

  /** Peoples and tongues brief §2.3: the box the names are typed in. Name ageing's is in the generate pill. */
  private drawInput(row: HTMLElement, section: NameForgeSection) {
    const { input } = this.host.module(section);
    if (!input?.multiline || !input.shown(this.host.state(section))) return;
    const box = row.createEl("textarea", {
      cls: "nameforge-modal__people-names",
      attr: { rows: "3", placeholder: input.placeholder ?? "", "aria-label": input.label, spellcheck: "false" },
    });
    box.value = input.get(this.host.state(section));
    box.addEventListener("input", () => this.host.setState(section, input.set(this.host.state(section), box.value)));
  }

  /** A module's sentence, one element to a line. */
  private drawSentence(section: NameForgeSection, line: () => HTMLElement) {
    const seen = new Map<string, number>();
    for (const segments of this.host.module(section).sentence(this.host.state(section), this.host.known(section))) {
      const el = line();
      for (const segment of segments) {
        if (typeof segment === "string" || segment.fixed) {
          el.appendText(typeof segment === "string" ? segment : segment.text);
          continue;
        }
        const nth = seen.get(segment.field) ?? 0;
        seen.set(segment.field, nth + 1);
        this.sentenceLink(el, section, segment, nth);
      }
    }
  }

  /** Shows the quantity box where the module has a quantity choice and squares the button's top
   * corners to match. Runs at mount too, so the first open is right before any section switch.
   * Decided from the section, not from layout: the pill may not be attached yet. */
  private syncGeneratePill() {
    // Settlement kit §5: a document sets its own counts.
    const ageing = this.activeSection === "nameAgeing";
    const quantity = !ageing && this.host.module(this.activeSection).kind !== "document";
    this.quantityToggleEl?.toggle(quantity);
    // Ageing swaps in its own 1–5 quantity row under the name and age row.
    this.ageingControlsEl?.toggle(ageing);
    this.ageingQuantityEl?.toggle(ageing);
    this.generatePillEl?.toggleClass("has-quantity", quantity || ageing);
    this.syncPillSpacing();
  }

  /** The sentence sits 12px above the generate pill when nothing comes between them (ageing's
   * controls do). */
  private syncPillSpacing() {
    const row = this.contextRowEl;
    const notAgeing = this.activeSection !== "nameAgeing";
    const rowJoined = !!row && row.hasClass("is-sentence") && notAgeing;
    // The markov generator's "Use the ‹list› names" sentence is the one above the pill there.
    const listEl = this.sectionSentenceEl;
    const listJoined = !rowJoined && !!listEl && notAgeing && this.activeSection === "markov" && listEl.isShown();
    row?.toggleClass("is-before-pill", rowJoined);
    listEl?.toggleClass("is-before-pill", listJoined);
    this.generatePillEl?.toggleClass("is-after-sentence", rowJoined || listJoined);
  }

  /** A sentence link that opens a menu of choices, read from the notes as they are when it opens; choosing redraws the sentence. */
  private sentenceLink(sentence: HTMLElement, section: NameForgeSection, link: SentenceLink, nth: number) {
    const a = sentence.createEl("a", {
      cls: `nameforge-recipe-editor__sentence-link${link.muted ? " nameforge-sentence-link--muted" : ""}`,
      text: link.text,
      attr: { href: "#", role: "button", title: link.title },
    });
    a.addEventListener("click", (event) => {
      event.preventDefault();
      void (async () => {
        const context = await this.host.context(section);
        const now = this.host.module(section).sentence(this.host.state(section), context).flat();
        const { choices, current, biome } = now.filter((s): s is SentenceLink => typeof s !== "string" && s.field === link.field)[nth] ?? link;
        const menu = new Menu();
        if (choices.length === 0) menu.addItem((item) => item.setTitle("No packs found").setDisabled(true));
        const tooltip = (item: MenuItem, text: string) => (item as unknown as { dom?: HTMLElement }).dom?.setAttribute("aria-label", text);
        for (const c of choices) {
          if (c.heading) {
            menu.addSeparator();
            menu.addItem((item) => {
              item.setTitle(c.heading!).setDisabled(true);
              // Stellar brief §5.10: the Space heading's tooltip.
              if (c.headingTip) tooltip(item, c.headingTip);
            });
          }
          menu.addItem((item) => {
            item
              .setTitle(c.label)
              .setChecked(c.id === current)
              .onClick(() => this.choose(section, link.field, c.id, context));
            if (c.tip) tooltip(item, c.tip);
          });
        }
        if (link.field === "biome" || link.field === "mixLand") addEditBiomesItem(menu, () => this.openBiomeEditor(current ?? biome));
        menu.showAtMouseEvent(event);
      })();
    });
  }

  private choose(section: NameForgeSection, field: string, id: string | undefined, context: ModuleContext) {
    const module = this.host.module(section);
    const before = this.host.state(section);
    const after = module.choose(before, field, id, context);
    this.host.setState(section, after);
    const notice = module.choiceNotice?.(before, after);
    // Hostile names are worth stopping for; the rest is the status line's.
    if (notice && section === "tribalNames") new Notice(notice);
    else if (notice || section === "nameTakeover") this.setStatus(notice ?? "");
    if (section === "markov") this.renderSectionSentence();
    else this.renderContextRow();
  }

  /** Presets brief §9: the loaded preset's choices, applied to its module for this session. */
  private async openPresetInModule() {
    const note = this.loadedEntry && this.host.noteAt(this.loadedEntry.path);
    if (!note) return;
    const { module, state, problems, openNotice, contents } = await this.host.generators.parsePreset(note, this.host.notes, (id) => this.host.state(id));
    if (!module) return;
    this.host.setState(module, state);
    this.skipPeopleFill = true;
    try {
      this.switchSection(module);
    } finally {
      this.skipPeopleFill = false;
    }
    if (openNotice) this.setStatus(openNotice);
    if (!contents) return;
    // A preset that holds a place shows it as it was saved, ready to be redone with the user's packs.
    const shown = await this.host.generators.contents.show(contents, this.request(module));
    if (shown.contents) this.showContents(shown.contents);
    this.setStatus([...problems, ...shown.notices].join(" "));
  }

  // ── Realms and polities (Realms brief) ────────────────────────────────────

  // ── Peoples and tongues (Peoples and tongues brief) ───────────────────────

  // ── Route names (Route names brief) ──────────────────────────────────────

  // ── Inns and taverns (Inns brief) ────────────────────────────────────────

  // ── Deities and sacred places (Deities brief; two modules since the line-up brief) ──

  // ── Events and eras (Events brief) ───────────────────────────────────────

  // ── Money and coins (Money brief) ────────────────────────────────────────

  // ── Calendars and festivals, and sky lore (Time and sky brief) ───────────

  // ── Named things (Named things brief) ────────────────────────────────────

  // ── Settlement kit (Settlement kit brief) ────────────────────────────────

  /** §8.4: one section redone with the same context; the note says what else was redone. */
  private async rerollKitSection(key: KitSectionKey) {
    if (!this.currentKit) return;
    const { kit, notices } = await this.host.generators.rerollKit(this.currentKit, key, this.request(this.activeSection));
    if (!kit) return;
    this.currentKit = kit;
    this.renderKitResult(kit);
    this.setStatus(notices.join(" "));
  }

  /** §9.3: the settlements folder: the setting, or the names folder plus /Settlements. */
  private settlementsFolder(): string {
    const set = this.plugin.settings.settlementsFolder?.trim();
    return normalizePath(set || `${this.getFolderPath() || DEFAULT_NAMES_FOLDER}/Settlements`);
  }

  /** §9.3: "{town}.md" (or "{town} 2.md" …) with frontmatter and the block; never overwrites; opens it. */
  private async createKitNote(kit: Kit) {
    const folder = this.settlementsFolder();
    await ensureVaultFolder(this.app, folder);
    // Pack names and biome marks brief §2: a kit note's name is free of every note in its folder, by file name and `packName`.
    const taken = await folderNoteNames(this.app, folder);
    const path = freeNotePath(folder, kit.context.town, (p) => !!this.app.vault.getAbstractFileByPath(normalizePath(p)) || !!nameClash(p.replace(/^.*\//, "").replace(/\.md$/, ""), taken));
    const file = await this.app.vault.create(normalizePath(path), kitNoteContent(kit));
    await this.app.workspace.getLeaf(false).openFile(file);
    this.setStatus(`Created ${file.path}.`);
  }

  /** §9.3: the command "Regenerate settlement from note": the same kit from a note's settings. */
  async showSettlementFromNote(settings: KitNoteSettings, problems: string[] = []) {
    this.host.setState("settlementKit", chooseKit({ ...settings, region: settings.region === "all" ? undefined : settings.region }, "culture", settings.culture));
    this.switchSection("settlementKit");
    await this.generateSelectedCount(settings.seed, problems);
  }

  /** §1.2: a kit's block from history, shown again without regenerating. */
  showKitBlock(block: string, section: "settlementKit" | "placeContents" = "settlementKit") {
    this.switchSection(section);
    if (!this.resultsEl) return;
    this.currentKit = null;
    this.keepContents(undefined);
    this.resultsEl.empty();
    const view = this.resultsEl.createDiv({ cls: "nameforge-kit" });
    view.createEl("pre", { cls: "nameforge-kit__block", text: block });
    this.kitActions(block);
  }

  /** §9.1: the kit as headings and lists, each section with its reroll icon (§2.3). */
  private renderKitResult(kit: Kit) {
    if (!this.resultsEl) return;
    this.resultsEl.empty();
    const view = this.resultsEl.createDiv({ cls: "nameforge-kit" });
    view.createDiv({ cls: "nameforge-kit__name", text: kit.context.town });
    view.createDiv({ cls: "nameforge-kit__summary", text: `${kit.summary.charAt(0).toUpperCase()}${kit.summary.slice(1)}.` });
    if (kit.ruler) {
      const ruler = view.createDiv({ cls: "nameforge-kit__ruler" });
      ruler.createSpan({ cls: "nameforge-kit__role", text: "Ruler: " });
      this.kitText(ruler, kit.ruler);
    }
    for (const section of kit.sections) {
      if (section.entries.length === 0) continue;
      const head = view.createDiv({ cls: "nameforge-kit__heading" });
      head.createSpan({ text: section.title });
      // The neighbours belong to the settlement's context, so they have no reroll.
      if (section.key !== "neighbours") {
        const reroll = head.createEl("button", { cls: "nameforge-modal__icon-action nameforge-kit__reroll", attr: { type: "button", title: `Reroll ${section.title.toLowerCase()}` } });
        setIcon(reroll, ICON_DICE);
        reroll.addEventListener("click", () => void this.rerollKitSection(section.key));
      }
      const list = view.createEl("ul", { cls: "nameforge-kit__list" });
      for (const e of section.entries) {
        const item = list.createEl("li");
        if (e.role) item.createSpan({ cls: "nameforge-kit__role", text: `${e.role}: ` });
        this.kitText(item, e.text);
        if (e.through) item.createSpan({ cls: "nameforge-kit__note", text: " (through the town)" });
      }
    }
    this.kitActions(kitMarkdown(kit), kit);
  }

  /** Placeholders muted, as in the other modules' results. */
  private kitText(el: HTMLElement, text: string) {
    for (const part of text.split(/(\[[^\]]+\])/)) {
      if (!part) continue;
      if (part.startsWith("[")) el.createSpan({ cls: "nameforge-modal__placeholder-part", text: part });
      else el.appendText(part);
    }
  }

  /** §2.3: Insert, Copy and Create note, beside the seed. */
  private kitActions(block: string, kit?: Kit) {
    if (!this.resultsEl) return;
    const actions = this.resultsEl.createDiv({ cls: "nameforge-modal__results-actions" });
    this.buildSeedControls(actions.createDiv({ cls: "nameforge-modal__seed-group" }));
    const buttons = actions.createDiv({ cls: "nameforge-modal__results-buttons" });
    const button = (icon: string, title: string, run: () => void) => {
      const b = buttons.createEl("button", { cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg", attr: { type: "button", title } });
      setIcon(b, icon);
      b.addEventListener("click", run);
      return b;
    };
    button(ICON_TEXT_INSERT, "Insert", () => this.insertPlainText(block));
    button(ICON_SEED_COPY, "Copy", () => {
      void navigator.clipboard.writeText(block).then(() => this.setStatus("Copied."));
    });
    if (kit) button(ICON_CREATE_PACKS, "Create note", () => void this.createKitNote(kit));
    if (this.panelMode) {
      const history = this.resultsEl.createEl("button", { cls: "nameforge-modal__panel-action", attr: { type: "button" } });
      setIcon(history.createSpan({ cls: "nameforge-modal__panel-action-icon" }), ICON_PREVIOUS_GENERATIONS);
      history.createSpan({ cls: "nameforge-modal__panel-action-label", text: "previous generations" });
      history.addEventListener("click", () => new PreviousGenerationsModal(this.app, this).open());
    }
  }

  // ── A place with its contents (single tables brief §8; the work is in packages/core/src/contents) ──

  private showContents(contents: Contents) {
    if (!this.resultsEl) return;
    this.keepContents(contents);
    this.currentSeed = contents.options.seed ?? null;
    this.resultsEl.empty();
    renderContents(this.resultsEl, contents, {
      setIcon,
      text: (el, text) => this.kitText(el, text),
      icons: { redo: ICON_DICE, keep: ICON_SEED_LOCK },
      change: (next) => {
        const top = this.resultsEl?.querySelector(".nameforge-contents")?.scrollTop ?? 0;
        this.showContents(next);
        const view = this.resultsEl?.querySelector(".nameforge-contents");
        if (view) view.scrollTop = top;
        this.setStatus(next.notices.join(" "));
      },
    });
    this.kitActions(this.host.generators.contents.markdown(contents));
  }

  /** The place on show is part of the module's choices: the next run keeps its kept items, and a preset saves it. */
  private keepContents(contents: Contents | undefined) {
    if (this.activeSection !== "placeContents") return;
    this.host.setState("placeContents", this.host.generators.contents.keep(this.host.state("placeContents"), contents));
  }

  // ── Buildings and landmarks (Buildings brief) ────────────────────────────

  // ── Monuments and statues (Monuments brief) ──────────────────────────────

  // ── Streets and districts (Streets brief) ────────────────────────────────

  // ── Seas and coasts (Seas and coasts brief) ───────────────────────────────

  // ── Wild lands (Wild lands brief) ─────────────────────────────────────────

  // ── Ships and spacecraft (Ships brief) ────────────────────────────────────

  // ── Bynames and titles (Bynames brief) ────────────────────────────────────

  private refreshSavePreset() {
    const { preset } = this.host.module(this.activeSection);
    this.savePresetButton?.toggle(!!preset && preset.available?.(this.host.state(this.activeSection)) !== false);
  }

  /** Presets brief §8.2: the dialogue, prefilled from the module's choices and sentence. */
  private async openSavePreset() {
    const section = this.activeSection;
    const module = this.host.module(section);
    const { preset } = module;
    const state = this.host.state(section);
    if (!preset || preset.available?.(state) === false) return;
    const context = await this.host.context(section);
    new PresetSaveModal(this.app, preset.suggestedName(state, context), module.sentenceText(state, context), async (name, description) => {
      if (!name) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      return this.writePreset(name, preset.write(state, name, description, context), (existing) => preset.owns(existing, name));
    }).open();
  }

  // ── The place-name modules' states, runs and presets (Wizard retirement brief §4) ──

  /**
   * Presets brief §8.3: writes a preset note to the names folder. A template is never replaced; a
   * preset of the same module is replaced only on yes; any other note is refused.
   */
  private async writePreset(name: string, content: string, sameModule: (existing: string) => boolean): Promise<boolean> {
    // Pack names and biome marks brief §1, §2: a real name, never "nameForge", and no other note's name.
    await this.loadCustomBiomes();
    const nameIssue = nameProblem(name);
    if (nameIssue) {
      new Notice(`nameForge: ${nameIssue}`);
      return false;
    }
    let folderPath = this.getFolderPath();
    if (!folderPath) {
      const folder = await this.promptForFolderSelection();
      if (!folder) return false;
      folderPath = folder.path;
    }
    const path = normalizePath(`${folderPath}/${sanitizePackNameForFilename(name)}.md`);
    try {
      const existing = this.app.vault.getFileByPath(path);
      if (existing instanceof TFile) {
        if (await this.isTemplateFile(existing)) {
          new Notice("nameForge: a template already has that name. Choose another name.");
          return false;
        }
        if (!sameModule(await this.app.vault.read(existing))) {
          new Notice("nameForge: a file with that name already exists.");
          return false;
        }
        // The preset being replaced may keep its own name.
        if (nameClash(name, this.folderNotes, path)) {
          new Notice(`nameForge: ${clashMessage(name)}`);
          return false;
        }
        if (!(await confirmReplace(this.app, `Replace preset “${name}”?`))) return false;
        await this.app.vault.modify(existing, content);
      } else {
        if (nameClash(name, this.folderNotes)) {
          new Notice(`nameForge: ${clashMessage(name)}`);
          return false;
        }
        await this.app.vault.create(path, content);
      }
    } catch {
      new Notice(`nameForge: couldn't save the preset to ${path}.`);
      return false;
    }
    new Notice(`nameForge: preset “${name}” saved.`);
    await this.refreshPackDropdown({ preserveSelection: true });
    return true;
  }

  /** Name ageing's row above the quantity box: the name, how far it ages and, in place of the quantity, how many candidates. */
  private buildAgeingControls(pill: HTMLElement) {
    const controls = (this.ageingControlsEl = pill.createDiv({ cls: "nameforge-modal__ageing-top-row" }));
    this.ageingSourceInput = controls.createEl("input", {
      cls: "nameforge-modal__ageing-source",
      attr: { type: "text", placeholder: "Original name", "aria-label": "Original name", spellcheck: "false" },
    });
    const depthRow = controls.createDiv({ cls: "nameforge-modal__ageing-depth" });
    const countRow = (this.ageingQuantityEl = pill.createDiv({
      cls: "nameforge-modal__toggle-panel nameforge-modal__quantity-toggle nameforge-modal__quantity-toggle--ageing",
    }));
    const module = this.host.module("nameAgeing");
    const links = () => module.controls?.(this.host.state("nameAgeing")) ?? [];
    const buttons: { button: HTMLButtonElement; field: string; id: string | undefined }[] = [];
    const sync = () => {
      const current = new Map(links().map((l) => [l.field, l.current]));
      for (const { button, field, id } of buttons) {
        button.toggleClass("is-active", current.get(field) === id);
        button.setAttribute("aria-pressed", String(current.get(field) === id));
      }
    };
    for (const link of links()) {
      for (const choice of link.choices) {
        const button = (link.field === "depth" ? depthRow : countRow).createEl("button", {
          cls: "nameforge-modal__toggle-button",
          text: choice.label,
          attr: { type: "button", title: choice.title ?? "" },
        });
        button.addEventListener("click", () => {
          this.host.setState("nameAgeing", module.choose(this.host.state("nameAgeing"), link.field, choice.id, this.host.known("nameAgeing")));
          sync();
        });
        buttons.push({ button, field: link.field, id: choice.id });
      }
    }
    sync();
    controls.hide();
    countRow.hide();
  }

  /** Ageing results: final name with its trail beneath, selectable and insertable like Generate's. */
  private renderAgeingResults(candidates: { name: string; trail: string[] }[]) {
    if (!this.resultsEl) return;
    this.resultsEl.empty();
    const list = this.resultsEl.createEl("ul", { cls: "nameforge-modal__results-list nameforge-modal__ageing-results" });
    const actions = this.resultsEl.createDiv({ cls: "nameforge-modal__results-actions" });
    this.buildSeedControls(actions.createDiv({ cls: "nameforge-modal__seed-group" }));

    const buttonsGroup = actions.createDiv({ cls: "nameforge-modal__results-buttons" });
    const formatSelect = buttonsGroup.createEl("select", {
      cls: "dropdown nameforge-modal__ageing-format",
      attr: { "aria-label": "Insert as", title: "Insert as" },
    });
    for (const f of AGEING_INSERT_FORMATS) {
      const option = formatSelect.createEl("option", { text: f.label, value: f.id });
      option.selected = f.id === this.ageingFormat;
    }
    formatSelect.addEventListener("change", () => {
      this.ageingFormat = formatSelect.value as AgeingInsertFormat;
    });
    const button = (icon: string, title: string) => {
      const b = buttonsGroup.createEl("button", {
        cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
        attr: { type: "button", title },
      });
      setIcon(b, icon);
      return b;
    };
    const insertButton = button(ICON_TEXT_INSERT, "Insert");
    const checklistButton = button(ICON_CHECKLIST_INSERT, "Insert checklist");
    const bulletButton = button(ICON_BULLET_INSERT, "Insert bullet list");

    const selectedTrails = (): string[][] =>
      Array.from(list.querySelectorAll("li.is-selected")).map((el) => candidates[Number((el as HTMLElement).dataset.index)].trail);
    const update = () => {
      const n = selectedTrails().length;
      insertButton.disabled = n !== 1;
      checklistButton.disabled = n === 0;
      bulletButton.disabled = n === 0;
    };
    this.clearResultsSelection = () => {
      list.querySelectorAll("li.is-selected").forEach((el) => el.classList.remove("is-selected"));
      update();
    };

    candidates.forEach((c, i) => {
      const item = list.createEl("li", { attr: { "data-index": String(i) } });
      item.createDiv({ cls: "nameforge-modal__ageing-name", text: c.name });
      item.createDiv({ cls: "nameforge-modal__ageing-trail", text: c.trail.join(TRAIL_SEPARATOR) });
      item.addEventListener("click", () => {
        item.classList.toggle("is-selected");
        update();
      });
    });
    if (candidates.length === 0) list.createEl("li", { cls: "nameforge-modal__placeholder", text: "No candidates survived." });

    const formatted = () => selectedTrails().map((t) => formatAgedName(t, this.ageingFormat));
    insertButton.addEventListener("click", () => {
      const [text] = formatted();
      if (text) this.insertPlainText(text);
    });
    checklistButton.addEventListener("click", () => {
      const lines = formatted();
      if (lines.length > 0) this.insertNamesAsList(lines, "checklist");
    });
    bulletButton.addEventListener("click", () => {
      const lines = formatted();
      if (lines.length > 0) this.insertNamesAsList(lines, "bullet");
    });

    if (this.panelMode) {
      const history = this.resultsEl.createEl("button", { cls: "nameforge-modal__panel-action", attr: { type: "button" } });
      setIcon(history.createSpan({ cls: "nameforge-modal__panel-action-icon" }), ICON_PREVIOUS_GENERATIONS);
      history.createSpan({ cls: "nameforge-modal__panel-action-label", text: "ageing history" });
      history.addEventListener("click", () => new AgeingHistoryModal(this.app, this).open());
    }
    update();
  }

  private unmount() {
    activeDocument.removeEventListener("click", this.handlePackDropdownOutsideClick);
    this.closePackDropdown();
    this.rootEl?.empty();
    this.rootEl = null;
    this.resultsEl = null;
    this.statusEl = null;
    this.packDropdownEl = null;
    this.packDropdownTrigger = null;
    this.packDropdownIconEl = null;
    this.packDropdownLabelEl = null;
    this.packDropdownMenuEl = null;
    this.sectionTriggerEl = null;
    this.sectionMenuEl = null;
    this.isSectionMenuOpen = false;

    this.regionDropdownEl = null;
    this.regionTriggerEl = null;
    this.regionLabelEl = null;
    this.regionMenuEl = null;
    this.isRegionMenuOpen = false;
    this.quantityButtons = [];
    this.createPacksButton = null;
    this.sectionSentenceEl = null;
    this.openPresetButton = null;
    this.savePresetButton = null;
    this.guideButton = null;

    this.contextRowEl = null;

    this.quantityToggleEl = null;
    this.generatePillEl = null;
    this.generateButtonEl = null;
    this.ageingControlsEl = null;
    this.ageingQuantityEl = null;
    this.ageingSourceInput = null;
    this.seedInputEl = null;
    this.seedLockButton = null;
    this.sectionViews.clear();
  }

  /** The results area, seed and status on show. */
  private takeView(): SectionView {
    const { resultsEl, currentSeed, seedLocked, seedInputEl, seedLockButton } = this;
    return { resultsEl: resultsEl!, currentSeed, seedLocked, seedInputEl, seedLockButton, status: this.statusEl?.textContent ?? "" };
  }

  private useView({ status, ...view }: SectionView) {
    Object.assign(this, view);
    this.setStatus(status);
  }

  /** Parks the active module's results, seed and status, then shows `section`'s (empty the first time). */
  private swapSectionView(section: NameForgeSection) {
    if (!this.rootEl || !this.resultsEl || section === this.activeSection) return;
    this.sectionViews.set(this.activeSection, this.takeView());
    this.resultsEl.hide();
    const view = this.sectionViews.get(section);
    if (view) {
      this.useView(view);
      this.resultsEl.show();
      return;
    }
    const resultsEl = createDiv({ cls: "nameforge-modal__results" });
    this.rootEl.insertBefore(resultsEl, this.statusEl);
    this.useView({ resultsEl, currentSeed: null, seedLocked: false, seedInputEl: null, seedLockButton: null, status: "" });
    this.renderResults([]);
  }

  /** Draws into a module's own results, which may no longer be the ones on show when a slow run ends. */
  private inView(section: NameForgeSection, draw: () => void) {
    if (section === this.activeSection) {
      draw();
      return;
    }
    const view = this.sectionViews.get(section);
    if (!view) return;
    const [active, shown] = [this.activeSection, this.takeView()];
    this.activeSection = section;
    this.useView(view);
    draw();
    this.sectionViews.set(section, this.takeView());
    this.activeSection = active;
    this.useView(shown);
  }

  /** Close the Modal after insert; no-op in Forge panel mode (stay mounted). */
  private dismissAfterInsert() {
    if (!this.panelMode) {
      this.close();
    }
  }

  private handlePackDropdownOutsideClick = (evt: MouseEvent) => {
    if (this.isRegionMenuOpen && this.regionDropdownEl && !this.regionDropdownEl.contains(evt.target as Node)) {
      this.setRegionMenuOpen(false);
    }
    if (this.isPackDropdownOpen && this.packDropdownEl && !this.packDropdownEl.contains(evt.target as Node)) {
      this.closePackDropdown();
    }
  };

  private async togglePackDropdown() {
    if (this.isPackDropdownOpen) {
      this.closePackDropdown();
    } else {
      await this.refreshPackDropdown({ preserveSelection: true });
      this.openPackDropdown();
    }
  }

  private openPackDropdown() {
    this.isPackDropdownOpen = true;
    this.packDropdownMenuEl?.show();
    this.packDropdownTrigger?.setAttribute("aria-expanded", "true");
  }

  private closePackDropdown() {
    this.isPackDropdownOpen = false;
    this.packDropdownMenuEl?.hide();
    this.packDropdownTrigger?.setAttribute("aria-expanded", "false");
  }

  /** The pack box label: the session hint while it is showing, otherwise the loaded pack. */
  private renderPackTrigger() {
    this.packDropdownIconEl?.toggle(!this.showSessionHint);
    if (this.showSessionHint) {
      if (this.packDropdownLabelEl) this.packDropdownLabelEl.textContent = SESSION_HINT;
      return;
    }
    const pack = this.loadedEntry;
    if (!pack) return;
    if (this.packDropdownIconEl) setIcon(this.packDropdownIconEl, packTypeIconId(pack.type, pack.generator));
    if (this.packDropdownLabelEl) this.packDropdownLabelEl.textContent = fileName(pack.path);
  }

  private clearSessionHint() {
    if (!this.showSessionHint) return;
    this.showSessionHint = false;
    this.renderPackTrigger();
  }

  private renderPackDropdownMenu(packs: readonly PickerEntry[]) {
    const menu = this.packDropdownMenuEl;
    if (!menu) return;
    menu.empty();
    if (packs.some((p) => p.example)) {
      menu.createDiv({
        cls: "nameforge-modal__pack-dropdown-examples-note",
        text: "These are built-in example packs. They're removed from this list once you create your own packs. Each example pack is also available as a template on the Create Pack page.",
      });
    }
    for (const { path, type, generator } of packs) {
      const item = menu.createEl("button", {
        cls: "nameforge-modal__pack-dropdown-item",
        attr: { type: "button" },
      });
      setIcon(item.createSpan({ cls: "nameforge-modal__pack-dropdown-icon" }), packTypeIconId(type, generator));
      item.createSpan({ cls: "nameforge-modal__pack-dropdown-label", text: fileName(path) });
      item.addEventListener("click", () => {
        this.closePackDropdown();
        this.clearSessionHint();
        void this.loadPack(path);
      });
    }
  }

  private createIconButton(container: HTMLElement, iconId: string, title: string): HTMLButtonElement {
    const button = container.createEl("button", {
      cls: "nameforge-modal__icon-button",
      attr: { title },
    });
    setIcon(button, iconId);
    return button;
  }

  private updateQuantityButtons() {
    this.quantityButtons.forEach((button) => {
      const isActive = Number(button.textContent) === this.generationCount;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  public getFolderPath(): string {
    return resolveNamesFolderPath(this.plugin.settings.folderPath, this.plugin.settings.namesFilePath);
  }

  private getResolvedFilePath(): string | null {
    const configured = this.plugin.settings.namesFilePath?.trim();
    if (configured?.toLowerCase().endsWith(".md")) {
      return configured;
    }

    const folderPath = this.getFolderPath();
    if (!folderPath) {
      return null;
    }

    return `${folderPath.replace(/\/$/, "")}/names.md`;
  }

  public async promptForFolderSelection(): Promise<TFolder | null> {
    return new Promise((resolve) => {
      let settled = false;
      const modal = new EnterFolderPathModal(this.app, this.getFolderPath(), (folder) => {
        settled = true;
        resolve(folder);
      });
      const originalClose = modal.close.bind(modal);
      modal.close = () => {
        originalClose();
        if (!settled) {
          resolve(null);
        }
      };
      modal.open();
    });
  }

  public async saveToConfiguredFile(namesText: string, templateOf?: string, placeGenerator?: PlaceGenerator) {
    const filePath = this.getResolvedFilePath();
    if (!filePath) {
      this.setStatus("No folder set for name packs. Set one first.");
      return;
    }

    const names = extractNamesFromMarkdown(namesText);
    if (names.length === 0 && !templateOf) {
      this.setStatus("No names to save. Enter at least one name.");
      return;
    }
    // §10: List and Breakdown packs keep their ## sections; packs without headings save as before.
    const sectioned =
      this.currentPackType === "listPack" || this.currentPackType === "breakdownPack" || this.currentPackType === "placePack"
        ? parseNameSections(namesText) ?? undefined
        : undefined;

    const normalizedFilePath = normalizePath(filePath);
    const folderPath = normalizedFilePath.includes("/")
      ? normalizedFilePath.substring(0, normalizedFilePath.lastIndexOf("/"))
      : "";
    if (folderPath && !this.app.vault.getFolderByPath(folderPath)) {
      this.setStatus(`Folder not found at ${folderPath}. Select or create it first.`);
      return;
    }

    const packType = this.currentPackType;
    if (!isPackType(packType)) {
      this.setStatus("Recipes and presets are saved from their own editors.");
      return;
    }
    const packName = this.plugin.settings.packName?.trim() ?? "";
    const nameIssue = nameProblem(packName);
    if (nameIssue) {
      this.setStatus(nameIssue);
      return;
    }
    const content = createNamesFileContent(packName, names, packType, {
      templateOf,
      sectioned,
      placeGenerator,
      placeParts: packType === "placePack" ? await this.savedPlaceParts(normalizedFilePath) : undefined,
    });
    try {
      const existingFile = this.app.vault.getFileByPath(normalizedFilePath);
      if (existingFile instanceof TFile) {
        if (await this.isTemplateFile(existingFile)) {
          this.setStatus("A template already has that name. Choose another pack name.");
          return;
        }
        await this.app.vault.modify(existingFile, content);
      } else {
        await this.app.vault.create(normalizedFilePath, content);
      }
    } catch {
      this.setStatus(`Failed to save names to ${filePath}.`);
      return;
    }

    this.setStatus("");
    // Compound brief §2.2: small Breakdown lists save with a warning.
    // Place generators brief §4.4: breakdown place lists count; list place packs are exempt.
    if (packType === "breakdownPack" || (packType === "placePack" && (placeGenerator ?? "breakdown") === "breakdown")) {
      this.warnShortLists(shortBreakdownLists([{ body: namesText, breakdown: true }]));
    }
  }

  /** Place fixed parts brief §5: the fixed-part keys a place pack's note already has, so saving over it keeps them. */
  private async savedPlaceParts(path: string): Promise<PlacePartKeys> {
    const file = this.app.vault.getFileByPath(path);
    return file instanceof TFile ? placePartKeys(parseNamesFileContent(await this.app.vault.cachedRead(file))) : {};
  }

  /** §2.2: one notice naming every Breakdown list under the minimum. */
  private warnShortLists(short: ReturnType<typeof shortBreakdownLists>) {
    if (short.length > 0) new Notice(shortListsSaveNotice(short), 10000);
  }

  public async saveCompoundToConfiguredFile(
    parts: (string[] | CompoundPart)[],
    generator: CompoundGenerator,
    joining: "joined" | "spaced",
    templateOf?: string,
    options: { partUse?: CompoundUse[]; partGenerators?: CompoundPartGenerator[]; place?: boolean } = {},
  ) {
    const filePath = this.getResolvedFilePath();
    if (!filePath) {
      this.setStatus("No folder set for name packs. Set one first.");
      return;
    }

    if (!templateOf && parts.some((part) => (Array.isArray(part) ? part : part.names).length === 0)) {
      this.setStatus("No names to save. Enter at least one name for each part.");
      return;
    }

    const normalizedFilePath = normalizePath(filePath);
    const folderPath = normalizedFilePath.includes("/")
      ? normalizedFilePath.substring(0, normalizedFilePath.lastIndexOf("/"))
      : "";
    if (folderPath && !this.app.vault.getFolderByPath(folderPath)) {
      this.setStatus(`Folder not found at ${folderPath}. Select or create it first.`);
      return;
    }

    const packName = this.plugin.settings.packName?.trim() ?? "";
    const nameIssue = nameProblem(packName);
    if (nameIssue) {
      this.setStatus(nameIssue);
      return;
    }
    const content = createCompoundNamesFileContent(packName, parts, generator, joining, templateOf, {
      ...options,
      placeParts: options.place ? await this.savedPlaceParts(normalizedFilePath) : undefined,
    });
    try {
      const existingFile = this.app.vault.getFileByPath(normalizedFilePath);
      if (existingFile instanceof TFile) {
        if (await this.isTemplateFile(existingFile)) {
          this.setStatus("A template already has that name. Choose another pack name.");
          return;
        }
        await this.app.vault.modify(existingFile, content);
      } else {
        await this.app.vault.create(normalizedFilePath, content);
      }
    } catch {
      this.setStatus(`Failed to save names to ${filePath}.`);
      return;
    }

    this.setStatus("");
    this.warnShortLists(
      shortBreakdownLists(
        parts.map((part, i) => ({
          part: i + 1,
          body: serialiseCompoundPart(part),
          breakdown: partIsBreakdown(generator, options.partGenerators, i),
        })),
      ),
    );
  }

  public async saveMixToConfiguredFile(sources: MixSourceRef[], templateOf?: string) {
    const filePath = this.getResolvedFilePath();
    if (!filePath) {
      this.setStatus("No folder set for name packs. Set one first.");
      return;
    }

    if (!templateOf && sources.length < 2) {
      this.setStatus("A mix pack needs at least two source packs.");
      return;
    }

    const normalizedFilePath = normalizePath(filePath);
    const folderPath = normalizedFilePath.includes("/")
      ? normalizedFilePath.substring(0, normalizedFilePath.lastIndexOf("/"))
      : "";
    if (folderPath && !this.app.vault.getFolderByPath(folderPath)) {
      this.setStatus(`Folder not found at ${folderPath}. Select or create it first.`);
      return;
    }

    const packName = this.plugin.settings.packName?.trim() ?? "";
    const nameIssue = nameProblem(packName);
    if (nameIssue) {
      this.setStatus(nameIssue);
      return;
    }
    const content = createMixNamesFileContent(packName, sources, templateOf);
    try {
      const existingFile = this.app.vault.getFileByPath(normalizedFilePath);
      if (existingFile instanceof TFile) {
        if (await this.isTemplateFile(existingFile)) {
          this.setStatus("A template already has that name. Choose another pack name.");
          return;
        }
        await this.app.vault.modify(existingFile, content);
      } else {
        await this.app.vault.create(normalizedFilePath, content);
      }
    } catch {
      this.setStatus(`Failed to save mix pack to ${filePath}.`);
      return;
    }

    this.setStatus("");
  }

  /** The packs, recipes and presets in the names folder, or the built-in examples where it has none. */
  private async refreshPackDropdown(options: { preserveSelection?: boolean } = {}) {
    if (!this.packDropdownMenuEl) return;
    const folderPath = this.getFolderPath();
    let found = !!this.app.vault.getFolderByPath(normalizePath(folderPath));
    if (!found) {
      try {
        found = !!(await ensureVaultFolder(this.app, folderPath));
      } catch {
        found = false;
      }
    }
    const { picker = [] } = await this.host.context("markov");
    this.renderPackDropdownMenu(picker);
    const lastUsed = picker.find((p) => p.path === this.plugin.settings.namesFilePath);
    if (options.preserveSelection && lastUsed) this.showLoaded(lastUsed);
    else if (picker.length > 0) await this.loadPack((lastUsed ?? picker[0]).path);
    if (!found) this.setStatus(`Folder not found at ${folderPath}.`);
  }

  private async loadPack(packPath: string) {
    const context = await this.host.context("markov");
    const entry = context.picker?.find((p) => p.path === packPath);
    if (!entry) {
      this.setStatus(`Pack not found at ${packPath}.`);
      return;
    }
    this.host.setState("markov", this.host.module("markov").choose(this.host.state("markov"), "pack", entry.path, context));
    this.recipeEtymology = undefined;
    this.plugin.settings.packName = entry.name;
    this.plugin.settings.namesFilePath = entry.path;
    this.plugin.settings.folderPath = this.getFolderPath() || DEFAULT_NAMES_FOLDER;
    await this.plugin.saveSettings();
    this.showLoaded(entry);
    this.setStatus(entry.notice);
  }

  /** The loaded pack's box, its sentence and, for a preset, "Open in". */
  private showLoaded(entry: PickerEntry) {
    const lists = (e: PickerEntry | undefined) => e?.sections.map((s) => s.label).join("\n");
    // A pack whose lists were edited starts again on its first.
    if (this.loadedEntry?.path === entry.path && lists(this.loadedEntry) !== lists(entry)) {
      this.host.setState("markov", this.host.module("markov").choose(this.host.state("markov"), "pack", entry.path, this.host.known("markov")));
    }
    this.loadedEntry = entry;
    this.currentPackType = entry.type;
    this.renderPackTrigger();
    this.renderSectionSentence();
    this.refreshOpenPreset();
  }

  /** "Open in …", for a preset of a module still offered. */
  private refreshOpenPreset() {
    const entry = this.loadedEntry;
    // Place modules split brief §9.3: a preset of a retired module runs as saved, with no "Open in".
    const retired = entry?.retired !== undefined;
    if (entry?.opensIn) this.openPresetButton?.setAttribute("title", `Open in ${SECTION_LABELS[entry.opensIn]}`);
    if (entry?.opensIn) this.openPresetButton?.toggle(this.activeSection === "markov" && !retired);
    else this.openPresetButton?.hide();
  }

  /**
   * §7: applies a pack's template. A missing template, a template that itself has a template, or
   * one of a different pack type stops generation with a message naming the template.
   */
  /** §7: saving never overwrites a template (e.g. a derived pack given its template's name). */
  public async isTemplateFile(file: TFile): Promise<boolean> {
    try {
      const frontmatter = (await this.app.vault.cachedRead(file)).match(/^---\s*\n([\s\S]*?)\n---/);
      return !!frontmatter && !!parseTemplateFields(frontmatter[1]).template;
    } catch {
      return false;
    }
  }

  /** Place modules split brief §9.3: the retired module's saved sentence, as plain text under a heading, with no links. */
  private renderRetiredPresetNote(el: HTMLElement, sentence: string) {
    el.createDiv({ cls: "nameforge-modal__retired-heading", text: RETIRED_PRESET_HEADING });
    if (sentence) el.createDiv({ cls: "nameforge-modal__retired-sentence", text: sentence });
  }

  /** Recipe results: placeholders muted, etymology beneath each name when the toggle is on. */
  /**
   * Recipe-style results: placeholders muted, etymology beneath each name when its toggle is on.
   * `etymology` picks whose toggle: recipe packs, the place-name modules (off by default), or none
   * (river names: no etymology button at all).
   */
  private renderRecipeResults(names: readonly GeneratedItem[], etymology: "recipe" | "module" | "none" = "recipe") {
    if (!this.resultsEl) return;
    this.resultsEl.empty();
    const shown = () => (etymology === "module" ? this.moduleEtymology : etymology === "recipe" ? !!this.recipeEtymology : false);
    const list = this.resultsEl.createEl("ul", { cls: "nameforge-modal__results-list nameforge-modal__recipe-results" });
    list.toggleClass("is-etymology-hidden", !shown());
    const actions = this.resultsEl.createDiv({ cls: "nameforge-modal__results-actions" });
    this.buildSeedControls(actions.createDiv({ cls: "nameforge-modal__seed-group" }));
    const buttonsGroup = actions.createDiv({ cls: "nameforge-modal__results-buttons" });
    const button = (icon: string, title: string) => {
      const b = buttonsGroup.createEl("button", { cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg", attr: { type: "button", title } });
      setIcon(b, icon);
      return b;
    };
    if (etymology !== "none") {
      const etymologyButton = button(ICON_LIST_TREE, "Etymology");
      const updateEtymology = () => {
        etymologyButton.toggleClass("is-active", shown());
        etymologyButton.setAttribute("aria-pressed", String(shown()));
        list.toggleClass("is-etymology-hidden", !shown());
      };
      etymologyButton.addEventListener("click", () => {
        if (etymology === "module") this.moduleEtymology = !this.moduleEtymology;
        else this.recipeEtymology = !this.recipeEtymology;
        updateEtymology();
      });
      updateEtymology();
    }
    const insertButton = button(ICON_TEXT_INSERT, "Insert");
    const checklistButton = button(ICON_CHECKLIST_INSERT, "Insert checklist");
    const bulletButton = button(ICON_BULLET_INSERT, "Insert bullet list");

    const selected = (): string[] =>
      Array.from(list.querySelectorAll("li.is-selected")).map((el) => names[Number((el as HTMLElement).dataset.index)].text);
    const update = () => {
      const n = selected().length;
      insertButton.disabled = n !== 1;
      checklistButton.disabled = n === 0;
      bulletButton.disabled = n === 0;
    };
    this.clearResultsSelection = () => {
      list.querySelectorAll("li.is-selected").forEach((el) => el.classList.remove("is-selected"));
      update();
    };
    names.forEach((n, i) => {
      const item = list.createEl("li", { attr: { "data-index": String(i) } });
      const nameEl = item.createDiv({ cls: "nameforge-modal__recipe-name" });
      // Placeholders are shown muted (§8).
      for (const part of n.text.split(/(\[[^\]]+\])/)) {
        if (!part) continue;
        if (part.startsWith("[")) nameEl.createSpan({ cls: "nameforge-modal__placeholder-part", text: part });
        else nameEl.appendText(part);
      }
      if (etymology !== "none") item.createDiv({ cls: "nameforge-modal__recipe-etymology", text: n.etymology });
      item.addEventListener("click", () => {
        item.classList.toggle("is-selected");
        update();
      });
    });
    if (names.length === 0) list.createEl("li", { cls: "nameforge-modal__placeholder", text: "No names generated." });
    insertButton.addEventListener("click", () => {
      const [text] = selected();
      if (text) this.insertPlainText(text);
    });
    checklistButton.addEventListener("click", () => {
      const lines = selected();
      if (lines.length > 0) this.insertNamesAsList(lines, "checklist");
    });
    bulletButton.addEventListener("click", () => {
      const lines = selected();
      if (lines.length > 0) this.insertNamesAsList(lines, "bullet");
    });
    if (this.panelMode) {
      const history = this.resultsEl.createEl("button", { cls: "nameforge-modal__panel-action", attr: { type: "button" } });
      setIcon(history.createSpan({ cls: "nameforge-modal__panel-action-icon" }), ICON_PREVIOUS_GENERATIONS);
      history.createSpan({ cls: "nameforge-modal__panel-action-label", text: "previous generations" });
      history.addEventListener("click", () => new PreviousGenerationsModal(this.app, this).open());
    }
    update();
  }

  /** The markov generator's sentence: "Use the ‹male› names", for a pack with lists to choose between. */
  private renderSectionSentence() {
    const el = this.sectionSentenceEl;
    if (!el) return;
    el.empty();
    const retired = this.loadedEntry?.retired;
    if (retired !== undefined) this.renderRetiredPresetNote(el, retired);
    else this.drawSentence("markov", () => el);
    el.toggle(this.activeSection === "markov" && (retired !== undefined || !!this.loadedEntry?.sections.length));
    this.syncPillSpacing();
  }

  private request(section: NameForgeSection, seed?: number): GenerateRequest {
    const { faithfulness = 2, strictness = 3 } = this.plugin.settings;
    return {
      count: this.generationCount,
      seed: seed ?? (this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined),
      notes: this.host.notes,
      faithfulness,
      strictness,
      pause: this.progress(section),
    };
  }

  /** Shows the dots when a slow run starts and its count as it goes, and yields between names so that they keep moving (recipe takeover §A6). */
  private progress(section: NameForgeSection): GenerateRequest["pause"] {
    const el = this.resultsEl;
    return async (done, of) => {
      const takeover = section === "nameTakeover";
      const text = takeover ? `Taking over ${done} of ${of}…` : section === "nameAgeing" ? "Ageing…" : undefined;
      if (done === 0) {
        if (takeover) this.setStatus("");
        renderLoading(el, text);
        await waitForPaint();
        return;
      }
      const label = el?.querySelector(".nameforge-modal__loading-text");
      if (label && text) label.textContent = text;
      await waitForTask();
    };
  }

  /** Runs the active module. `seed` and `problems` are a note's, where one asked for the run. */
  private async generateSelectedCount(seed?: number, problems: string[] = []) {
    const section = this.activeSection;
    const module = this.host.module(section);
    if (section === "nameAgeing" && module.input) this.host.setState(section, module.input.set(this.host.state(section), this.ageingSourceInput?.value ?? ""));
    const result = await module.generate(this.host.state(section), this.request(section, seed));
    for (const alert of result.alerts ?? []) new Notice(`nameForge: ${alert}`);
    this.inView(section, () => {
      if (!result.stopped) this.showResult(result);
      this.setStatus([...problems, ...result.notices].join(" "));
    });
    await this.recordHistory(result);
  }

  /** What a run gave, drawn as its module's results are. */
  private showResult(result: GenerateResult) {
    const { items } = result;
    if (items.length > 0 || result.history) this.currentSeed = result.seed;
    this.currentKit = result.kit ?? null;
    if (result.contents) {
      this.showContents(result.contents);
      return;
    }
    if (result.kit) {
      this.renderKitResult(result.kit);
      return;
    }
    if (result.ageing) {
      this.renderAgeingResults(items.map((i) => ({ name: i.text, trail: i.trail ?? [] })));
      return;
    }
    if (this.activeSection === "nameTakeover") {
      this.takeoverView.renderResults(this.resultsEl, items.map((i) => ({ native: i.from ?? "", adopted: i.text })));
      return;
    }
    const entry = this.activeSection === "markov" ? this.loadedEntry : undefined;
    const from = entry?.opensIn ?? this.activeSection;
    if ((entry && isPackType(entry.type)) || from === "calendarNames" || from === "skyNames") {
      this.renderResults(items.map((i) => i.text), items.length === 0 ? result.message : undefined, items.map((i) => i.tag));
      return;
    }
    this.recipeEtymology ??= result.etymology;
    this.renderRecipeResults(items, result.etymology !== undefined ? "recipe" : items.some((i) => i.etymology) ? "module" : "none");
  }

  /**
   * Appends the just-used seed to the config file's generation history,
   * most-recent first, capped at MAX_HISTORY_ENTRIES.
   */
  /** The module whose history the previous generations list shows: the active one. */
  public historySectionShown(): NameForgeSection {
    return this.activeSection;
  }

  /** Adds a run to the configuration note's history, or name ageing's to its own: newest first, capped. */
  private async recordHistory(result: GenerateResult) {
    if (!result.history) return;
    const { settings } = this.plugin;
    const at = { timestamp: historyTimestamp(new Date()), seed: result.seed };
    if (result.ageing) {
      settings.ageingHistory = [{ ...at, label: result.history }, ...(settings.ageingHistory ?? [])].slice(0, MAX_HISTORY_ENTRIES);
    } else {
      const entry = { packName: result.history, ...at, count: result.count, ...(result.document ? { block: result.document.block } : {}) };
      settings.previousGenerations = [entry, ...(settings.previousGenerations ?? [])].slice(0, MAX_HISTORY_ENTRIES);
    }
    await this.plugin.saveSettings();
  }

  private async copySeedToClipboard() {
    const value = this.seedInputEl?.value?.trim();
    if (!value) {
      this.setStatus("No seed to copy yet.");
      return;
    }
    await navigator.clipboard.writeText(value);
    this.setStatus("");
  }

  private updateSeedLockButton() {
    if (!this.seedLockButton) return;
    this.seedLockButton.classList.toggle("is-active", this.seedLocked);
    this.seedLockButton.setAttribute("aria-pressed", String(this.seedLocked));
    this.seedLockButton.setAttribute(
      "title",
      this.seedLocked ? "Seed locked — Generate will reuse it" : "Seed unlocked — Generate will randomize"
    );
  }

  private buildSeedControls(container: HTMLElement) {
    this.seedInputEl = container.createEl("input", {
      cls: "nameforge-modal__seed-input",
      attr: {
        type: "text",
        placeholder: "Seed",
        title: "Seed used for the last generation. Lock it, then Generate again to reproduce that batch.",
      },
    });
    this.seedInputEl.value = this.currentSeed !== null ? String(this.currentSeed) : "";

    this.seedLockButton = container.createEl("button", {
      cls: "nameforge-modal__icon-action",
      attr: { type: "button", "aria-pressed": String(this.seedLocked) },
    });
    setIcon(this.seedLockButton, ICON_SEED_LOCK);
    this.seedLockButton.addEventListener("click", () => {
      this.seedLocked = !this.seedLocked;
      this.updateSeedLockButton();
    });
    this.updateSeedLockButton();

    const copyButton = container.createEl("button", {
      cls: "nameforge-modal__icon-action",
      attr: { type: "button", title: "Copy seed" },
    });
    setIcon(copyButton, ICON_SEED_COPY);
    copyButton.addEventListener("click", () => {
      void this.copySeedToClipboard();
    });

    const historyButton = container.createEl("button", {
      cls: "nameforge-modal__icon-action",
      attr: { type: "button", title: "Previous generations" },
    });
    setIcon(historyButton, ICON_PREVIOUS_GENERATIONS);
    historyButton.addEventListener("click", () => {
      if (this.activeSection === "nameAgeing") new AgeingHistoryModal(this.app, this).open();
      else new PreviousGenerationsModal(this.app, this).open();
    });
  }

  private renderResults(names: string[], placeholderMessage?: string, tags?: (string | undefined)[]) {
    if (!this.resultsEl) {
      return;
    }

    this.resultsEl.empty();

    const list = this.resultsEl.createEl("ul", { cls: "nameforge-modal__results-list" });

    const actions = this.resultsEl.createDiv({ cls: "nameforge-modal__results-actions" });

    const seedGroup = actions.createDiv({ cls: "nameforge-modal__seed-group" });
    this.buildSeedControls(seedGroup);

    const buttonsGroup = actions.createDiv({ cls: "nameforge-modal__results-buttons" });
    const insertButton = buttonsGroup.createEl("button", {
      cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
      attr: { type: "button", title: "Insert" },
    });
    setIcon(insertButton, ICON_TEXT_INSERT);
    const checklistButton = buttonsGroup.createEl("button", {
      cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
      attr: { type: "button", title: "Insert checklist" },
    });
    setIcon(checklistButton, ICON_CHECKLIST_INSERT);
    const bulletButton = buttonsGroup.createEl("button", {
      cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
      attr: { type: "button", title: "Insert bullet list" },
    });
    setIcon(bulletButton, ICON_BULLET_INSERT);

    const getSelectedNames = (): string[] =>
      Array.from(list.querySelectorAll("li.is-selected")).map(resultName);

    const updateInsertButtons = () => {
      const selected = getSelectedNames();
      insertButton.disabled = selected.length !== 1;
      checklistButton.disabled = selected.length === 0;
      bulletButton.disabled = selected.length === 0;
    };

    this.clearResultsSelection = () => {
      list.querySelectorAll("li.is-selected").forEach((el) => el.classList.remove("is-selected"));
      updateInsertButtons();
    };

    if (placeholderMessage) {
      list.createEl("li", { cls: "nameforge-modal__placeholder", text: placeholderMessage });
    } else {
      names.forEach((name, i) => {
        // §1.3: the name lives in a data attribute; the tag is display-only.
        const item = list.createEl("li", { text: name, attr: { "data-name": name } });
        const tag = tags?.[i];
        if (tag) item.createSpan({ cls: "nameforge-modal__result-tag", text: ` · ${tag}` });
        item.addEventListener("click", () => {
          item.classList.toggle("is-selected");
          updateInsertButtons();
        });
      });
    }

    insertButton.addEventListener("click", () => {
      const [name] = getSelectedNames();
      if (name) this.insertPlainText(name);
    });
    checklistButton.addEventListener("click", () => {
      const selected = getSelectedNames();
      if (selected.length > 0) this.insertNamesAsList(selected, "checklist");
    });
    bulletButton.addEventListener("click", () => {
      const selected = getSelectedNames();
      if (selected.length > 0) this.insertNamesAsList(selected, "bullet");
    });

    if (this.panelMode) {
      const createPack = this.resultsEl.createEl("button", {
        cls: "nameforge-modal__panel-action",
        attr: { type: "button" },
      });
      setIcon(createPack.createSpan({ cls: "nameforge-modal__panel-action-icon" }), ICON_CREATE_PACKS);
      createPack.createSpan({
        cls: "nameforge-modal__panel-action-label",
        text: "create name pack",
      });
      createPack.addEventListener("click", () => {
        new NameForgeEditorModal(this.app, this, "", "").open();
      });

      const previousGenerations = this.resultsEl.createEl("button", {
        cls: "nameforge-modal__panel-action",
        attr: { type: "button" },
      });
      setIcon(
        previousGenerations.createSpan({ cls: "nameforge-modal__panel-action-icon" }),
        ICON_PREVIOUS_GENERATIONS,
      );
      previousGenerations.createSpan({
        cls: "nameforge-modal__panel-action-label",
        text: "previous generations",
      });
      previousGenerations.addEventListener("click", () => {
        new PreviousGenerationsModal(this.app, this).open();
      });
    }

    updateInsertButtons();
  }

  private getActiveEditor(): Editor | undefined {
    return this.app.workspace.activeEditor?.editor;
  }

  private insertPlainText(name: string) {
    const editor = this.getActiveEditor();
    if (!editor) {
      this.setStatus("No active note to insert into. Click into a note first.");
      return;
    }

    editor.replaceSelection(name);
    editor.focus();
    this.dismissAfterInsert();
  }

  private insertNamesAsList(names: string[], listType: "bullet" | "checklist") {
    if (names.length === 0) {
      return;
    }

    const editor = this.getActiveEditor();
    if (!editor) {
      this.setStatus("No active note to insert into. Click into a note first.");
      return;
    }

    const marker = listType === "checklist" ? "- [ ] " : "- ";
    const emptyMarkerPattern = listType === "checklist"
      ? /^(\s*)[-*+]\s\[ \]\s$/
      : /^(\s*)[-*+]\s$/;

    const cursor = editor.getCursor();
    const lineText = editor.getLine(cursor.line);

    let from = cursor;
    let insertion: string;

    if (/^\s*$/.test(lineText)) {
      // Blank line: insert directly, no leading newline.
      insertion = names.map((name) => `${marker}${name}`).join("\n");
    } else if (cursor.ch === lineText.length && emptyMarkerPattern.test(lineText)) {
      // Cursor right after an empty, type-matching marker: reuse it for the first name.
      const indent = lineText.match(emptyMarkerPattern)?.[1] ?? "";
      const [first, ...rest] = names;
      insertion = first + rest.map((name) => `\n${indent}${marker}${name}`).join("");
    } else {
      // Real content on the line: insert at the END of the line, then newline + list,
      // so mid-line text is never split.
      from = { line: cursor.line, ch: lineText.length };
      insertion = "\n" + names.map((name) => `${marker}${name}`).join("\n");
    }

    editor.replaceRange(insertion, from);
    this.setStatus("");
    this.clearResultsSelection();
  }

  public setStatus(message: string) {
    if (this.statusEl) {
      this.statusEl.textContent = message;
    }
  }

  /** Pack name → its icon in the pack box, for the history list. */
  public async buildPackIconByName(): Promise<Map<string, string>> {
    const { picker = [] } = await this.host.context("markov");
    return new Map(picker.filter((p) => !p.example && (p.type === "recipePack" || isPackType(p.type))).map((p) => [p.name, packTypeIconId(p.type, p.generator)]));
  }

  public scanFolderPacks(): Promise<MixPackIndexEntry[]> {
    return this.host.packIndex(this.plugin.settings);
  }

  /** Template packs of one type (or word lists), for "Start from template" in the editor. */
  /** The user's own template notes of the given pack types, with their names or parts, for the templates pane. */
  public async listTemplates(kinds: PickerType[]): Promise<TemplateEntry[]> {
    const folderPath = this.getFolderPath();
    const folder = folderPath ? this.app.vault.getFolderByPath(normalizePath(folderPath)) : null;
    if (!folder) return [];
    const out: TemplateEntry[] = [];
    for (const child of folder.children) {
      if (!(child instanceof TFile) || child.extension !== "md") continue;
      try {
        const content = await this.app.vault.cachedRead(child);
        if (!isValidNamePackContent(content)) continue;
        const parsed = parseNamesFileContent(content);
        if (!parsed.template || !kinds.includes(parsed.packType)) continue;
        out.push(
          isCompoundPack(parsed)
            ? { name: child.basename, parts: parsed.parts ?? [], partTexts: compoundPartData(parsed).map(serialiseCompoundPart) }
            : { name: child.basename, names: parsed.names, placeGenerator: parsed.placeGenerator },
        );
      } catch {
        continue;
      }
    }
    return out.sort((a, b) => a.name.localeCompare(b.name));
  }

  public async listFolderPacks(): Promise<{
    path: string;
    packName: string;
    packType: PickerType;
    compoundGenerator?: CompoundGenerator;
  }[]> {
    const index = await this.scanFolderPacks();
    return index.filter((entry) => !entry.parsed.template).map((entry) => ({
      path: entry.path,
      packName: entry.parsed.packName || entry.path.split("/").pop()?.replace(/\.md$/i, "") || entry.path,
      packType: entry.parsed.packType,
      compoundGenerator: entry.parsed.compoundGenerator,
    }));
  }
}

/** The ageing run history — separate from generation history, reached from the ageing section. */
class AgeingHistoryModal extends Modal {
  constructor(
    app: App,
    private parent: NameForgeModal,
  ) {
    super(app);
  }

  onOpen() {
    this.titleEl.setText("Ageing history");
    this.modalEl.addClass("nameforge-history-modal");
    const { contentEl } = this;
    contentEl.addClass("nameforge-history-modal__content");
    const history = this.parent.plugin.settings.ageingHistory ?? [];
    if (history.length === 0) {
      contentEl.createDiv({ cls: "nameforge-history-modal__empty", text: "No ageing runs yet." });
      return;
    }
    const list = contentEl.createDiv({ cls: "nameforge-history-modal__list" });
    for (const entry of history) {
      const row = list.createDiv({ cls: "nameforge-history-modal__row" });
      setIcon(row.createSpan({ cls: "nameforge-history-modal__pack-icon" }), SECTION_ICONS.nameAgeing);
      row.createSpan({ cls: "nameforge-history-modal__pack-name", text: entry.label });
      row.createSpan({ cls: "nameforge-history-modal__seed", text: String(entry.seed) });
      const copy = row.createEl("button", { cls: "nameforge-history-modal__copy", attr: { type: "button", title: "Copy seed" } });
      setIcon(copy, ICON_SEED_COPY);
      copy.addEventListener("click", (event) => {
        event.stopPropagation();
        void navigator.clipboard.writeText(String(entry.seed));
      });
    }
  }

  onClose() {
    this.contentEl.empty();
  }
}

/** Headerless list of prior generations (Forge panel only). */
class PreviousGenerationsModal extends Modal {
  constructor(
    app: App,
    private parent: NameForgeModal,
  ) {
    super(app);
  }

  onOpen() {
    this.titleEl.empty();
    this.titleEl.hide();
    this.modalEl.addClass("nameforge-history-modal");

    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("nameforge-history-modal__content");

    void this.renderList(contentEl);
  }

  onClose() {
    this.contentEl.empty();
  }

  private async renderList(container: HTMLElement) {
    // Each module shows only its own history (river names only in river names, and so on).
    const section = this.parent.historySectionShown();
    const history = (this.parent.plugin.settings.previousGenerations ?? []).filter(
      (entry) => historySection(entry.packName) === section,
    );
    if (history.length === 0) {
      container.createDiv({
        cls: "nameforge-history-modal__empty",
        text: "No previous generations yet.",
      });
      return;
    }

    const iconsByName = await this.parent.buildPackIconByName();
    const list = container.createDiv({ cls: "nameforge-history-modal__list" });

    for (const entry of history) {
      const row = list.createDiv({ cls: "nameforge-history-modal__row" });
      const iconEl = row.createSpan({ cls: "nameforge-history-modal__pack-icon" });
      const entrySection = historySection(entry.packName);
      setIcon(
        iconEl,
        entrySection === "markov"
          ? iconsByName.get(entry.packName) ?? ICON_BREAKDOWN_PACK
          : entry.packName.startsWith(GENERIC_PLACE_NAMES_HISTORY_NAME)
          ? ICON_GENERIC_PLACE_NAMES
          : SECTION_ICONS[entrySection],
      );
      row.createSpan({
        cls: "nameforge-history-modal__pack-name",
        text: entry.packName || "nameForge",
      });
      row.createSpan({
        cls: "nameforge-history-modal__seed",
        text: String(entry.seed),
      });
      const copyButton = row.createEl("button", {
        cls: "nameforge-history-modal__copy",
        attr: { type: "button", title: "Copy seed" },
      });
      setIcon(copyButton, ICON_SEED_COPY);
      copyButton.addEventListener("click", (event) => {
        event.stopPropagation();
        void navigator.clipboard.writeText(String(entry.seed));
      });
      // Settlement kit §1.2: a kit's row shows its block again (no regeneration).
      const block = entry.block;
      if (block) {
        row.addClass("is-clickable");
        const place = historySection(entry.packName) === "placeContents";
        row.setAttribute("title", place ? "Show this place again" : "Show this settlement again");
        row.addEventListener("click", () => {
          this.parent.showKitBlock(block, place ? "placeContents" : "settlementKit");
          this.close();
        });
      }
    }
  }
}

const NAME_TEXTAREA_PLACEHOLDER =
  "Paste names as CSV, one per line, or space-separated; or a mix. nameForge tidies them up.\n\nKeelin\nOsbert\nBrynn\nMarusa\n\nor\n\nKeelin, Osbert, Brynn, Marusa\n\nor\n\nKeelin Osbert Brynn Marusa\n\n---\n\n# pack name\nThe name of the pack. It's used instead of the Pack Name box, which can be left empty. Without it, the Pack Name box (or YAML packName) names the pack.\n\n## pack separator\nThe pack separator is used to divide a name pack into various segments such as male, female, noble, saints, child, or other types of names.";
const PLACE_TEXTAREA_PLACEHOLDER =
  "Paste names as CSV, one per line, or space-separated; or a mix. nameForge tidies them up.\n\nThael\nBehem\nPresburg\nKelheim\n\nor\n\nThael, Behem, Presburg, Kelheim\n\n---\n\n# pack name\nThe name of the pack. It's used instead of the Pack Name box, which can be left empty. Without it, the Pack Name box (or YAML packName) names the pack.\n\n## pack separator\nThe pack separator is used to divide a name pack into various segments such as towns, villages, ports, rivers, or other types of place names.";

/** The editor's text boxes: one per text tab. */
type TextPane = "breakdownPack" | "listPack" | "placePack";

class NameForgeEditorModal extends Modal {
  private parent: NameForgeModal;
  /** The active tab's text box (one of textPanes), or null on the tabs without one. */
  private inputEl: HTMLTextAreaElement | null = null;
  private textPanes: Partial<Record<TextPane, HTMLTextAreaElement>> = {};
  private packNameInput: HTMLInputElement | null = null;
  private breakdownButton: HTMLButtonElement | null = null;
  private listButton: HTMLButtonElement | null = null;
  private compoundButton: HTMLButtonElement | null = null;
  private placeButton: HTMLButtonElement | null = null;
  private mixButton: HTMLButtonElement | null = null;
  /** The templates pane, beside the stage's current pane. */
  private templatesButton: HTMLButtonElement | null = null;
  private templatesPaneEl: HTMLElement | null = null;
  private templatesOpen = false;
  private stageEl: HTMLElement | null = null;
  private selectedPackType: PickerType = "breakdownPack";
  private initialText: string;
  private initialPackName: string;

  private compoundSectionEl: HTMLElement | null = null;
  /** Compound brief §5: the people compound section's sentences and part boxes. */
  private peopleCompound: CompoundPartsEditor | null = null;
  /** Place generators brief §4: the Place pane — its sentence, the text box or the compound parts. */
  private placeSectionEl: HTMLElement | null = null;
  private placeSentenceEl: HTMLElement | null = null;
  private placeCompoundEl: HTMLElement | null = null;
  private placeCompound: CompoundPartsEditor | null = null;
  private placeGenerator: PlaceGenerator = "breakdown";

  private mixSectionEl: HTMLElement | null = null;
  private mixSourcesEl: HTMLElement | null = null;
  private mixHintEl: HTMLElement | null = null;
  private mixSources: MixSourceRef[] = [
    { packName: "", weight: 50 },
    { packName: "", weight: 50 },
  ];
  private mixAvailablePacks: { path: string; packName: string; packType: PickerType }[] = [];

  constructor(app: App, parent: NameForgeModal, initialText: string, initialPackName: string) {
    super(app);
    this.parent = parent;
    this.initialText = initialText;
    this.initialPackName = initialPackName;
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("nameforge-editor-window");
    contentEl.addClass("nameforge-editor-modal");

    const packNameRow = contentEl.createDiv({ cls: "nameforge-modal__pack-name-row" });
    packNameRow.createEl("label", { text: "Pack Name" });
    this.packNameInput = packNameRow.createEl("input", {
      cls: "nameforge-modal__pack-name-input",
      attr: {
        type: "text",
        placeholder: "nameForge Pack",
        value: this.initialPackName,
      },
    });
    this.packNameInput.value = this.initialPackName;

    const typeToggle = contentEl.createDiv({ cls: "nameforge-modal__toggle-panel nameforge-modal__pack-type-toggle" });
    const addTypeButton = (label: string, iconId: string): HTMLButtonElement => {
      const button = typeToggle.createEl("button", { cls: "nameforge-modal__toggle-button" });
      setIcon(button.createSpan({ cls: "nameforge-modal__toggle-button-icon" }), iconId);
      button.createSpan({ text: label });
      return button;
    };
    this.breakdownButton = addTypeButton("Breakdown", ICON_BREAKDOWN_PACK);
    this.breakdownButton.addClass("is-pill-top-left");
    this.breakdownButton.addEventListener("click", () => {
      this.setPackType("breakdownPack");
    });

    this.listButton = addTypeButton("List", ICON_LIST_PACK);
    this.listButton.addEventListener("click", () => {
      this.setPackType("listPack");
    });

    this.compoundButton = addTypeButton("Compound", ICON_COMPOUND_BREAKDOWN_PACK);
    this.compoundButton.addEventListener("click", () => {
      this.setPackType("compoundPack");
    });

    this.mixButton = addTypeButton("Mix", ICON_MIX_PACK);
    this.mixButton.addClass("is-pill-top-right");
    this.mixButton.addEventListener("click", () => {
      this.setPackType("mixPack");
    });
    // Place and Biome sit on a second line.
    typeToggle.createDiv({ cls: "nameforge-modal__toggle-break" });
    this.placeButton = addTypeButton("Place", ICON_PLACE_PACK);
    this.placeButton.addClass("is-pill-bottom-left");
    this.placeButton.addEventListener("click", () => {
      this.setPackType("placePack");
    });

    // Biomes have a window of their own.
    addTypeButton("Biome", ICON_BIOME).addEventListener("click", () => this.parent.openBiomeEditor());

    // The templates pane: icon only, on and off, separate from the pack type.
    this.templatesButton = typeToggle.createEl("button", {
      cls: "nameforge-modal__toggle-button nameforge-modal__templates-button is-pill-bottom-right",
      attr: { type: "button", "aria-label": "Templates", "aria-pressed": "false" },
    });
    setIcon(this.templatesButton.createSpan({ cls: "nameforge-modal__toggle-button-icon" }), ICON_SAVE_PRESET);
    this.templatesButton.addEventListener("click", () => {
      this.templatesOpen = !this.templatesOpen;
      this.updateTypeButtons();
    });

    // Fixed-height stage: the plain textarea, the compound section, and the mix
    // section are all absolutely positioned to fill it and shown/hidden as
    // alternates, so none of them can ever affect the stage's own box size.
    const stage = contentEl.createDiv({ cls: "nameforge-editor-modal__stage" });
    this.stageEl = stage;

    // Each text tab has its own box, so words typed under one never carry into another.
    const placeholders: Record<TextPane, string> = {
      breakdownPack: NAME_TEXTAREA_PLACEHOLDER,
      listPack: NAME_TEXTAREA_PLACEHOLDER,
      placePack: PLACE_TEXTAREA_PLACEHOLDER,
    };
    for (const pane of Object.keys(placeholders) as TextPane[]) {
      this.textPanes[pane] = stage.createEl("textarea", {
        cls: "nameforge-modal__textarea nameforge-editor-modal__stage-pane",
        attr: { placeholder: placeholders[pane], rows: "12" },
      });
    }
    const initialPane = this.textPaneFor(this.parent.currentPackType);
    if (initialPane) this.textPanes[initialPane]!.value = this.initialText;

    this.buildCompoundSection(stage);
    this.buildPlaceSection(stage);
    this.buildMixSection(stage);
    this.templatesPaneEl = stage.createDiv({ cls: "nameforge-editor-modal__templates" });
    this.templatesPaneEl.hide();

    this.selectedPackType = this.parent.currentPackType;
    this.updateTypeButtons();
    void this.loadMixPackOptions();

    const controls = contentEl.createDiv({ cls: "nameforge-modal__controls" });
    const saveButton = controls.createEl("button", {
      cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
      attr: { type: "button", title: "Save names" },
    });
    setIcon(saveButton, ICON_SAVE);
    saveButton.addEventListener("click", () => {
      void this.saveNames();
    });

    const cancelButton = controls.createEl("button", {
      cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
      attr: { type: "button", title: "Cancel" },
    });
    setIcon(cancelButton, ICON_CANCEL);
    cancelButton.addEventListener("click", () => this.close());
  }

  private buildCompoundSection(container: HTMLElement) {
    this.compoundSectionEl = container.createDiv({
      cls: "nameforge-modal__compound-section nameforge-editor-modal__stage-pane",
    });

    this.peopleCompound = new CompoundPartsEditor(this.compoundSectionEl, COMPOUND_EXAMPLES, "Wulf\nBeorht\nEad");
  }

  /** Place generators brief §4.1: "Place pack will be a ‹breakdown› pack", then the text box or the parts. */
  private buildPlaceSection(container: HTMLElement) {
    const section = (this.placeSectionEl = container.createDiv({ cls: "nameforge-editor-modal__stage-pane nameforge-editor-modal__place-section" }));
    this.placeSentenceEl = section.createDiv({ cls: "nameforge-recipe-editor__sentence nameforge-modal__compound-sentence" });
    const box = this.textPanes.placePack;
    if (box) {
      box.removeClass("nameforge-editor-modal__stage-pane");
      box.addClass("nameforge-editor-modal__place-box");
      section.appendChild(box);
    }
    this.placeCompoundEl = section.createDiv({ cls: "nameforge-modal__compound-section nameforge-editor-modal__place-compound" });
    this.placeCompound = new CompoundPartsEditor(this.placeCompoundEl, PLACE_COMPOUND_EXAMPLES, "Ash\nThorn\nKings");
    this.renderPlaceSentence();
  }

  private renderPlaceSentence() {
    const el = this.placeSentenceEl;
    if (!el) return;
    el.empty();
    el.appendText("Place pack will be a ");
    menuLink(
      el,
      this.placeGenerator,
      "Breakdown makes new place names; list picks them as written; compound joins parts",
      (["breakdown", "list", "compound"] as const).map((v) => ({ id: v, label: v })),
      this.placeGenerator,
      (id) => this.setPlaceGenerator(id as PlaceGenerator),
    );
    el.appendText(" pack");
  }

  /** §4.4: breakdown and list share the text box; compound keeps its own parts while the modal is open. */
  private setPlaceGenerator(generator: PlaceGenerator) {
    this.placeGenerator = generator;
    this.renderPlaceSentence();
    this.updateTypeButtons();
  }

  private buildMixSection(container: HTMLElement) {
    this.mixSectionEl = container.createDiv({
      cls: "nameforge-modal__mix-section nameforge-editor-modal__stage-pane",
    });

    this.mixHintEl = this.mixSectionEl.createDiv({
      cls: "nameforge-modal__mix-hint",
      text: "Weights are relative. 10, 40, 50 is the same as 10%, 40%, 50%.",
    });

    this.mixSourcesEl = this.mixSectionEl.createDiv({ cls: "nameforge-modal__mix-sources" });

    const addButton = this.mixSectionEl.createEl("button", {
      cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg nameforge-modal__mix-add",
      attr: { type: "button", title: "Add source" },
    });
    setIcon(addButton, ICON_PLUS_SQUARE);
    addButton.addEventListener("click", () => {
      this.mixSources.push({ packName: "", weight: 50 });
      this.renderMixSourceRows();
    });

    this.renderMixSourceRows();
    this.mixSectionEl.hide();
  }

  private async loadMixPackOptions() {
    this.mixAvailablePacks = await this.parent.listFolderPacks();
    this.renderMixSourceRows();
    this.updateMixHint();
  }

  private updateMixHint() {
    if (!this.mixHintEl) return;
    if (this.mixAvailablePacks.length < 2) {
      this.mixHintEl.textContent = "Create at least two other packs first, then mix them here.";
      return;
    }
    this.mixHintEl.textContent = "Weights are relative. 10, 40, 50 is the same as 10%, 40%, 50%.";
  }

  private mixPercents(): number[] {
    const total = this.mixSources.reduce((sum, source) => sum + Math.max(0, source.weight), 0);
    if (total <= 0) return this.mixSources.map(() => 0);
    return this.mixSources.map((source) => Math.round((Math.max(0, source.weight) / total) * 100));
  }

  private renderMixSourceRows() {
    if (!this.mixSourcesEl) return;
    this.mixSourcesEl.empty();

    const percents = this.mixPercents();
    const selectedNames = this.mixSources.map((source) => source.packName).filter(Boolean);

    this.mixSources.forEach((source, index) => {
      const row = this.mixSourcesEl!.createDiv({ cls: "nameforge-modal__mix-source-row" });

      const select = row.createEl("select", { cls: "nameforge-modal__mix-source-select" });
      select.createEl("option", { text: "Select a pack…", attr: { value: "" } });
      for (const pack of this.mixAvailablePacks) {
        if (pack.packName !== source.packName && selectedNames.includes(pack.packName)) {
          continue;
        }
        const option = select.createEl("option", {
          text: pack.packName,
          attr: { value: pack.packName },
        });
        if (pack.packName === source.packName) {
          option.selected = true;
        }
      }
      select.addEventListener("change", () => {
        this.mixSources[index].packName = select.value;
        this.renderMixSourceRows();
      });

      const weightInput = row.createEl("input", {
        cls: "nameforge-modal__mix-weight",
        attr: {
          type: "number",
          min: "1",
          step: "1",
          title: "Relative weight",
        },
      });
      weightInput.value = String(source.weight > 0 ? source.weight : 1);
      weightInput.addEventListener("input", () => {
        const parsed = Number(weightInput.value);
        this.mixSources[index].weight = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
        this.updateMixPercentLabels();
      });

      row.createSpan({
        cls: "nameforge-modal__mix-percent",
        text: `${percents[index] ?? 0}%`,
      });

      const removeButton = row.createEl("button", {
        cls: "nameforge-modal__mix-remove",
        attr: { type: "button", title: "Remove source" },
      });
      setIcon(removeButton, ICON_CANCEL);
      removeButton.disabled = this.mixSources.length <= 2;
      removeButton.addEventListener("click", () => {
        if (this.mixSources.length <= 2) return;
        this.mixSources.splice(index, 1);
        this.renderMixSourceRows();
      });
    });
  }

  private updateMixPercentLabels() {
    if (!this.mixSourcesEl) return;
    const percents = this.mixPercents();
    const labels = this.mixSourcesEl.querySelectorAll(".nameforge-modal__mix-percent");
    labels.forEach((label, index) => {
      label.textContent = `${percents[index] ?? 0}%`;
    });
  }

  private setPackType(type: PickerType) {
    this.selectedPackType = type;
    this.updateTypeButtons();
  }

  private updateTypeButtons() {
    const isBreakdown = this.selectedPackType === "breakdownPack";
    const isList = this.selectedPackType === "listPack";
    const isCompound = this.selectedPackType === "compoundPack";
    const isPlace = this.selectedPackType === "placePack";
    const isMix = this.selectedPackType === "mixPack";
    // The templates pane: only for pack types that have templates (not Mix).
    const templateType = templateTypeFor(this.selectedPackType);
    // Pack types without templates keep the button, greyed out and unclickable.
    if (this.templatesButton) this.templatesButton.disabled = !templateType;
    const showTemplates = this.templatesOpen && !!templateType;
    this.templatesButton?.toggleClass("is-active", showTemplates);
    this.templatesButton?.setAttribute("aria-pressed", String(showTemplates));
    this.stageEl?.toggleClass("is-templates-open", showTemplates);
    this.templatesPaneEl?.toggle(showTemplates);
    if (showTemplates && templateType) void this.renderTemplatesPane(templateType);
    this.breakdownButton?.classList.toggle("is-active", isBreakdown);
    this.listButton?.classList.toggle("is-active", isList);
    this.compoundButton?.classList.toggle("is-active", isCompound);
    this.placeButton?.classList.toggle("is-active", isPlace);
    this.mixButton?.classList.toggle("is-active", isMix);
    this.breakdownButton?.setAttribute("aria-pressed", String(isBreakdown));
    this.listButton?.setAttribute("aria-pressed", String(isList));
    this.compoundButton?.setAttribute("aria-pressed", String(isCompound));
    this.placeButton?.setAttribute("aria-pressed", String(isPlace));
    this.mixButton?.setAttribute("aria-pressed", String(isMix));

    const placeCompound = isPlace && this.placeGenerator === "compound";
    const pane = placeCompound ? undefined : this.textPaneFor(this.selectedPackType);
    this.inputEl = pane ? this.textPanes[pane] ?? null : null;
    for (const el of Object.values(this.textPanes)) el.toggle(el === this.inputEl);
    this.compoundSectionEl?.toggle(isCompound);
    this.placeSectionEl?.toggle(isPlace);
    this.placeCompoundEl?.toggle(placeCompound);
    this.mixSectionEl?.toggle(isMix);
  }

  /** Lists the built-in templates, then the user's own, for the pack type's kind of template. */
  private async renderTemplatesPane(type: TemplateType) {
    const pane = this.templatesPaneEl;
    if (!pane) return;
    const kinds: PickerType[] = type === "people" ? ["breakdownPack", "listPack"] : type === "people-compound" ? ["compoundPack"] : ["placePack"];
    // Place generators brief §0.1: compound place packs take the user's compound place templates
    // only; breakdown and list take the built-in and the user's other place templates.
    const placeCompound = type === "place" && this.placeGenerator === "compound";
    const own = (await this.parent.listTemplates(kinds)).filter((t) => type !== "place" || !!t.parts === placeCompound);
    pane.empty();
    const entries: TemplateEntry[] = [
      ...(placeCompound ? [] : builtinTemplates(type)).map((t) => ({ name: t.name, parts: t.parts, partTexts: templatePartTexts(t), text: templateText(t), count: templateNameCount(t) })),
      ...own,
    ];
    if (entries.length === 0) pane.createDiv({ cls: "nameforge-editor-modal__templates-empty", text: "No templates of this type" });
    for (const entry of entries) {
      const row = pane.createEl("button", { cls: "nameforge-editor-modal__template-item", attr: { type: "button" } });
      row.createSpan({ cls: "nameforge-editor-modal__template-name", text: entry.name });
      const count = entry.parts ? `${entry.parts.length} parts` : `${entry.count ?? entry.names?.length ?? 0} names`;
      row.createSpan({ cls: "nameforge-editor-modal__template-count", text: count });
      row.addEventListener("click", () => void this.useTemplate(entry));
    }
  }

  /** Fills the box (or the compound parts) from a template, asking first if there is text to replace. */
  private async useTemplate(entry: TemplateEntry) {
    if (entry.parts) {
      const editor = this.selectedPackType === "placePack" ? this.placeCompound : this.peopleCompound;
      if (!editor) return;
      const parts = entry.parts.slice(0, 3);
      if (editor.hasText(parts.length) && !(await confirmReplace(this.app, "Replace what's in the parts?"))) return;
      // §5.3: a pack's titles come into the boxes with its names; part 1 opens with the `# Name` line.
      editor.fill(parts.map((part, i) => `${i === 0 ? `# ${entry.name}\n\n` : ""}${entry.partTexts?.[i] ?? part.join("\n")}`));
      return;
    }
    const box = this.inputEl;
    if (!box) return;
    if (box.value.trim() && !(await confirmReplace(this.app, "Replace what's in the box?"))) return;
    // The template's name comes in as the `# Name` line, so it names the pack when saved.
    box.value = `# ${entry.name}\n\n${entry.text ?? (entry.names ?? []).join("\n")}`;
    // Place generators brief §4.4: a place template sets the sentence from its generator.
    if (this.selectedPackType === "placePack" && entry.placeGenerator && entry.placeGenerator !== "compound") this.setPlaceGenerator(entry.placeGenerator);
  }

  /** The text box a pack type writes in; compound and mix have their own sections instead. */
  private textPaneFor(type: PickerType): TextPane | undefined {
    return type === "breakdownPack" || type === "listPack" || type === "placePack" ? type : undefined;
  }

  private async saveNames() {
    const boxName = this.packNameInput?.value?.trim();
    const templateOf = undefined;
    // Compound brief §5.3, Place generators brief §4.4: people compound packs and compound place packs.
    const placeCompound = this.selectedPackType === "placePack" && this.placeGenerator === "compound";
    const compoundEditor = placeCompound ? this.placeCompound : this.selectedPackType === "compoundPack" ? this.peopleCompound : null;
    // A `# Name` line in the pasted text names the pack and wins over the Pack Name box.
    const pastedName =
      this.selectedPackType === "mixPack" ? undefined : compoundEditor ? compoundEditor.packName() : packNameFromBody(this.inputEl?.value ?? "");
    // A pack always needs a real name: nothing stands in for an empty one, and "nameForge" is reserved.
    const packName = await this.parent.checkNewName(pastedName || boxName);
    if (!packName) return;
    if (compoundEditor) {
      const values = compoundEditor.values();
      const parts = values.parts;

      if (!templateOf && parts.some((part) => part.names.length === 0)) {
        this.parent.setStatus("No names to save. Enter at least one name for each part.");
        return;
      }

      this.parent.plugin.settings.packName = packName;
      this.parent.currentPackType = placeCompound ? "placePack" : "compoundPack";
      await this.parent.plugin.saveSettings();

      let folderPath = this.parent.getFolderPath();
      if (!folderPath) {
        const folder = await this.parent.promptForFolderSelection();
        if (!folder) {
          return;
        }
        folderPath = folder.path;
      }

      this.parent.plugin.settings.folderPath = folderPath;
      this.parent.plugin.settings.folderPath = folderPath;
      const fileName = sanitizePackNameForFilename(packName);
      this.parent.plugin.settings.namesFilePath = normalizePath(`${folderPath}/${fileName}.md`);
      await this.parent.plugin.saveSettings();

      await this.parent.saveCompoundToConfiguredFile(parts, values.generator, values.joining, templateOf, {
        partUse: values.partUse,
        partGenerators: values.partGenerators,
        place: placeCompound,
      });
      this.close();
      return;
    }

    if (this.selectedPackType === "mixPack") {
      const sources = this.mixSources
        .map((source) => ({
          packName: source.packName.trim(),
          weight: source.weight > 0 ? source.weight : 1,
        }))
        .filter((source) => source.packName.length > 0);
      const unique = new Set(sources.map((source) => source.packName));
      if (!templateOf && (sources.length < 2 || unique.size < 2)) {
        this.parent.setStatus("A mix pack needs at least two different source packs.");
        return;
      }

      this.parent.plugin.settings.packName = packName;
      this.parent.currentPackType = "mixPack";
      await this.parent.plugin.saveSettings();

      let folderPath = this.parent.getFolderPath();
      if (!folderPath) {
        const folder = await this.parent.promptForFolderSelection();
        if (!folder) {
          return;
        }
        folderPath = folder.path;
      }

      this.parent.plugin.settings.folderPath = folderPath;
      const fileName = sanitizePackNameForFilename(packName);
      this.parent.plugin.settings.namesFilePath = normalizePath(`${folderPath}/${fileName}.md`);
      await this.parent.plugin.saveSettings();

      await this.parent.saveMixToConfiguredFile(sources, templateOf);
      this.close();
      return;
    }

    const namesText = this.inputEl?.value || "";
    if (!namesText.trim() && !templateOf) {
      this.parent.setStatus("No names to save. Enter at least one name.");
      return;
    }

    this.parent.plugin.settings.packName = packName;
    this.parent.currentPackType = this.selectedPackType;
    await this.parent.plugin.saveSettings();

    let folderPath = this.parent.getFolderPath();
    if (!folderPath) {
      const folder = await this.parent.promptForFolderSelection();
      if (!folder) {
        return;
      }
      folderPath = folder.path;
    }

    this.parent.plugin.settings.folderPath = folderPath;
    this.parent.plugin.settings.folderPath = folderPath;
    const fileName = sanitizePackNameForFilename(packName);
    this.parent.plugin.settings.namesFilePath = normalizePath(`${folderPath}/${fileName}.md`);
    await this.parent.plugin.saveSettings();

    await this.parent.saveToConfiguredFile(namesText, templateOf, this.selectedPackType === "placePack" ? this.placeGenerator : undefined);
    this.close();
  }
}