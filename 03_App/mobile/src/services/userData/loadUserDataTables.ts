import { getDb } from "@/db";
import { bookQuotes, books, readerGlobalSettings, readingProgress } from "@/db/schema";
import type {
  BookQuoteRow,
  BookRow,
  ReaderGlobalSettingsRow,
  ReadingProgressRow,
} from "@/db/schema";

export type UserDataTableRows = {
  books: BookRow[];
  readingProgress: ReadingProgressRow[];
  bookQuotes: BookQuoteRow[];
  readerGlobalSettings: ReaderGlobalSettingsRow[];
};

export async function loadUserDataTables(): Promise<UserDataTableRows> {
  const db = getDb();
  const [bookRows, progressRows, quoteRows, settingsRows] = await Promise.all([
    db.select().from(books),
    db.select().from(readingProgress),
    db.select().from(bookQuotes),
    db.select().from(readerGlobalSettings),
  ]);

  return {
    books: bookRows,
    readingProgress: progressRows,
    bookQuotes: quoteRows,
    readerGlobalSettings: settingsRows,
  };
}