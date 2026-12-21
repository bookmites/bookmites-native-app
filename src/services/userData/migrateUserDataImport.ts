import type { UserDataFile } from "./types";

/** Normalize older export versions to the current layout (v1 only for now). */
export function migrateUserDataImport(file: UserDataFile): UserDataFile {
  return file;
}