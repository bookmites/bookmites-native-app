import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { color } from "@/const/color";
import { space, text } from "@/const/layout";

type ReaderSectionBarProps = {
  spineIndex: number;
  spineCount: number;
  onPrevious: () => void;
  onNext: () => void;
};

export function ReaderSectionBar({ spineIndex, spineCount, onPrevious, onNext }: ReaderSectionBarProps) {
  const atStart = spineIndex <= 0;
  const atEnd = spineIndex >= spineCount - 1;

  return (
    <View style={styles.sectionBar}>
      <Button
        label="Previous"
        variant="secondary"
        onPress={onPrevious}
        disabled={atStart}
        style={[styles.sectionButton, styles.sectionButtonOutline, atStart && styles.disabled]}
      />
      <AppText variant="caption" muted>
        {`Section ${String(spineIndex + 1)} of ${String(spineCount)}`}
      </AppText>
      <Button
        label="Next"
        variant="secondary"
        onPress={onNext}
        disabled={atEnd}
        style={[styles.sectionButton, styles.sectionButtonOutline, atEnd && styles.disabled]}
      />
    </View>
  );
}

/**
 * Height of the section bar, for collapsing it during the read → nav animation
 * (`overflow: hidden` on the wrapper). Mirrors the bar and button padding plus
 * one line of button label: if it is too small, the buttons clip.
 */
export const readerSectionBarMaxHeight =
  space.sm * 2 + space.md * 2 + text.label.md.lineHeight + space.xs;

const styles = StyleSheet.create({
  sectionBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    backgroundColor: color.light.background.neutral.subtle.default,
  },
  sectionButton: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  sectionButtonOutline: {
    backgroundColor: "transparent",
  },
  disabled: {
    opacity: 0.4,
  },
});