import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { IconButton } from "@/components/ui/IconButton";
import { color } from "@/const/color";
import { size, space } from "@/const/layout";

type ReaderToolbarProps = {
  title: string;
  onBack: () => void;
  onOpenSettings: () => void;
};

export function ReaderToolbar({ title, onBack, onOpenSettings }: ReaderToolbarProps) {
  return (
    <View style={styles.toolbar}>
      <IconButton accessibilityLabel="Back" icon="chevron-back" onPress={onBack} />
      <AppText variant="caption" muted numberOfLines={1} style={styles.title}>
        {title}
      </AppText>
      <IconButton
        accessibilityLabel="Reader settings"
        icon="settings-outline"
        onPress={onOpenSettings}
      />
    </View>
  );
}

/**
 * Height of the toolbar, for collapsing it during the read → nav animation
 * (`overflow: hidden` on the wrapper). Mirrors the padding below plus the
 * icon button: if it is too small, the icons clip.
 */
export const readerToolbarMaxHeight = space.sm * 4 + size.md + space.xs;

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    backgroundColor: color.light.background.neutral.subtle.default,
  },
  title: {
    flex: 1,
    textAlign: "center",
  },
});