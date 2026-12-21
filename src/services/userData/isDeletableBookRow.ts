import { BOOK_KINDS, type BookRow } from "@/db/schema";

export function isDeletableBookRow(book: Pick<BookRow, "kind">): boolean {
  return book.kind === BOOK_KINDS.imported;
}