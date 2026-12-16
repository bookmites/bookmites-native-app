import {
  DEFAULT_READER_FONT_FAMILY,
  READER_FONT_FAMILIES,
  type ReaderFontFamily,
} from "@/services/reader/readerFontFamily";
import { READER_FONT_SIZE_TIERS } from "@/services/reader/readerFontSizeTier";

import { USER_DATA_FORMAT_VERSION, USER_DATA_TYPE } from "./constants";
import { migrateUserDataImport } from "./migrateUserDataImport";
import { UserDataImportError } from "./userDataImportErrors";
import type {
  ExportBookQuoteRow,
  ExportBookRow,
  ExportReaderGlobalSettingsRow,
  ExportReadingProgressRow,
  UserDataFile,
} from "./types";

const MAX_TABLE_ROWS = 10_000;
const CONTENT_HASH_RE = /^[0-9a-f]{64}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value);
}

function isFileOnDevice(value: unknown): value is 0 | 1 {
  return value === 0 || value === 1;
}

function assertSafeRelativePath(path: string | null): void {
  if (path === null) {
    return;
  }
  if (path.includes("..") || path.startsWith("/") || path.includes("://")) {
    throw new UserDataImportError("This file contains invalid book paths.");
  }
}

function parseBookRow(value: unknown): ExportBookRow {
  if (!isRecord(value)) {
    throw new UserDataImportError("This file is missing valid book data.");
  }
  if (!isString(value.book_id) || value.kind !== "imported") {
    throw new UserDataImportError("This file is missing valid book data.");
  }
  if (!isString(value.title)) {
    throw new UserDataImportError("This file is missing valid book data.");
  }
  if (value.author !== null && !isString(value.author)) {
    throw new UserDataImportError("This file is missing valid book data.");
  }
  if (value.fixture_key !== null) {
    throw new UserDataImportError("This file is missing valid book data.");
  }
  if (value.library_relative_path !== null && !isString(value.library_relative_path)) {
    throw new UserDataImportError("This file is missing valid book data.");
  }
  assertSafeRelativePath(
    value.library_relative_path === null ? null : value.library_relative_path,
  );
  if (value.content_hash !== null) {
    if (!isString(value.content_hash) || !CONTENT_HASH_RE.test(value.content_hash)) {
      throw new UserDataImportError("This file contains invalid book hashes.");
    }
  }
  if (!isFileOnDevice(value.file_on_device)) {
    throw new UserDataImportError("This file is missing valid book data.");
  }
  if (!isInteger(value.added_at) || !isInteger(value.updated_at)) {
    throw new UserDataImportError("This file is missing valid book data.");
  }

  return {
    book_id: value.book_id,
    title: value.title,
    author: value.author ?? null,
    kind: "imported",
    fixture_key: null,
    library_relative_path: value.library_relative_path ?? null,
    content_hash: value.content_hash ?? null,
    file_on_device: value.file_on_device,
    added_at: value.added_at,
    updated_at: value.updated_at,
  };
}

function parseProgressRow(value: unknown): ExportReadingProgressRow {
  if (!isRecord(value)) {
    throw new UserDataImportError("This file is missing valid reading progress.");
  }
  if (!isString(value.book_id) || !isString(value.cfi) || !isInteger(value.updated_at)) {
    throw new UserDataImportError("This file is missing valid reading progress.");
  }
  return {
    book_id: value.book_id,
    cfi: value.cfi,
    updated_at: value.updated_at,
  };
}

function parseQuoteRow(value: unknown): ExportBookQuoteRow {
  if (!isRecord(value)) {
    throw new UserDataImportError("This file is missing valid highlights.");
  }
  if (
    !isString(value.quote_id) ||
    !isString(value.book_id) ||
    !isString(value.cfi) ||
    !isString(value.snippet) ||
    !isInteger(value.created_at) ||
    !isInteger(value.updated_at)
  ) {
    throw new UserDataImportError("This file is missing valid highlights.");
  }
  if (value.refcode !== null && !isInteger(value.refcode)) {
    throw new UserDataImportError("This file is missing valid highlights.");
  }
  return {
    quote_id: value.quote_id,
    book_id: value.book_id,
    cfi: value.cfi,
    refcode: value.refcode ?? null,
    snippet: value.snippet,
    created_at: value.created_at,
    updated_at: value.updated_at,
  };
}

