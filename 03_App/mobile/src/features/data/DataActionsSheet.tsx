import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { CardModal } from "@/components/ui/CardModal";
import { colors, spacing } from "@/design/tokens";

type DataActionsSheetProps = {
  visible: boolean;
  onClose: () => void;
  onRefresh: () => void;
  onDownload: () => void;
  onDelete: () => void;
};

type ActionRowProps = {
  label: string;
  destructive?: boolean;
  onPress: () => void;
};

function ActionRow({ label, destructive, onPress }: ActionRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <AppText variant="body" style={destructive ? styles.destructiveLabel : undefined}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function DataActionsSheet({
  visible,
  onClose,
  onRefresh,
  onDownload,
  onDelete,
}: DataActionsSheetProps) {
  return (
    <CardModal visible={visible} onClose={onClose}>
      <View style={styles.content}>
        <ActionRow
          label="Refresh"
          onPress={() => {
            onClose();
            onRefresh();
          }}
        />
        <ActionRow
          label="Download My Data"
          onPress={() => {
            onClose();
            onDownload();
          }}
        />
        <ActionRow
          label="Delete Data"
          destructive
          onPress={() => {
            onClose();
            onDelete();
          }}
        />
      </View>
    </CardModal>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xs,
  },
  row: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: 10,
  },
  rowPressed: {
    backgroundColor: colors.background,
  },
  destructiveLabel: {
    color: colors.destructive,
    fontWeight: "600",
  },
});