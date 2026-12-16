import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { CardModal } from "@/components/ui/CardModal";
import { spacing } from "@/design/tokens";

type UserDataSaveOrShareModalProps = {
  visible: boolean;
  busy: boolean;
  onClose: () => void;
  onShare: () => void;
  onSaveLocally: () => void;
};

export function UserDataSaveOrShareModal({
  visible,
  busy,
  onClose,
  onShare,
  onSaveLocally,
}: UserDataSaveOrShareModalProps) {
  return (
    <CardModal visible={visible} onClose={onClose}>
      <View style={styles.content}>
        <AppText variant="title" style={styles.title}>
          Save or share your data?
        </AppText>
        <AppText variant="body" style={styles.body}>
          Save your data to your phone's file storage or send it to an app?
        </AppText>
        <View style={styles.actions}>
          <Button
            label={busy ? "Preparing…" : "Share to an App"}
            variant="primary"
            disabled={busy}
            onPress={onShare}
            style={styles.fullWidth}
          />
          <Button
            label="Save File Locally"
            variant="tertiary"
            disabled={busy}
            onPress={onSaveLocally}
            style={styles.fullWidth}
          />
        </View>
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
  actions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  fullWidth: {
    alignSelf: "stretch",
  },
});