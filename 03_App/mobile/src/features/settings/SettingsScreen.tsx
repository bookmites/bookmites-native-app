import { router, type Href } from "expo-router";
import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Screen } from "@/components/ui/Screen";
import { ReaderSettingsModal } from "@/features/reader/ReaderSettingsModal";
import { spacing } from "@/design/tokens";
import {
  isReaderFontFamily,
  isReaderFontSizeTier,
  useReaderSettings,
  type ReaderFontFamily,
  type ReaderFontSizeTier,
} from "@/services";

import { Snackbar } from "@/components/ui/Snackbar";
import { useSnackbar } from "@/components/ui/useSnackbar";

import { ReplaceUserDataConfirmModal } from "./ReplaceUserDataConfirmModal";
import { SettingsLineItem } from "./SettingsLineItem";
import { useRestoreUserData } from "@/features/data/useRestoreUserData";

export function SettingsScreen() {
  const { tier, setTier, fontFamily, setFontFamily } = useReaderSettings();
  const [readerSettingsOpen, setReaderSettingsOpen] = useState(false);
  const { snackbarMessage, snackbarVisible, showSnackbar, dismissSnackbar } = useSnackbar();
  const {
    startRestore,
    confirmReplace,
    restoring,
    error: restoreError,
    replaceConfirmOpen,
    closeReplaceConfirm,
  } = useRestoreUserData({ onSuccess: showSnackbar });

  const onFontSizeTierChange = useCallback(
    (next: ReaderFontSizeTier) => {
      void setTier(next);
    },
    [setTier],
  );

  const onFontFamilyChange = useCallback(
    (next: ReaderFontFamily) => {
      void setFontFamily(next);
    },
    [setFontFamily],
  );

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="title">Settings</AppText>
        <Button label="Back" variant="secondary" onPress={() => router.back()} />
      </View>

      <View style={styles.list}>
        <SettingsLineItem
          title="Reader Settings"
          description="Adjust the UI for your reading experience."
          onPress={() => setReaderSettingsOpen(true)}
        />
        <SettingsLineItem
          title="Your Reading Data"
          description="Data about your reading location, and more."
          onPress={() => router.push("/data" as Href)}
        />
        <SettingsLineItem
          title="Restore Data"
          description="Import a bookmites data file to restore your reading data."
          onPress={() => void startRestore()}
        />
      </View>

      {restoreError ? (
        <AppText variant="caption" style={styles.restoreError}>
          {restoreError}
        </AppText>
      ) : null}

      <ReplaceUserDataConfirmModal
        visible={replaceConfirmOpen}
        busy={restoring}
        onClose={closeReplaceConfirm}
        onConfirm={confirmReplace}
      />

      <Snackbar
        message={snackbarMessage ?? ""}
        visible={snackbarVisible}
        onDismiss={dismissSnackbar}
      />

      <ReaderSettingsModal
        visible={readerSettingsOpen}
        fontSizeTier={tier}
        fontFamily={fontFamily}
        onClose={() => setReaderSettingsOpen(false)}
        onFontSizeTierChange={(value) => {
          if (isReaderFontSizeTier(value)) {
            onFontSizeTierChange(value);
          }
        }}
        onFontFamilyChange={(value) => {
          if (isReaderFontFamily(value)) {
            onFontFamilyChange(value);
          }
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  list: {
    gap: 0,
  },
  restoreError: {
    marginBottom: spacing.sm,
  },
});