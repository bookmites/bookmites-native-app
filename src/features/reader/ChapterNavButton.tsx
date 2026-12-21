import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { color } from "@/const/color";
import { elevation, radius, space } from "@/const/layout";

type ChapterNavButtonProps = {
  direction: "previous" | "next";
  chapterTitle: string;
  onPress: () => void;
};

export function ChapterNavButton({ direction, chapterTitle, onPress }: ChapterNavButtonProps) {
  const isPrevious = direction === "previous";
  const caption = isPrevious ? "Previous Chapter" : "Next Chapter";
  const accessibilityLabel = `${caption}: ${chapterTitle}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.root, pressed && styles.pressed]}
    >
      {isPrevious ? (
        <Ionicons name="chevron-back" size={24} color={color.light.icon.neutral.subtle.default} />
      ) : null}
      <View style={styles.textBlock}>
        <AppText variant="uiCaption" tertiary>
          {caption}
        </AppText>
        <AppText variant="uiBody1" muted numberOfLines={2}>
          {chapterTitle}
        </AppText>
      </View>
      {!isPrevious ? (
        <Ionicons name="chevron-forward" size={24} color={color.light.icon.neutral.subtle.default} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginHorizontal: space.md,
    paddingVertical: space.md,
    paddingHorizontal: space.sm,
    borderRadius: radius.md,
    backgroundColor: color.light.background.neutral.subtle.default,
    borderWidth: 1,
    borderColor: color.light.border.neutral.subtle.default,
    ...elevation.sm,
  },
  pressed: {
    opacity: 0.85,
  },
  textBlock: {
    flex: 1,
    gap: 6,
  },
});