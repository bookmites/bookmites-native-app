import { USER_DATA_FORMAT_VERSION, USER_DATA_TYPE } from "./constants";
import { getAppVersionForExport } from "./getAppVersionForExport";
import type { UserDataTableRows } from "./loadUserDataTables";
import {
  bookQuoteRowToExport,
  bookRowToExport,
  readerGlobalSettingsRowToExport,
  readingProgressRowToExport,
} from "./serializeUserDataRows";
import type { UserDataFile } from "./types";

export function buildUserDataExport(
  rows: UserDataTableRows,
  options: { exportedAt?: Date } = {},
): UserDataFile {
  const exportedAt = options.exportedAt ?? new Date();

  const books = rows.books
    .map(bookRowToExport)
    .filter((row): row is NonNullable<typeof row> => row !== null);

  const exportedBookIds = new Set(books.map((book) => book.book_id));

  const reading_progress = rows.readingProgress
    .filter((row) => exportedBookIds.has(row.bookId))
    .map(readingProgressRowToExport);

  const book_quotes = rows.bookQuotes
    .filter((row) => exportedBookIds.has(row.bookId))
    .map(bookQuoteRowToExport);

  const reader_global_settings = rows.readerGlobalSettings.map((row) =>
    readerGlobalSettingsRowToExport(row, exportedBookIds),
  );

  return {
    type: USER_DATA_TYPE,
    format_version: USER_DATA_FORMAT_VERSION,
    exported_at: exportedAt.toISOString(),
    app_version: getAppVersionForExport(),
    books,
    reading_progress,
    book_quotes,
    reader_global_settings,
  };
}