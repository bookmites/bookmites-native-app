import { Directory, File } from "expo-file-system";
import { deleteAsync, documentDirectory, getInfoAsync } from "expo-file-system/legacy";

import type { BookRow } from "@/db/schema";

import { deleteExtractedEpub } from "../epub";
import { resolveImportedEpubPath } from "../reader/resolveImportedEpubPath";
import { isDeletableBookRow } from "./isDeletableBookRow";

const LIBRARY_EPUBS_DIR = "epubs";

export async function deleteImportedBookFiles(books: BookRow[]): Promise<void> {
  for (const book of books) {
    if (!isDeletableBookRow(book)) {
      continue;
    }

    if (book.libraryRelativePath) {
      const path = resolveImportedEpubPath(book.libraryRelativePath);
      try {
        const info = await getInfoAsync(path);
        if (info.exists) {
          await deleteAsync(path, { idempotent: true });
        }
      } catch (error) {
        console.warn("Could not delete epub file for book", book.bookId, error);
      }
    }

    try {
      deleteExtractedEpub(book.bookId);
    } catch (error) {
      console.warn("Could not delete extracted cache for book", book.bookId, error);
    }
  }

  await sweepLibraryEpubDirectory();
}

function libraryEpubsDirectory(): Directory | null {
  if (!documentDirectory) {
    return null;
  }
  return new Directory(documentDirectory, LIBRARY_EPUBS_DIR);
}

async function sweepLibraryEpubDirectory(): Promise<void> {
  const directory = libraryEpubsDirectory();
  if (!directory?.exists) {
    return;
  }

  for (const entry of directory.list()) {
    if (!(entry instanceof File)) {
      continue;
    }
    if (!entry.name.toLowerCase().endsWith(".epub")) {
      continue;
    }
    try {
      if (entry.exists) {
        entry.delete();
      }
    } catch (error) {
      console.warn("Could not delete library epub", entry.name, error);
    }
  }
}