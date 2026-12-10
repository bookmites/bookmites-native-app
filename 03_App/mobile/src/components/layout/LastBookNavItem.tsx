import { useState } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";

import { BookPlaceholder } from "@/components/BookLists/BookPlaceholder";
import {
  BOOK_COVER_HEIGHT,
  BOOK_COVER_WIDTH,
} from "@/components/BookLists/BookCoverThumbnail";
import { useBookCoverUri } from "@/components/BookLists/useBookCoverUri";
import {
  bookCoverBorderRadius,
  colors,
  globalNavLastCoverPeekRatio,
  globalNavLastCoverShadow,
  globalNavLastCoverSlotWidthRatio,
  spacing,
} from "@/design/tokens";

const COVER_ASPECT = BOOK_COVER_HEIGHT / BOOK_COVER_WIDTH;

const shadowStyle = {
  shadowColor: globalNavLastCoverShadow.color,
  shadowOffset: globalNavLastCoverShadow.offset,
  shadowOpacity: globalNavLastCoverShadow.opacity,
  shadowRadius: globalNavLastCoverShadow.radius,
  elevation: globalNavLastCoverShadow.elevation,
};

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
      ? slotWidth * globalNavLastCoverSlotWidthRatio
      : BOOK_COVER_WIDTH * globalNavLastCoverSlotWidthRatio;
  const coverHeight = coverWidth * COVER_ASPECT;
  const peekAbove = coverHeight * globalNavLastCoverPeekRatio;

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
            marginBottom: spacing.sm,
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
                borderRadius: bookCoverBorderRadius,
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
    backgroundColor: colors.border,
    borderRadius: bookCoverBorderRadius,
  },
  coverImage: {
    backgroundColor: colors.border,
  },
});