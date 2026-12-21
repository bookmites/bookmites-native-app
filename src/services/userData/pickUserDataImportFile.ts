import * as DocumentPicker from "expo-document-picker";
import { File } from "expo-file-system";

import { UserDataImportCanceledError, UserDataImportError } from "./userDataImportErrors";

export const MAX_USER_DATA_IMPORT_BYTES = 8 * 1024 * 1024;

const PICK_TYPES = [
  "application/json",
  "text/json",
  "text/plain",
  "application/octet-stream",
  "*/*",
] as const;

export async function pickAndReadUserDataImportFile(): Promise<string> {
  const pick = await DocumentPicker.getDocumentAsync({
    type: [...PICK_TYPES],
    copyToCacheDirectory: true,
    multiple: false,
  });

  if (pick.canceled || pick.assets.length === 0) {
    throw new UserDataImportCanceledError();
  }

  const asset = pick.assets[0];
  const file = new File(asset.uri);
  if (!file.exists) {
    throw new UserDataImportError("Could not read that file.");
  }

  if (file.size > MAX_USER_DATA_IMPORT_BYTES) {
    throw new UserDataImportError("This file is too large to import.");
  }

  try {
    return await file.text();
  } catch {
    throw new UserDataImportError("Could not read that file.");
  }
}