function parseSettingsRow(value: unknown): ExportReaderGlobalSettingsRow {
  if (!isRecord(value)) {
    throw new UserDataImportError("This file is missing valid reader settings.");
  }
  if (!isString(value.id) || !isString(value.font_size_tier) || !isInteger(value.updated_at)) {
    throw new UserDataImportError("This file is missing valid reader settings.");
  }
  if (!(READER_FONT_SIZE_TIERS as readonly string[]).includes(value.font_size_tier)) {
    throw new UserDataImportError("This file is missing valid reader settings.");
  }
  if (value.last_opened_book_id !== null && !isString(value.last_opened_book_id)) {
    throw new UserDataImportError("This file is missing valid reader settings.");
  }
  const fontFamilyRaw = value.font_family;
  let font_family: ReaderFontFamily = DEFAULT_READER_FONT_FAMILY;
  if (fontFamilyRaw !== undefined && fontFamilyRaw !== null) {
    if (!isString(fontFamilyRaw) || !(READER_FONT_FAMILIES as readonly string[]).includes(fontFamilyRaw)) {
      throw new UserDataImportError("This file is missing valid reader settings.");
    }
    font_family = fontFamilyRaw as ReaderFontFamily;
  }
  return {
    id: value.id,
    font_size_tier: value.font_size_tier,
    font_family,
    last_opened_book_id: value.last_opened_book_id ?? null,
    updated_at: value.updated_at,
  };
}

function assertNoDuplicates(ids: string[], message: string): void {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) {
      throw new UserDataImportError(message);
    }
    seen.add(id);
  }
}

export function validateUserDataImport(parsed: unknown): UserDataFile {
  if (!isRecord(parsed)) {
    throw new UserDataImportError("This is not a valid JSON file.");
  }

  if (parsed.type !== USER_DATA_TYPE) {
    throw new UserDataImportError("This is not a Bookmites user data file.");
  }

  if (!isInteger(parsed.format_version)) {
    throw new UserDataImportError("This is not a Bookmites user data file.");
  }

  if (parsed.format_version > USER_DATA_FORMAT_VERSION) {
    throw new UserDataImportError("This file was made by a newer version of Bookmites.");
  }

  if (parsed.format_version < USER_DATA_FORMAT_VERSION) {
    throw new UserDataImportError("This file is from an older version we cannot import yet.");
  }

  for (const key of ["books", "reading_progress", "book_quotes", "reader_global_settings"]) {
    if (!Array.isArray(parsed[key])) {
      throw new UserDataImportError("This file is missing required data tables.");
    }
  }

  const booksRaw = parsed.books as unknown[];
  const progressRaw = parsed.reading_progress as unknown[];
  const quotesRaw = parsed.book_quotes as unknown[];
  const settingsRaw = parsed.reader_global_settings as unknown[];

  if (
    booksRaw.length > MAX_TABLE_ROWS ||
    progressRaw.length > MAX_TABLE_ROWS ||
    quotesRaw.length > MAX_TABLE_ROWS ||
    settingsRaw.length > MAX_TABLE_ROWS
  ) {
    throw new UserDataImportError("This file contains too much data to import.");
  }

  const books = booksRaw.map(parseBookRow);
  const reading_progress = progressRaw.map(parseProgressRow);
  const book_quotes = quotesRaw.map(parseQuoteRow);
  const reader_global_settings = settingsRaw.map(parseSettingsRow);

  assertNoDuplicates(
    books.map((book) => book.book_id),
    "This file contains duplicate books.",
  );
  assertNoDuplicates(
    book_quotes.map((quote) => quote.quote_id),
    "This file contains duplicate highlights.",
  );

  const bookIds = new Set(books.map((book) => book.book_id));

  for (const row of reading_progress) {
    if (!bookIds.has(row.book_id)) {
      throw new UserDataImportError("This file references a book that is not in the library list.");
    }
  }

  for (const row of book_quotes) {
    if (!bookIds.has(row.book_id)) {
      throw new UserDataImportError("This file references a book that is not in the library list.");
    }
  }

  for (const row of reader_global_settings) {
    if (row.last_opened_book_id !== null && !bookIds.has(row.last_opened_book_id)) {
      throw new UserDataImportError("This file references a book that is not in the library list.");
    }
  }

  const normalized: UserDataFile = {
    type: USER_DATA_TYPE,
    format_version: parsed.format_version,
    exported_at: isString(parsed.exported_at) ? parsed.exported_at : new Date(0).toISOString(),
    app_version: isString(parsed.app_version) ? parsed.app_version : "unknown",
    books,
    reading_progress,
    book_quotes,
    reader_global_settings,
  };

  return migrateUserDataImport(normalized);
}

export function parseUserDataJsonText(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new UserDataImportError("This is not a valid JSON file.");
  }
}