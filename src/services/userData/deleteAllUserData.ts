import { eq } from "drizzle-orm";

import { listBooks } from "@/db/books";
import { getDb } from "@/db/client";
import { resetReaderGlobalSettingsToDefaults } from "@/db/resetReaderGlobalSettings";
import { BOOK_KINDS, bookQuotes, books, readingProgress } from "@/db/schema";

import { deleteImportedBookFiles } from "./deleteImportedBookFiles";

export async function deleteAllUserData(): Promise<void> {
  const allBooks = await listBooks();
  await deleteImportedBookFiles(allBooks);

  const db = getDb();
  await db.transaction(async (tx) => {
    await tx.delete(bookQuotes);
    await tx.delete(readingProgress);
    await resetReaderGlobalSettingsToDefaults(tx);
    await tx.delete(books).where(eq(books.kind, BOOK_KINDS.imported));
  });
}