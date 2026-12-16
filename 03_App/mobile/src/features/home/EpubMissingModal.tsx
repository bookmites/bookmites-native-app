import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { CardModal } from "@/components/ui/CardModal";
import { spacing } from "@/design/tokens";

type EpubMissingModalProps = {
  visible: boolean;
  importing: boolean;
  onClose: () => void;
  onImportBook: () => void;
};

export function EpubMissingModal({
  visible,
  importing,
  onClose,
  onImportBook,
}: EpubMissingModalProps) {
  return (
    <CardModal visible={visible} onClose={onClose}>
      <View style={styles.content}>
        <AppText variant="title" style={styles.title}>
          Epub missing.
        </AppText>
        <AppText variant="body" style={styles.body}>
          Your reading progress and annotation data is here for this book, but the file is missing.
          Re-import the file to read this book.
        </AppText>
        <Button
          label={importing ? "Importing…" : "Import Book"}
          variant="secondary"
          disabled={importing}
          onPress={onImportBook}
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