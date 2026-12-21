import { BOOK_KINDS, READER_GLOBAL_SETTINGS_ID } from "@/db/schema";
import {
  DEFAULT_READER_FONT_FAMILY,
  isReaderFontFamily,
} from "@/services/reader/readerFontFamily";

const DEFAULT_FONT_SIZE_TIER = "medium";

import type { UserDataFile } from "./types";

export type UserDataDbInsert = {
  books: {
    bookId: string;
    title: string;
    author: string | null;
    kind: typeof BOOK_KINDS.imported;
    fixtureKey: null;
    libraryRelativePath: string | null;
    contentHash: string | null;
    fileOnDevice: 0;
    addedAt: number;
    updatedAt: number;
  }[];
  readingProgress: {
    bookId: string;
    cfi: string;
    updatedAt: number;
  }[];
  bookQuotes: {
    quoteId: string;
    bookId: string;
    cfi: string;
    refcode: number | null;
    snippet: string;
    createdAt: number;
    updatedAt: number;
  }[];
  readerGlobalSettings: {
    id: string;
    fontSizeTier: string;
    fontFamily: string;
    lastOpenedBookId: string | null;
    updatedAt: number;
  };
};

export function deserializeUserDataForDb(file: UserDataFile): UserDataDbInsert {
  const bookIds = new Set(file.books.map((book) => book.book_id));

  const books = file.books.map((book) => ({
    bookId: book.book_id,
    title: book.title,
    author: book.author,
    kind: BOOK_KINDS.imported,
    fixtureKey: null,
    libraryRelativePath: book.library_relative_path,
    contentHash: book.content_hash,
    fileOnDevice: 0 as const,
    addedAt: book.added_at,
    updatedAt: book.updated_at,
  }));

  const readingProgress = file.reading_progress.map((row) => ({
    bookId: row.book_id,
    cfi: row.cfi,
    updatedAt: row.updated_at,
  }));

  const bookQuotes = file.book_quotes.map((row) => ({
    quoteId: row.quote_id,
    bookId: row.book_id,
    cfi: row.cfi,
    refcode: row.refcode,
    snippet: row.snippet,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));

  const globalFromFile = file.reader_global_settings.find((row) => row.id === READER_GLOBAL_SETTINGS_ID);
  const lastOpened =
    globalFromFile?.last_opened_book_id && bookIds.has(globalFromFile.last_opened_book_id)
      ? globalFromFile.last_opened_book_id
      : null;

  const fontFamilyFromFile = globalFromFile?.font_family;
  const fontFamily =
    fontFamilyFromFile && isReaderFontFamily(fontFamilyFromFile)
      ? fontFamilyFromFile
      : DEFAULT_READER_FONT_FAMILY;

  const readerGlobalSettings = {
    id: READER_GLOBAL_SETTINGS_ID,
    fontSizeTier: globalFromFile?.font_size_tier ?? DEFAULT_FONT_SIZE_TIER,
    fontFamily,
    lastOpenedBookId: lastOpened,
    updatedAt: globalFromFile?.updated_at ?? Date.now(),
  };

  return {
    books,
    readingProgress,
    bookQuotes,
    readerGlobalSettings,
  };
}