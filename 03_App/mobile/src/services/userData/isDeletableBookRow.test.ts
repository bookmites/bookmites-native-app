import { BOOK_KINDS } from "@/db/schema";

import { isDeletableBookRow } from "./isDeletableBookRow";

describe("isDeletableBookRow", () => {
  it("returns true for imported books", () => {
    expect(isDeletableBookRow({ kind: BOOK_KINDS.imported })).toBe(true);
  });

  it("returns false for bundled_fixture", () => {
    expect(isDeletableBookRow({ kind: BOOK_KINDS.bundledFixture })).toBe(false);
  });
});