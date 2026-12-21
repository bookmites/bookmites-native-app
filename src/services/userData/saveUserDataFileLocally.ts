import { Directory } from "expo-file-system";

import { UserDataExportCanceledError } from "./userDataExportErrors";
import { prepareUserDataExportContent } from "./prepareUserDataExportContent";

function exportFileBaseName(filename: string): string {
  const dot = filename.lastIndexOf(".");
  return dot > 0 ? filename.slice(0, dot) : filename;
}

export async function saveUserDataFileLocally(): Promise<void> {
  const { json, filename } = await prepareUserDataExportContent();

  let directory: Directory;
  try {
    directory = await Directory.pickDirectoryAsync();
  } catch (error) {
    if (isDirectoryPickCanceled(error)) {
      throw new UserDataExportCanceledError();
    }
    throw error;
  }

  const baseName = exportFileBaseName(filename);
  const file = directory.createFile(baseName, "application/json");
  try {
    file.write(json);
  } catch (error) {
    if (file.exists) {
      file.delete();
    }
    throw error;
  }
}

function isDirectoryPickCanceled(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  const message = error.message.toLowerCase();
  return (
    message.includes("cancel") ||
    message.includes("canceled") ||
    message.includes("cancelled") ||
    message.includes("dismiss")
  );
}