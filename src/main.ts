import { normalizePath, Notice, Plugin, TFile } from "obsidian";
import { BiomeEditorModal } from "./biomeEditor";
import { NameForgeSettingTab } from "./settings";
import { NameForgeModal, NameForgeSettings } from "./modal";
import { DEFAULT_GENERATION_SETTINGS, parseConfiguration, writeConfiguration } from "nameforge-core/internal/registry/config";
import { ICON_MEEPLE, registerNameForgeIcons } from "./icons";
import { folderSettingsData, legacySettingsFileCandidates, mergeFolderSettings, normalizeSettingsFolder } from "./migration";
import { DEFAULT_NAMES_FOLDER, ensureVaultFolder, resolveNamesFolderPath } from "./paths";
import { softConnectWithRetry } from "./hostConnectRetry";
import { getStoryForgeHostApi } from "./storyforgeBridge";
import { promptInstallStarterTemplates } from "./starterInstall";
import { SAFEGUARD_TEMPLATE } from "nameforge-core/internal/tribes/safeguardPacks";
import { BYNAME_SAFEGUARD_TEMPLATE } from "nameforge-core/internal/bynames/safeguardPacks";
import { VESSEL_SAFEGUARD_TEMPLATE } from "nameforge-core/internal/vessels/safeguardPacks";
import { REALM_SAFEGUARD_TEMPLATE } from "nameforge-core/internal/realms/safeguardPacks";
import { GROUP_SAFEGUARD_TEMPLATE } from "nameforge-core/internal/groups/safeguardPacks";
import { nameTakenIn } from "./folderNames";
import { createVocabularyPack, VOCABULARY_PACK_FILE } from "nameforge-core/internal/settlement/vocabPacks";
import { SETTLEMENT_SAFEGUARD_TEMPLATE } from "nameforge-core/internal/settlement/safeguardPacks";
import { parseKitNote } from "nameforge-core/internal/settlement/kitFormat";

const DEFAULT_SETTINGS: NameForgeSettings = {
  namesFilePath: "",
  packName: "",
  folderPath: DEFAULT_NAMES_FOLDER,
  ...DEFAULT_GENERATION_SETTINGS,
};

/** The names folder a configuration note names. */
const configuredFolder = (settings: NameForgeSettings): string => resolveNamesFolderPath(settings.folderPath, settings.namesFilePath) || DEFAULT_NAMES_FOLDER;

function getSettingsFilePath(settings: NameForgeSettings): string {
  const folderPath = resolveNamesFolderPath(settings.folderPath, settings.namesFilePath);
  return folderPath ? normalizePath(`${folderPath}/nameForgeConfiguration.md`) : "";
}

export default class NameForgePlugin extends Plugin {
  settings: NameForgeSettings = {};
  private unregisterCompanionPanel: (() => void) | null = null;
  /** Identity of the storyForge `api` object we last registered with (detects host hot-reload). */
  private storyForgeApiRef: object | null = null;

