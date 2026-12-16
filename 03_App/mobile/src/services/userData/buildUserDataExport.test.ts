import { BOOK_KINDS } from "@/db/schema";

import { USER_DATA_FORMAT_VERSION, USER_DATA_TYPE } from "./constants";
import { buildUserDataExport } from "./buildUserDataExport";
import type { UserDataTableRows } from "./loadUserDataTables";

jest.mock("./getAppVersionForExport", () => ({
  getAppVersionForExport: () => "1.0.0-test",
}));

const exportedAt = new Date("2026-01-15T12:00:00.000Z");

function makeRows(overrides: Partial<UserDataTableRows> = {}): UserDataTableRows {
  return {
    books: [
      {
        bookId: "fixture.smoke",
        title: "Smoke fixture",
        author: null,
        kind: BOOK_KINDS.bundledFixture,
        fixtureKey: "smoke",
        libraryRelativePath: null,
        contentHash: null,
        fileOnDevice: 1,
        addedAt: 0,
        updatedAt: 0,
      },
      {
        bookId: "book-1",
        title: "Imported",
        author: "Author",
        kind: BOOK_KINDS.imported,
        fixtureKey: null,
        libraryRelativePath: "book-1.epub",
        contentHash: "a".repeat(64),
        fileOnDevice: 1,
        addedAt: 10,
        updatedAt: 20,
      },
    ],
    readingProgress: [
      { bookId: "fixture.smoke", cfi: "/6/4", updatedAt: 1 },
      { bookId: "book-1", cfi: "/6/8", updatedAt: 2 },
    ],
    bookQuotes: [],
    readerGlobalSettings: [
      {
        id: "global",
        fontSizeTier: "medium",
        fontFamily: "libre_baskerville",
        lastOpenedBookId: "fixture.smoke",
        updatedAt: 3,
      },
    ],
    ...overrides,
  };
}

describe("buildUserDataExport", () => {
  it("sets header metadata", () => {
    const file = buildUserDataExport(makeRows(), { exportedAt });
    expect(file.type).toBe(USER_DATA_TYPE);
    expect(file.format_version).toBe(USER_DATA_FORMAT_VERSION);
    expect(file.exported_at).toBe(exportedAt.toISOString());
    expect(file.app_version).toBe("1.0.0-test");
  });

  it("omits bundled_fixture books and dependent rows", () => {
    const file = buildUserDataExport(makeRows(), { exportedAt });
    expect(file.books).toHaveLength(1);
    expect(file.books[0]?.book_id).toBe("book-1");
    expect(file.books[0]?.content_hash).toBe("a".repeat(64));
    expect(file.books[0]?.file_on_device).toBe(1);
    expect(file.reading_progress).toHaveLength(1);
    expect(file.reading_progress[0]?.book_id).toBe("book-1");
    expect(file.reader_global_settings[0]?.last_opened_book_id).toBeNull();
  });

  it("uses snake_case keys on book rows", () => {
    const file = buildUserDataExport(makeRows(), { exportedAt });
    expect(Object.keys(file.books[0] ?? {})).toEqual([
      "book_id",
      "title",
      "author",
      "kind",
      "fixture_key",
      "library_relative_path",
      "content_hash",
      "file_on_device",
      "added_at",
      "updated_at",
    ]);
  });
});