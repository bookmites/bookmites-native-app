import { useState } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";

import { BookPlaceholder } from "@/components/BookLists/BookPlaceholder";
import {
  BOOK_COVER_HEIGHT,
  BOOK_COVER_WIDTH,
} from "@/components/BookLists/BookCoverThumbnail";
import { useBookCoverUri } from "@/components/BookLists/useBookCoverUri";
import { color } from "@/const/color";
import { space, radius, elevation } from "@/const/layout";

const COVER_ASPECT = BOOK_COVER_HEIGHT / BOOK_COVER_WIDTH;

/** Fraction of the cover's height that peeks above the nav bar's top edge. */
const COVER_PEEK_RATIO = 0.25;

/** Cover width relative to its tab slot (centered). */
const COVER_SLOT_WIDTH_RATIO = 0.7;

const shadowStyle = elevation.md;

type LastBookNavItemProps = {
  bookId: string;
  title: string;
  onPress: () => void;
};

export function LastBookNavItem({ bookId, title, onPress }: LastBookNavItemProps) {
  const coverUri = useBookCoverUri(bookId);
  const [slotWidth, setSlotWidth] = useState(0);
  const accessibilityLabel = `Open Last Book, ${title.trim() || "Unknown title"}`;

  const coverWidth =
    slotWidth > 0
      ? slotWidth * COVER_SLOT_WIDTH_RATIO
      : BOOK_COVER_WIDTH * COVER_SLOT_WIDTH_RATIO;
  const coverHeight = coverWidth * COVER_ASPECT;
  const peekAbove = coverHeight * COVER_PEEK_RATIO;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      onLayout={(event) => {
        setSlotWidth(event.nativeEvent.layout.width);
      }}
      style={({ pressed }) => [styles.slot, pressed && styles.pressed]}
    >
      <View
        style={[
          styles.coverShadow,
          shadowStyle,
          {
            width: coverWidth,
            height: coverHeight,
            marginTop: -peekAbove,
            marginBottom: space.sm,
          },
        ]}
      >
        {coverUri ? (
          <Image
            source={{ uri: coverUri }}
            style={[
              styles.coverImage,
              {
                width: coverWidth,
                height: coverHeight,
                borderRadius: radius.sm,
              },
            ]}
            resizeMode="cover"
            accessibilityElementsHidden
            importantForAccessibility="no"
          />
        ) : (
          <BookPlaceholder width={coverWidth} height={coverHeight} />
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  slot: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    overflow: "visible",
  },
  pressed: {
    opacity: 0.85,
  },
  coverShadow: {
    backgroundColor: color.light.background.neutral.subtle.pressed,
    borderRadius: radius.sm,
  },
  coverImage: {
    backgroundColor: color.light.background.neutral.subtle.pressed,
  },
});