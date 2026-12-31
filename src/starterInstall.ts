// Installs the starter templates (names-reference §12) — only when the user runs the command, and
// never over an existing file.

import { App, normalizePath, Notice, TFolder } from "obsidian";
import { EnterFolderPathModal } from "./folderModal";
import { folderNoteNames } from "./folderNames";
import { nameClash } from "nameforge-core/internal/noteNames";
import { createWordListFileContent, sanitizePackNameForFilename } from "nameforge-core/internal/nameParser";
import { STARTER_WORD_LISTS, starterWordListBody } from "nameforge-core/internal/names/starterTemplates";

export function promptInstallStarterTemplates(app: App, defaultFolder: string): void {
  new EnterFolderPathModal(
    app,
    defaultFolder,
    (folder) => void installStarterTemplates(app, folder),
    "Choose a folder for the starter templates. Templates in your names folder are offered when creating packs; existing files are never replaced.",
  ).open();
}

export async function installStarterTemplates(app: App, folder: TFolder): Promise<void> {
  const files: { name: string; content: string }[] = [
    ...STARTER_WORD_LISTS.map((t) => ({
      name: t.name,
      content: createWordListFileContent(t.name, starterWordListBody(t), undefined, true),
    })),
  ];
  let installed = 0;
  const skipped: string[] = [];
  // A starter whose name is taken (by a note's file name or `packName`) is skipped, and named.
  const taken = await folderNoteNames(app, folder.path);
  for (const file of files) {
    const path = normalizePath(`${folder.path}/${sanitizePackNameForFilename(file.name)}.md`);
    if (app.vault.getAbstractFileByPath(path) || nameClash(file.name, taken)) {
      skipped.push(file.name);
      continue;
    }
    try {
      await app.vault.create(path, file.content);
      installed++;
    } catch {
      skipped.push(file.name);
    }
  }
  const note = skipped.length > 0 ? ` Skipped ${skipped.length} that already exist: ${skipped.join(", ")}.` : "";
  new Notice(`nameForge: installed ${installed} starter templates in ${folder.path || "the vault root"}.${note}`);
}
