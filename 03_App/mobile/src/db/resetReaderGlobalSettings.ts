import { eq } from "drizzle-orm";

import { DEFAULT_READER_FONT_FAMILY } from "@/services/reader/readerFontFamily";

import { db, getDb } from "./client";
import { READER_GLOBAL_SETTINGS_ID, readerGlobalSettings } from "./schema";

export const DEFAULT_READER_FONT_SIZE_TIER = "medium" as const;

type SettingsDb = Pick<typeof db, "insert">;

/** After a full UserData wipe; keeps the global row with app defaults. */
export async function resetReaderGlobalSettingsToDefaults(
  database: SettingsDb = getDb(),
): Promise<void> {
  const now = Date.now();

  await database
    .insert(readerGlobalSettings)
    .values({
      id: READER_GLOBAL_SETTINGS_ID,
      fontSizeTier: DEFAULT_READER_FONT_SIZE_TIER,
      fontFamily: DEFAULT_READER_FONT_FAMILY,
      lastOpenedBookId: null,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: readerGlobalSettings.id,
      set: {
        fontSizeTier: DEFAULT_READER_FONT_SIZE_TIER,
        fontFamily: DEFAULT_READER_FONT_FAMILY,
        lastOpenedBookId: null,
        updatedAt: now,
      },
    });
}