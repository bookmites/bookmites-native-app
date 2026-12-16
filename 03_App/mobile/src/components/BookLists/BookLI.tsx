import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import type { BookRow } from "@/db/schema";
import { BOOK_KINDS } from "@/db/schema";
import { colors, spacing } from "@/design/tokens";

import { BookCoverThumbnail } from "./BookCoverThumbnail";
import { MissingFileBookCover } from "./MissingFileBookCover";

export type BookLIProps = {
  book: BookRow;
  onPress: (bookId: string) => void;
};

function isEpubMissingOnDevice(book: BookRow): boolean {
  return book.kind !== BOOK_KINDS.bundledFixture && book.fileOnDevice !== 1;
}

export function BookLI({ book, onPress }: BookLIProps) {
  const epubMissing = isEpubMissingOnDevice(book);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onPress(book.bookId)}
      style={(state) => [styles.row, state.pressed && styles.pressed]}
    >
      {epubMissing ? <MissingFileBookCover /> : <BookCoverThumbnail bookId={book.bookId} />}
      <View style={styles.textBlock}>
        <AppText variant="body" tertiary={epubMissing} numberOfLines={2}>
          {book.title}
        </AppText>
        {book.author ? (
          <AppText variant="caption" tertiary={epubMissing} numberOfLines={1}>
            {book.author}
          </AppText>
        ) : null}
        {epubMissing ? (
          <AppText variant="caption" tertiary style={styles.addEpubHint}>
            Add epub file
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: spacing.md,
  },
  pressed: {
    opacity: 0.88,
  },
  textBlock: {
    flex: 1,
    gap: spacing.xs,
  },
  addEpubHint: {
    fontStyle: "italic",
  },
});