// The names folder's notes by name, for the checks that keep every note's name its own (pack names
// and biome marks brief §2). The Obsidian side: it lists and reads; the rules are in noteNames.ts.

import { App, normalizePath, TFile } from "obsidian";
import { type BiomePackSource, isBiomePackContent, resolveBiomePacks } from "nameforge-core/internal/biomePacks";
import type { Biome } from "nameforge-core/internal/biomes";
import { type NoteName, nameClash, packNameOfNote } from "nameforge-core/internal/noteNames";

/** Every markdown note directly in the folder, by file name and `packName`. */
export async function folderNoteNames(app: App, folder: string): Promise<NoteName[]> {
  const dir = app.vault.getFolderByPath(normalizePath(folder || "/"));
  const out: NoteName[] = [];
  for (const file of (dir?.children ?? []).filter((c): c is TFile => c instanceof TFile && c.extension === "md")) {
    let packName: string | undefined;
    try {
      packName = packNameOfNote(await app.vault.cachedRead(file));
    } catch {
      packName = undefined;
    }
    out.push({ path: file.path, basename: file.basename, packName });
  }
  return out;
}

/** The note in the folder that already has this name (its file name or `packName`), if any. */
export async function nameTakenIn(app: App, folder: string, name: string): Promise<NoteName | undefined> {
  return nameClash(name, await folderNoteNames(app, folder));
}

/** The markdown notes directly in the names folder. */
export function folderNotes(app: App, folder: string): TFile[] {
  return (app.vault.getFolderByPath(normalizePath(folder || "/"))?.children ?? []).filter((c): c is TFile => c instanceof TFile && c.extension === "md");
}

/** The user's biomes in the names folder, resolved (Land brief §9.5), with what each is based on and every note's name. */
export async function readBiomeFolder(app: App, files: readonly TFile[]): Promise<{ biomes: Biome[]; bases: Map<string, Biome>; problems: string[]; notes: NoteName[] }> {
  const sources: BiomePackSource[] = [];
  const notes: NoteName[] = [];
  for (const file of files) {
    try {
      const content = await app.vault.cachedRead(file);
      notes.push({ path: file.path, basename: file.basename, packName: packNameOfNote(content) });
      if (isBiomePackContent(content)) sources.push({ path: file.path, content });
    } catch {
      continue;
    }
  }
  return { ...resolveBiomePacks(sources), notes };
}
