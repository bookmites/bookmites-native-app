import { randomUUID } from "expo-crypto";

import { getBookByContentHash } from "@/db/books";
import type { BookRow } from "@/db/schema";

import { libraryRelativePathForImport } from "./importPaths";

export type ImportTarget =
  | { action: "new"; bookId: string; relativePath: string }
  | { action: "relink"; bookId: string; relativePath: string }
  | { action: "duplicate"; bookId: string };

export async function resolveImportTarget(contentHash: string): Promise<ImportTarget> {
  const existing = await getBookByContentHash(contentHash);
  if (!existing) {
    const bookId = randomUUID();
    return {
      action: "new",
      bookId,
      relativePath: libraryRelativePathForImport(bookId),
    };
  }

  if (existing.fileOnDevice === 1) {
    return { action: "duplicate", bookId: existing.bookId };
  }

  return {
    action: "relink",
    bookId: existing.bookId,
    relativePath: relativePathForRelink(existing),
  };
}

function relativePathForRelink(book: BookRow): string {
  if (book.libraryRelativePath) {
    return book.libraryRelativePath;
  }
  return libraryRelativePathForImport(book.bookId);
}