  async onload() {
    registerNameForgeIcons();
    this.addRibbonIcon(ICON_MEEPLE, "nameForge", () => {
      this.openNameGenerator();
    });

    this.addCommand({
      id: "open-name-generator",
      name: "Open name generator",
      callback: () => {
        this.openNameGenerator();
      },
    });

    // Land brief §10: a tribal safeguard list to edit, never written over an existing one.
    this.addCommand({
      id: "create-tribal-safeguard-list",
      name: "Create tribal safeguard list",
      callback: async () => {
        const folder = resolveNamesFolderPath(this.settings.folderPath, this.settings.namesFilePath) || DEFAULT_NAMES_FOLDER;
        await ensureVaultFolder(this.app, folder);
        const path = normalizePath(`${folder}/Tribal safeguards.md`);
        if (await nameTakenIn(this.app, folder, "Tribal safeguards")) {
          new Notice("nameForge: “Tribal safeguards” already exists.");
          return;
        }
        await this.app.vault.create(path, SAFEGUARD_TEMPLATE);
        new Notice("nameForge: “Tribal safeguards” created.");
      },
    });

    // Group brief §12.6: a group safeguard list to edit, never written over an existing one.
    this.addCommand({
      id: "create-group-safeguard-list",
      name: "Create group safeguard list",
      callback: async () => {
        const folder = resolveNamesFolderPath(this.settings.folderPath, this.settings.namesFilePath) || DEFAULT_NAMES_FOLDER;
        await ensureVaultFolder(this.app, folder);
        const path = normalizePath(`${folder}/Group safeguards.md`);
        if (await nameTakenIn(this.app, folder, "Group safeguards")) {
          new Notice("nameForge: “Group safeguards” already exists.");
          return;
        }
        await this.app.vault.create(path, GROUP_SAFEGUARD_TEMPLATE);
        new Notice("nameForge: “Group safeguards” created.");
      },
    });

    // Bynames brief §11.7: a byname safeguard list to edit, never written over an existing one.
    this.addCommand({
      id: "create-byname-safeguard-list",
      name: "Create byname safeguard list",
      callback: async () => {
        const folder = resolveNamesFolderPath(this.settings.folderPath, this.settings.namesFilePath) || DEFAULT_NAMES_FOLDER;
        await ensureVaultFolder(this.app, folder);
        const path = normalizePath(`${folder}/Byname safeguards.md`);
        if (await nameTakenIn(this.app, folder, "Byname safeguards")) {
          new Notice("nameForge: “Byname safeguards” already exists.");
          return;
        }
        await this.app.vault.create(path, BYNAME_SAFEGUARD_TEMPLATE);
        new Notice("nameForge: “Byname safeguards” created.");
      },
    });

    // Realms brief §12.4: a realm safeguard list to edit, never written over an existing one.
    this.addCommand({
      id: "create-realm-safeguard-list",
      name: "Create realm safeguard list",
      callback: async () => {
        const folder = resolveNamesFolderPath(this.settings.folderPath, this.settings.namesFilePath) || DEFAULT_NAMES_FOLDER;
        await ensureVaultFolder(this.app, folder);
        const path = normalizePath(`${folder}/Realm safeguards.md`);
        if (await nameTakenIn(this.app, folder, "Realm safeguards")) {
          new Notice("nameForge: “Realm safeguards” already exists.");
          return;
        }
        await this.app.vault.create(path, REALM_SAFEGUARD_TEMPLATE);
        new Notice("nameForge: “Realm safeguards” created.");
      },
    });

    // Ships brief §14.5: a vessel safeguard list to edit, never written over an existing one.
    this.addCommand({
      id: "create-vessel-safeguard-list",
      name: "Create vessel safeguard list",
      callback: async () => {
        const folder = resolveNamesFolderPath(this.settings.folderPath, this.settings.namesFilePath) || DEFAULT_NAMES_FOLDER;
        await ensureVaultFolder(this.app, folder);
        const path = normalizePath(`${folder}/Vessel safeguards.md`);
        if (await nameTakenIn(this.app, folder, "Vessel safeguards")) {
          new Notice("nameForge: “Vessel safeguards” already exists.");
          return;
        }
        await this.app.vault.create(path, VESSEL_SAFEGUARD_TEMPLATE);
        new Notice("nameForge: “Vessel safeguards” created.");
      },
    });

    // Route names brief §12.6: a settlement safeguard list to edit, never written over an existing one.
    this.addCommand({
      id: "create-settlement-safeguard-list",
      name: "Create settlement safeguard list",
      callback: async () => {
        const folder = resolveNamesFolderPath(this.settings.folderPath, this.settings.namesFilePath) || DEFAULT_NAMES_FOLDER;
        await ensureVaultFolder(this.app, folder);
        const path = normalizePath(`${folder}/Settlement safeguards.md`);
        if (await nameTakenIn(this.app, folder, "Settlement safeguards")) {
          new Notice("nameForge: “Settlement safeguards” already exists.");
          return;
        }
        await this.app.vault.create(path, SETTLEMENT_SAFEGUARD_TEMPLATE);
        new Notice("nameForge: “Settlement safeguards” created.");
      },
    });

    // Route names brief §3.3: a vocabulary pack listing every shared pool, never written over an existing one.
    this.addCommand({
      id: "create-vocabulary-pack",
      name: "Create vocabulary pack",
      callback: async () => {
        const folder = resolveNamesFolderPath(this.settings.folderPath, this.settings.namesFilePath) || DEFAULT_NAMES_FOLDER;
        await ensureVaultFolder(this.app, folder);
        const taken = await nameTakenIn(this.app, folder, VOCABULARY_PACK_FILE.replace(/\.md$/, ""));
        const vault = { exists: (path: string) => !!taken || !!this.app.vault.getFileByPath(normalizePath(path)), create: (path: string, content: string) => this.app.vault.create(normalizePath(path), content) };
        const result = await createVocabularyPack(vault, folder);
        new Notice(result === "exists" ? "nameForge: “Vocabulary” already exists." : "nameForge: “Vocabulary” created.");
      },
    });

    // Settlement kit §9.3: the same kit again, from a settlement note's frontmatter.
    this.addCommand({
      id: "regenerate-settlement-from-note",
      name: "Regenerate settlement from note",
      callback: async () => {
        const file = this.app.workspace.getActiveFile();
        if (!(file instanceof TFile)) {
          new Notice("nameForge: open a settlement note first.");
          return;
        }
        const { settings, problems } = parseKitNote(await this.app.vault.cachedRead(file));
        if (!settings) {
          new Notice(`nameForge: ${problems.join(" ")}`);
          return;
        }
        const modal = new NameForgeModal(this.app, this, this.settings);
        modal.open();
        await modal.showSettlementFromNote(settings, problems);
      },
    });

    this.addCommand({
      id: "edit-biomes",
      name: "Edit biomes",
      callback: () => {
        new BiomeEditorModal(this.app, { folder: () => resolveNamesFolderPath(this.settings.folderPath, this.settings.namesFilePath) || DEFAULT_NAMES_FOLDER }).open();
      },
    });

    this.addCommand({
      id: "install-starter-templates",
      name: "Install starter templates",
      callback: () => {
        promptInstallStarterTemplates(
          this.app,
          resolveNamesFolderPath(this.settings.folderPath, this.settings.namesFilePath) || DEFAULT_NAMES_FOLDER,
        );
      },
    });

    try {
      await this.loadSettings();
    } catch (error) {
      console.error("nameForge: failed to load settings", error);
    }

    this.addSettingTab(new NameForgeSettingTab(this.app, this));
    this.connectToStoryForge();
  }

