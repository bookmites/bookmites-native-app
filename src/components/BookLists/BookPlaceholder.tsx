import { StyleSheet, View } from "react-native";

import { color } from "@/const/color";
import { radius } from "@/const/layout";

import { BOOK_COVER_HEIGHT, BOOK_COVER_WIDTH } from "./BookCoverThumbnail";

type BookPlaceholderProps = {
  width?: number;
  height?: number;
};

export function BookPlaceholder({
  width = BOOK_COVER_WIDTH,
  height = BOOK_COVER_HEIGHT,
}: BookPlaceholderProps) {
  return (
    <View
      style={[
        styles.fill,
        {
          width,
          height,
          borderRadius: radius.sm,
        },
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}

const styles = StyleSheet.create({
  fill: {
    backgroundColor: color.light.background.neutral.bold.default,
  },
});