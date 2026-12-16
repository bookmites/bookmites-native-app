import { StyleSheet, View } from "react-native";

import { bookCoverBorderRadius } from "@/design/tokens";

import { BookPlaceholder } from "./BookPlaceholder";
import { BOOK_COVER_HEIGHT, BOOK_COVER_WIDTH } from "./BookCoverThumbnail";

const MISSING_FILE_COVER_OPACITY = 0.8;

type MissingFileBookCoverProps = {
  width?: number;
  height?: number;
};

/** Stub cover when metadata exists but the epub file is not on device (e.g. after UserData restore). */
export function MissingFileBookCover({
  width = BOOK_COVER_WIDTH,
  height = BOOK_COVER_HEIGHT,
}: MissingFileBookCoverProps) {
  return (
    <View
      style={[
        styles.shell,
        {
          width,
          height,
          borderRadius: bookCoverBorderRadius,
          opacity: MISSING_FILE_COVER_OPACITY,
        },
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      <BookPlaceholder width={width} height={height} />
      <View
        style={[
          styles.innerShadow,
          {
            borderRadius: bookCoverBorderRadius,
          },
        ]}
        pointerEvents="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    overflow: "hidden",
  },
  innerShadow: {
    ...StyleSheet.absoluteFill,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.22)",
    backgroundColor: "rgba(0, 0, 0, 0.08)",
  },
});