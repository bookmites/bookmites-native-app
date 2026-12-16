import { USER_DATA_TYPE } from "./constants";
import { deserializeUserDataForDb } from "./deserializeUserDataRows";
import type { UserDataFile } from "./types";

describe("deserializeUserDataForDb", () => {
  it("forces fileOnDevice 0 on all books", () => {
    const file: UserDataFile = {
      type: USER_DATA_TYPE,
      format_version: 1,
      exported_at: "2026-01-01T00:00:00.000Z",
      app_version: "1.0.0",
      books: [
        {
          book_id: "a",
          title: "T",
          author: null,
          kind: "imported",
          fixture_key: null,
          library_relative_path: "a.epub",
          content_hash: "a".repeat(64),
          file_on_device: 1,
          added_at: 1,
          updated_at: 2,
        },
      ],
      reading_progress: [],
      book_quotes: [],
      reader_global_settings: [],
    };

    const dbRows = deserializeUserDataForDb(file);
    expect(dbRows.books[0]?.fileOnDevice).toBe(0);
  });
});