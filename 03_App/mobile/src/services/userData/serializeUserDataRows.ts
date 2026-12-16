import type {
  BookQuoteRow,
  BookRow,
  ReaderGlobalSettingsRow,
  ReadingProgressRow,
} from "@/db/schema";
import { BOOK_KINDS } from "@/db/schema";

import type {
  ExportBookQuoteRow,
  ExportBookRow,
  ExportReaderGlobalSettingsRow,
  ExportReadingProgressRow,
} from "./types";

export function bookRowToExport(row: BookRow): ExportBookRow | null {
  if (row.kind !== BOOK_KINDS.imported) {
    return null;
  }

  return {
    book_id: row.bookId,
    title: row.title,
    author: row.author,
    kind: "imported",
    fixture_key: null,
    library_relative_path: row.libraryRelativePath,
    content_hash: row.contentHash,
    file_on_device: row.fileOnDevice === 1 ? 1 : 0,
    added_at: row.addedAt,
    updated_at: row.updatedAt,
  };
}

export function readingProgressRowToExport(row: ReadingProgressRow): ExportReadingProgressRow {
  return {
    book_id: row.bookId,
    cfi: row.cfi,
    updated_at: row.updatedAt,
  };
}

export function bookQuoteRowToExport(row: BookQuoteRow): ExportBookQuoteRow {
  return {
    quote_id: row.quoteId,
    book_id: row.bookId,
    cfi: row.cfi,
    refcode: row.refcode,
    snippet: row.snippet,
    created_at: row.createdAt,
    updated_at: row.updatedAt,
  };
}

export function readerGlobalSettingsRowToExport(
  row: ReaderGlobalSettingsRow,
  exportedBookIds: ReadonlySet<string>,
): ExportReaderGlobalSettingsRow {
  const lastOpened =
    row.lastOpenedBookId && exportedBookIds.has(row.lastOpenedBookId)
      ? row.lastOpenedBookId
      : null;

  return {
    id: row.id,
    font_size_tier: row.fontSizeTier,
    font_family: row.fontFamily,
    last_opened_book_id: lastOpened,
    updated_at: row.updatedAt,
  };
}