import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { CardModal } from "@/components/ui/CardModal";
import { spacing } from "@/design/tokens";

type ReplaceUserDataConfirmModalProps = {
  visible: boolean;
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export function ReplaceUserDataConfirmModal({
  visible,
  busy,
  onClose,
  onConfirm,
}: ReplaceUserDataConfirmModalProps) {
  return (
    <CardModal visible={visible} onClose={onClose}>
      <View style={styles.content}>
        <AppText variant="title" style={styles.title}>
          Replace current data?
        </AppText>
        <AppText variant="body" style={styles.body}>
          Importing a new data file will overwrite your existing data. Make sure you've saved a
          copy before proceeding.
        </AppText>
        <Button
          label={busy ? "Importing…" : "Replace reading data"}
          variant="danger"
          disabled={busy}
          onPress={onConfirm}
          style={styles.fullWidth}
        />
      </View>
    </CardModal>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
  },
  title: {
    textAlign: "center",
  },
  body: {
    textAlign: "center",
  },
  fullWidth: {
    alignSelf: "stretch",
    marginTop: spacing.sm,
  },
});