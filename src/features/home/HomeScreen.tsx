import { router, type Href } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { BookList } from "@/components/BookLists";
import { BOOK_KINDS } from "@/db/schema";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Screen } from "@/components/ui/Screen";
import { color } from "@/const/color";
import { space } from "@/const/layout";

import { Snackbar } from "@/components/ui/Snackbar";
import { useSnackbar } from "@/components/ui/useSnackbar";

import { useRestoreUserData } from "@/features/data/useRestoreUserData";

import { EpubMissingModal } from "./EpubMissingModal";
import { useHasUserLibraryData } from "./useHasUserLibraryData";
import { useHomeBooks } from "./useHomeBooks";

const GEAR_HIT_SIZE = 44;

export function HomeScreen() {
  const { books, loading, importing, error, importBook, refresh: refreshBooks } = useHomeBooks();
  const {
    hasUserLibraryData,
    loading: hasDataLoading,
    refresh: refreshHasLibraryData,
  } = useHasUserLibraryData();
  const { snackbarMessage, snackbarVisible, showSnackbar, dismissSnackbar } = useSnackbar();
  const {
    restoreWithoutReplaceCheck,
    restoring,
    error: restoreError,
  } = useRestoreUserData({
    onSuccess: (message) => {
      showSnackbar(message);
      void refreshBooks();
      void refreshHasLibraryData();
    },
  });

  const showRestore = !hasDataLoading && !hasUserLibraryData;
  const [epubMissingModalVisible, setEpubMissingModalVisible] = useState(false);

  const handleBookPress = useCallback(
    (bookId: string) => {
      const book = books.find((row) => row.bookId === bookId);
      if (book && book.kind !== BOOK_KINDS.bundledFixture && book.fileOnDevice !== 1) {
        setEpubMissingModalVisible(true);
        return;
      }
      router.push({
        pathname: "/reader",
        params: { bookId },
      });
    },
    [books],
  );

  const handleImportFromMissingModal = useCallback(async () => {
    const result = await importBook();
    if (result?.status === "success") {
      setEpubMissingModalVisible(false);
    }
  }, [importBook]);

  function openSettings() {
    router.push("/settings" as Href);
  }

  const addBookFooter = (
    <View style={styles.footerStack}>
      {showRestore ? (
        <Button
          label={restoring ? "Restoring…" : "Restore my data"}
          variant="secondary"
          onPress={() => void restoreWithoutReplaceCheck()}
          disabled={restoring || importing}
          style={styles.footerButton}
        />
      ) : null}
      <Button
        label={importing ? "Importing…" : "Add book"}
        variant="secondary"
        onPress={() => void importBook()}
        disabled={importing || restoring}
        style={styles.footerButton}
      />
    </View>
  );

  return (
    <Screen safeAreaEdges={["top", "left", "right"]} padBottom={false}>
      <View style={styles.body}>
        <View style={styles.topRow}>
          <AppText variant="title">Home</AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Settings"
            onPress={openSettings}
            style={({ pressed }) => [styles.gearButton, pressed && styles.gearPressed]}
            hitSlop={space.sm}
          >
            <Ionicons name="cog" size={24} color={color.light.icon.neutral.bold.default} />
          </Pressable>
        </View>

        {error ? (
          <AppText variant="caption" style={styles.error}>
            {error}
          </AppText>
        ) : null}

        {restoreError ? (
          <AppText variant="caption" style={styles.error}>
            {restoreError}
          </AppText>
        ) : null}

        <BookList
          books={books}
          loading={loading}
          onBookPress={handleBookPress}
          ListFooterComponent={addBookFooter}
        />

        <EpubMissingModal
          visible={epubMissingModalVisible}
          importing={importing}
          onClose={() => setEpubMissingModalVisible(false)}
          onImportBook={() => void handleImportFromMissingModal()}
        />

        <Snackbar
          message={snackbarMessage ?? ""}
          visible={snackbarVisible}
          onDismiss={dismissSnackbar}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: space.lg,
    gap: space.md,
  },
  gearButton: {
    width: GEAR_HIT_SIZE,
    height: GEAR_HIT_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  gearPressed: {
    opacity: 0.88,
  },
  error: {
    color: color.light.text.neutral.bold.default,
    marginBottom: space.sm,
  },
  footerStack: {
    gap: space.sm,
    marginTop: space.lg,
  },
  footerButton: {
    alignSelf: "stretch",
  },
});