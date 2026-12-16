import { BOOK_KINDS } from "@/db/schema";

import { loadUserDataTables } from "./loadUserDataTables";

/** True when the user has imported books, reading progress, or highlights. */
export async function hasUserLibraryData(): Promise<boolean> {
  const tables = await loadUserDataTables();

  if (tables.readingProgress.length > 0) {
    return true;
  }
  if (tables.bookQuotes.length > 0) {
    return true;
  }
  return tables.books.some((book) => book.kind === BOOK_KINDS.imported);
}