  onunload() {
    try {
      this.unregisterCompanionPanel?.();
    } catch {
      /* host may already be gone */
    }
    this.unregisterCompanionPanel = null;
    this.storyForgeApiRef = null;
  }

  openNameGenerator(): void {
    new NameForgeModal(this.app, this, this.settings).open();
  }

  /**
   * Soft-connect: register the nameForge companion panel on storyForge Forge
   * when host API version >= 3 is available. Rebinds when the host hot-reloads
   * (new `api` object identity).
   */
  private connectToStoryForge(): void {
    const tryConnect = (): boolean => {
      const api = getStoryForgeHostApi(this.app);
      if (!api?.registerCompanionPanel) {
        this.unregisterCompanionPanel = null;
        this.storyForgeApiRef = null;
        return false;
      }

      if (this.unregisterCompanionPanel && this.storyForgeApiRef === api) {
        return true;
      }

      try {
        this.unregisterCompanionPanel?.();
      } catch {
        /* old host may already be dead */
      }

      registerNameForgeIcons();
      this.unregisterCompanionPanel = api.registerCompanionPanel({
        id: "nameforge",
        orderHint: 100,
        icon: ICON_MEEPLE,
        label: "nameForge",
        renderPanel: (containerEl) => NameForgeModal.mountPanel(containerEl, this.app, this),
      });
      this.storyForgeApiRef = api;
      return true;
    };

    softConnectWithRetry(tryConnect, {
      registerInterval: (id) => this.registerInterval(id),
      onLayoutChange: (cb) => {
        this.registerEvent(this.app.workspace.on("layout-change", cb));
      },
    });
  }

  async loadSettings() {
    const legacySettings = (await this.loadData()) as Partial<NameForgeSettings> | null;
    this.settings = { ...DEFAULT_SETTINGS, ...legacySettings };
    this.settings = normalizeSettingsFolder(this.settings);

    const candidates = legacySettingsFileCandidates(this.settings);
    const seen = new Set<string>();
    for (const settingsFilePath of candidates) {
      if (seen.has(settingsFilePath)) {
        continue;
      }
      seen.add(settingsFilePath);

      const settingsFile = this.app.vault.getFileByPath(normalizePath(settingsFilePath));
      if (!(settingsFile instanceof TFile)) {
        continue;
      }

      let content: string;
      try {
        content = await this.app.vault.cachedRead(settingsFile);
      } catch {
        continue;
      }

      const parsed = parseConfiguration(content);
      this.settings = mergeFolderSettings(legacySettings, parsed, this.settings);
      break;
    }
  }

  async saveSettings() {
    this.settings = normalizeSettingsFolder(this.settings);
    // data.json says where the folders are; the note inside holds the rest.
    await this.saveData(folderSettingsData(this.settings));
    const settingsFilePath = getSettingsFilePath(this.settings);
    if (!settingsFilePath) {
      return;
    }

    const normalizedPath = normalizePath(settingsFilePath);
    const content = writeConfiguration(this.settings, configuredFolder(this.settings));
    const existingFile = this.app.vault.getFileByPath(normalizedPath);
    if (existingFile instanceof TFile) {
      await this.app.vault.modify(existingFile, content);
    } else {
      const folderPath = resolveNamesFolderPath(this.settings.folderPath, this.settings.namesFilePath);
      if (folderPath) {
        await ensureVaultFolder(this.app, folderPath);
      }
      await this.app.vault.create(normalizedPath, content);
    }
  }
}
