import { listImportedBooksMissingContentHash, setBookContentHash } from "@/db/books";

import { hashEpubFile } from "./hashEpubFile";
import { resolveImportedEpubPath } from "../reader/resolveImportedEpubPath";

let backfillStarted = false;

/** Hash on-disk imported epubs that predate `content_hash`. Idempotent; runs once per app session. */
export async function backfillBookHashes(): Promise<void> {
  if (backfillStarted) {
    return;
  }
  backfillStarted = true;

  const rows = await listImportedBooksMissingContentHash();
  for (const row of rows) {
    if (!row.libraryRelativePath) {
      console.warn("Skipping hash backfill: missing library_relative_path", row.bookId);
      continue;
    }

    const absolutePath = resolveImportedEpubPath(row.libraryRelativePath);
    try {
      const contentHash = await hashEpubFile(absolutePath);
      await setBookContentHash(row.bookId, contentHash);
    } catch (error) {
      console.warn("Skipping hash backfill for book", row.bookId, error);
    }
  }
}