import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { IconButton } from "@/components/ui/IconButton";
import { colors, spacing } from "@/design/tokens";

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

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.backgroundTertiary,
  },
  title: {
    flex: 1,
    textAlign: "center",
  },
});