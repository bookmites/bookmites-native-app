import { readFileSync } from "node:fs";
import { join } from "node:path";

import { USER_DATA_FORMAT_VERSION, USER_DATA_TYPE } from "./constants";
import { UserDataImportError } from "./userDataImportErrors";
import { parseUserDataJsonText, validateUserDataImport } from "./validateUserDataImport";

const samplePath = join(
  __dirname,
  "../../../../../99_Misc/2026.12.15_Ticket-013_JSON-Checks/bookmites-UserData_20261215-171300.JSON",
);

function loadSample(): unknown {
  const text = readFileSync(samplePath, "utf-8");
  return parseUserDataJsonText(text);
}

describe("validateUserDataImport", () => {
  it("accepts a real exported v1 file", () => {
    const file = validateUserDataImport(loadSample());
    expect(file.type).toBe(USER_DATA_TYPE);
    expect(file.format_version).toBe(USER_DATA_FORMAT_VERSION);
    expect(file.books.length).toBeGreaterThan(0);
  });

  it("rejects invalid JSON", () => {
    expect(() => parseUserDataJsonText("{")).toThrow(UserDataImportError);
    expect(() => parseUserDataJsonText("{")).toThrow("This is not a valid JSON file.");
  });

  it("rejects newer format_version", () => {
    const sample = validateUserDataImport(loadSample());
    expect(() =>
      validateUserDataImport({ ...sample, format_version: USER_DATA_FORMAT_VERSION + 1 }),
    ).toThrow("This file was made by a newer version of Bookmites.");
  });

  it("rejects dangling book_id in progress", () => {
    const sample = validateUserDataImport(loadSample());
    expect(() =>
      validateUserDataImport({
        ...sample,
        reading_progress: [
          ...sample.reading_progress,
          {
            book_id: "missing-book",
            cfi: "epubcfi(/6/2!/4)",
            updated_at: 1,
          },
        ],
      }),
    ).toThrow("This file references a book that is not in the library list.");
  });

  it("rejects unsafe library_relative_path", () => {
    const sample = validateUserDataImport(loadSample());
    const books = [...sample.books];
    books[0] = { ...books[0]!, library_relative_path: "../escape.epub" };
    expect(() => validateUserDataImport({ ...sample, books })).toThrow(
      "This file contains invalid book paths.",
    );
  });

  it("rejects duplicate book_id", () => {
    const sample = validateUserDataImport(loadSample());
    const books = [...sample.books, { ...sample.books[0]! }];
    expect(() => validateUserDataImport({ ...sample, books })).toThrow(
      "This file contains duplicate books.",
    );
  });

  it("rejects invalid content_hash", () => {
    const sample = validateUserDataImport(loadSample());
    const books = [...sample.books];
    books[0] = { ...books[0]!, content_hash: "not-a-hash" };
    expect(() => validateUserDataImport({ ...sample, books })).toThrow(
      "This file contains invalid book hashes.",
    );
  });
});