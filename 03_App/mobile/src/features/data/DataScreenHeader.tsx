import { router } from "expo-router";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { IconButton } from "@/components/ui/IconButton";
import { spacing } from "@/design/tokens";

type DataScreenHeaderProps = {
  onOpenActions: () => void;
};

export function DataScreenHeader({ onOpenActions }: DataScreenHeaderProps) {
  return (
    <View style={styles.header}>
      <IconButton accessibilityLabel="Back" icon="chevron-back" onPress={() => router.back()} />
      <AppText variant="title" numberOfLines={1} style={styles.title}>
        Stored data
      </AppText>
      <IconButton
        accessibilityLabel="More actions"
        icon="ellipsis-horizontal"
        onPress={onOpenActions}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    textAlign: "center",
  },
});