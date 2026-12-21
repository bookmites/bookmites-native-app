import { useCallback, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { Screen } from "@/components/ui/Screen";
import { color } from "@/const/color";
import { space } from "@/const/layout";

import { DataActionsSheet } from "./DataActionsSheet";
import { DataScreenHeader } from "./DataScreenHeader";
import { DeleteUserDataConfirmModal } from "./DeleteUserDataConfirmModal";
import { UserDataSaveOrShareModal } from "./UserDataSaveOrShareModal";
import { useDeleteUserData } from "./useDeleteUserData";
import { useDownloadUserData } from "./useDownloadUserData";
import { useStoredData } from "./useStoredData";

function DataSection({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.section}>
      <AppText variant="body" style={styles.sectionTitle}>
        {title}
      </AppText>
      <AppText variant="caption" style={styles.mono}>
        {body}
      </AppText>
    </View>
  );
}

export function DataScreen() {
  const { data, loading, error, reload } = useStoredData();
  const [actionsOpen, setActionsOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const onDeleteSuccess = useCallback(() => {
    setDeleteConfirmOpen(false);
    void reload();
  }, [reload]);

  const {
    openChooser,
    closeChooser,
    chooserOpen,
    shareToApp,
    saveLocally,
    exporting,
    error: downloadError,
  } = useDownloadUserData();

  const {
    confirmDelete,
    deleting,
    error: deleteError,
    clearError: clearDeleteError,
  } = useDeleteUserData(onDeleteSuccess);

  const openDeleteConfirm = useCallback(() => {
    clearDeleteError();
    setDeleteConfirmOpen(true);
  }, [clearDeleteError]);

  const closeDeleteConfirm = useCallback(() => {
    if (!deleting) {
      setDeleteConfirmOpen(false);
    }
  }, [deleting]);

  const onConfirmDelete = useCallback(() => {
    void confirmDelete();
  }, [confirmDelete]);

  return (
    <Screen>
      <View style={styles.root}>
        <DataScreenHeader onOpenActions={() => setActionsOpen(true)} />

        <AppText variant="caption" muted style={styles.hint}>
          On-screen JSON uses app field names. Downloaded backups use standard database column
          names for portability.
        </AppText>

        {error ? (
          <AppText variant="caption" style={styles.message}>
            {error}
          </AppText>
        ) : null}

        {downloadError ? (
          <AppText variant="caption" style={styles.message}>
            {downloadError}
          </AppText>
        ) : null}

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator color={color.light.icon.brand.bold.default} />
          </View>
        ) : data ? (
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <DataSection title="books" body={JSON.stringify(data.books, null, 2)} />
            <DataSection title="reading_progress" body={JSON.stringify(data.readingProgress, null, 2)} />
            <DataSection title="book_quotes" body={JSON.stringify(data.bookQuotes, null, 2)} />
            <DataSection
              title="reader_global_settings"
              body={JSON.stringify(data.readerGlobalSettings, null, 2)}
            />
          </ScrollView>
        ) : (
          <View style={styles.scroll} />
        )}

        <DataActionsSheet
          visible={actionsOpen}
          onClose={() => setActionsOpen(false)}
          onRefresh={() => void reload()}
          onDownload={openChooser}
          onDelete={openDeleteConfirm}
        />

        <UserDataSaveOrShareModal
          visible={chooserOpen}
          busy={exporting}
          onClose={closeChooser}
          onShare={shareToApp}
          onSaveLocally={saveLocally}
        />

        <DeleteUserDataConfirmModal
          visible={deleteConfirmOpen}
          busy={deleting}
          error={deleteError}
          onClose={closeDeleteConfirm}
          onConfirm={onConfirmDelete}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  hint: {
    marginBottom: space.md,
  },
  message: {
    color: color.light.text.neutral.bold.default,
    marginBottom: space.sm,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: space.lg,
    gap: space.lg,
  },
  section: {
    gap: space.sm,
  },
  sectionTitle: {
    fontWeight: "600",
  },
  mono: {
    fontFamily: "monospace",
  },
});