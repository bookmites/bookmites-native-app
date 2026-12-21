import type { USER_DATA_TYPE } from "./constants";

export type ExportBookRow = {
  book_id: string;
  title: string;
  author: string | null;
  kind: "imported";
  fixture_key: null;
  library_relative_path: string | null;
  content_hash: string | null;
  file_on_device: 0 | 1;
  added_at: number;
  updated_at: number;
};

export type ExportReadingProgressRow = {
  book_id: string;
  cfi: string;
  updated_at: number;
};

export type ExportBookQuoteRow = {
  quote_id: string;
  book_id: string;
  cfi: string;
  refcode: number | null;
  snippet: string;
  created_at: number;
  updated_at: number;
};

export type ExportReaderGlobalSettingsRow = {
  id: string;
  font_size_tier: string;
  font_family: string;
  last_opened_book_id: string | null;
  updated_at: number;
};

export type UserDataFile = {
  type: typeof USER_DATA_TYPE;
  format_version: number;
  exported_at: string;
  app_version: string;
  books: ExportBookRow[];
  reading_progress: ExportReadingProgressRow[];
  book_quotes: ExportBookQuoteRow[];
  reader_global_settings: ExportReaderGlobalSettingsRow[];
};