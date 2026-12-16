import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { CardModal } from "@/components/ui/CardModal";
import { spacing } from "@/design/tokens";

type DeleteUserDataConfirmModalProps = {
  visible: boolean;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
};

export function DeleteUserDataConfirmModal({
  visible,
  busy,
  error,
  onClose,
  onConfirm,
}: DeleteUserDataConfirmModalProps) {
  return (
    <CardModal visible={visible} onClose={onClose}>
      <View style={styles.content}>
        <AppText variant="title" style={styles.title}>
          Are you sure you want to delete your data?
        </AppText>
        <AppText variant="body" style={styles.body}>
          This action deletes your highlights, reading progress, epub book files, and preferences.
          It cannot be undone. Make sure to download your data as a backup before deleting!
        </AppText>
        {error ? (
          <AppText variant="caption" style={styles.error}>
            {error}
          </AppText>
        ) : null}
        <Button
          label={busy ? "Deleting…" : "Permanently Delete Data"}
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
  error: {
    textAlign: "center",
  },
  fullWidth: {
    alignSelf: "stretch",
    marginTop: spacing.sm,
  },
});