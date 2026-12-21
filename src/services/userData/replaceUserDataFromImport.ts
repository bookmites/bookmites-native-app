import { getDb } from "@/db/client";
import { bookQuotes, books, readerGlobalSettings, readingProgress } from "@/db/schema";

import { deleteAllUserData } from "./deleteAllUserData";
import { deserializeUserDataForDb } from "./deserializeUserDataRows";
import { pickAndReadUserDataImportFile } from "./pickUserDataImportFile";
import type { UserDataFile } from "./types";
import { parseUserDataJsonText, validateUserDataImport } from "./validateUserDataImport";

export async function importUserDataFromFile(): Promise<void> {
  const text = await pickAndReadUserDataImportFile();
  const parsed = parseUserDataJsonText(text);
  const file = validateUserDataImport(parsed);
  await applyValidatedUserDataImport(file);
}

export async function applyValidatedUserDataImport(file: UserDataFile): Promise<void> {
  const rows = deserializeUserDataForDb(file);

  await deleteAllUserData();

  const db = getDb();
  try {
    await db.transaction(async (tx) => {
      if (rows.books.length > 0) {
        await tx.insert(books).values(rows.books);
      }
      if (rows.readingProgress.length > 0) {
        await tx.insert(readingProgress).values(rows.readingProgress);
      }
      if (rows.bookQuotes.length > 0) {
        await tx.insert(bookQuotes).values(rows.bookQuotes);
      }
      await tx
        .insert(readerGlobalSettings)
        .values(rows.readerGlobalSettings)
        .onConflictDoUpdate({
          target: readerGlobalSettings.id,
          set: {
            fontSizeTier: rows.readerGlobalSettings.fontSizeTier,
            lastOpenedBookId: rows.readerGlobalSettings.lastOpenedBookId,
            updatedAt: rows.readerGlobalSettings.updatedAt,
          },
        });
    });
  } catch (error) {
    console.error("UserData import failed while writing to the database", error);
    throw error;
  }
}