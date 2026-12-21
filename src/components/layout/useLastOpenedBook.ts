import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { getValidLastOpenedBook, type ValidLastOpenedBook } from "@/db/readerSettings";

export function useLastOpenedBook() {
  const [lastBook, setLastBook] = useState<ValidLastOpenedBook | null>(null);

  const reload = useCallback(async () => {
    const book = await getValidLastOpenedBook();
    setLastBook(book);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  return {
    lastBook,
    lastBookId: lastBook?.bookId ?? null,
    reloadLastBook: reload,
  };
}