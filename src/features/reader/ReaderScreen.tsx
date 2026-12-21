import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { interpolate, useAnimatedStyle } from "react-native-reanimated";

import { AppText } from "@/components/ui/AppText";
import { Screen } from "@/components/ui/Screen";
import { color } from "@/const/color";
import { space } from "@/const/layout";
import {
  ReaderSurface,
  isReaderFontFamily,
  isReaderFontSizeTier,
  useReaderBookQuotes,
  useReaderBookSession,
  useReaderSettings,
  type ReaderFontFamily,
  type ReaderFontSizeTier,
  type ReaderSurfaceHandle,
} from "@/services";

import { ChapterNavButton } from "./ChapterNavButton";
import { ReaderQuoteEditBanner } from "./ReaderQuoteEditBanner";
import { ReaderSectionBar, readerSectionBarMaxHeight } from "./ReaderSectionBar";
import { ReaderSettingsModal } from "./ReaderSettingsModal";
import { ReaderSurfaceFrame } from "./ReaderSurfaceFrame";
import { ReaderToolbar, readerToolbarMaxHeight } from "./ReaderToolbar";
import { useChapterNavProgress } from "./useChapterNavProgress";
import { useReaderChromeMode } from "./useReaderChromeMode";
import { useReaderChromeTransition } from "./useReaderChromeTransition";

export function ReaderScreen() {
  const { bookId: bookIdParam } = useLocalSearchParams<{ bookId?: string }>();
  const bookId = typeof bookIdParam === "string" ? bookIdParam : undefined;
  const surfaceRef = useRef<ReaderSurfaceHandle>(null);
  const {
    state,
    location,
    spineCount,
    goTo,
    goToNextSection,
    goToPreviousSection,
    onLocationChange,
    onError,
  } = useReaderBookSession(bookId);
  const { tier, setTier, fontFamily, setFontFamily, css } = useReaderSettings();
  const {
    highlights,
    editingQuoteId,
    quoteError,
    onHighlightTap,
    onSelectionAction,
    onSelectionChange,
    textSelectionActiveRef,
    cancelHighlightEdit,
  } = useReaderBookQuotes(bookId, {
    epub: state.status === "ready" ? state.book.epub : null,
    surfaceRef,
  });
  const { chromeMode, toggleChromeMode } = useReaderChromeMode(bookId, {
    editingQuoteId,
    textSelectionActiveRef,
  });
  const chromeProgress = useReaderChromeTransition(chromeMode);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const toolbarChromeStyle = useAnimatedStyle(() => ({
    maxHeight: interpolate(chromeProgress.value, [0, 1], [0, readerToolbarMaxHeight]),
    opacity: chromeProgress.value,
    overflow: "hidden",
  }));

  const sectionChromeStyle = useAnimatedStyle(() => ({
    maxHeight: interpolate(chromeProgress.value, [0, 1], [0, readerSectionBarMaxHeight]),
    opacity: chromeProgress.value,
    overflow: "hidden",
  }));

  const onLocationChangeWhileReading = useCallback(
    (cfi: string) => {
      if (textSelectionActiveRef.current) {
        return;
      }
      onLocationChange(cfi);
    },
    [onLocationChange, textSelectionActiveRef],
  );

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

  const onContentTap = useCallback(() => {
    toggleChromeMode();
  }, [toggleChromeMode]);

  const onHighlightTapInRead = useCallback(
    (quoteId: string) => {
      if (chromeMode !== "read") {
        return;
      }
      onHighlightTap(quoteId);
    },
    [chromeMode, onHighlightTap],
  );

  const ready = state.status === "ready" && location !== null;
  const spineIndex = location?.spineIndex ?? 0;
  const title = state.status === "ready" ? state.book.title : (bookId ?? "");
  const inNav = chromeMode === "nav";
  const inRead = chromeMode === "read";
  const spineLabels = state.status === "ready" ? state.book.spineLabels : [];
  const previousEnabled = inRead && spineIndex > 0;
  const nextEnabled = inRead && spineIndex < spineCount - 1;
  const previousChapterTitle = previousEnabled ? spineLabels[spineIndex - 1] : "";
  const nextChapterTitle = nextEnabled ? spineLabels[spineIndex + 1] : "";
  const chapterOverscrollEnabled = useMemo(
    () => ({ previous: previousEnabled, next: nextEnabled }),
    [nextEnabled, previousEnabled],
  );
  const scrollDocumentBy = useCallback((deltaY: number) => {
    surfaceRef.current?.scrollBy(deltaY);
  }, []);
  const flingDocument = useCallback((velocityY: number) => {
    surfaceRef.current?.fling(velocityY);
  }, []);
  const {
    topProgress,
    bottomProgress,
    previousInteractive,
    nextInteractive,
    captureEdge,
    sheetHeld,
    sheetGesture,
    onScrollEdge,
    resetChapterNavProgress,
  } = useChapterNavProgress({
    enabled: inRead,
    previousEnabled,
    nextEnabled,
    scrollDocumentBy,
    flingDocument,
    onPageTap: onContentTap,
  });

  useEffect(() => {
    resetChapterNavProgress();
  }, [spineIndex, chromeMode, resetChapterNavProgress]);

  const onChapterNavTap = useCallback(
    (direction: "previous" | "next") => {
      resetChapterNavProgress();
      if (direction === "previous") {
        goToPreviousSection();
      } else {
        goToNextSection();
      }
    },
    [goToNextSection, goToPreviousSection, resetChapterNavProgress],
  );

  return (
    <GestureHandlerRootView style={styles.flex}>
    <Screen padded={false}>
      {ready ? (
        <Animated.View style={toolbarChromeStyle} pointerEvents={inNav ? "auto" : "none"}>
          <ReaderToolbar
            title={title}
            onBack={() => router.back()}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        </Animated.View>
      ) : null}

      {ready && editingQuoteId && chromeMode === "read" ? (
        <ReaderQuoteEditBanner onCancel={cancelHighlightEdit} />
      ) : null}

      {quoteError ? (
        <AppText variant="caption" style={styles.quoteError}>
          {quoteError}
        </AppText>
      ) : null}

      <ReaderSurfaceFrame
        progress={chromeProgress}
        topProgress={topProgress}
        bottomProgress={bottomProgress}
        previousInteractive={previousInteractive}
        nextInteractive={nextInteractive}
        sheetGesture={sheetGesture}
        captureEdge={captureEdge}
        previousButton={
          inRead && previousChapterTitle ? (
            <ChapterNavButton
              direction="previous"
              chapterTitle={previousChapterTitle}
              onPress={() => onChapterNavTap("previous")}
            />
          ) : null
        }
        nextButton={
          inRead && nextChapterTitle ? (
            <ChapterNavButton
              direction="next"
              chapterTitle={nextChapterTitle}
              onPress={() => onChapterNavTap("next")}
            />
          ) : null
        }
      >
        {ready && state.status === "ready" && location ? (
          <ReaderSurface
            ref={surfaceRef}
            book={state.book}
            location={location}
            css={css}
            highlights={highlights}
            onLocationChange={onLocationChangeWhileReading}
            onSelectionChange={onSelectionChange}
            onSelectionAction={onSelectionAction}
            onHighlightTap={onHighlightTapInRead}
            onContentTap={onContentTap}
            textSelectionEnabled={inRead}
            chapterOverscrollEnabled={chapterOverscrollEnabled}
            documentScrollLocked={sheetHeld}
            onScrollEdge={onScrollEdge}
            onNavigate={goTo}
            onError={onError}
          />
        ) : (
          <View style={styles.status}>
            {!bookId ? (
              <AppText variant="body" muted>
                No book selected.
              </AppText>
            ) : null}
            {bookId && (state.status === "loading" || state.status === "idle") ? (
              <View style={styles.centered}>
                <ActivityIndicator color={color.light.icon.brand.bold.default} />
                <AppText variant="body" muted>
                  Opening…
                </AppText>
              </View>
            ) : null}
            {state.status === "error" ? <AppText variant="body">{state.message}</AppText> : null}
          </View>
        )}
      </ReaderSurfaceFrame>

      {ready ? (
        <Animated.View style={sectionChromeStyle} pointerEvents={inNav ? "auto" : "none"}>
          <ReaderSectionBar
            spineIndex={spineIndex}
            spineCount={spineCount}
            onPrevious={goToPreviousSection}
            onNext={goToNextSection}
          />
        </Animated.View>
      ) : null}

      <ReaderSettingsModal
        visible={settingsOpen && inNav}
        fontSizeTier={tier}
        fontFamily={fontFamily}
        onClose={() => setSettingsOpen(false)}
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
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  quoteError: {
    color: color.light.text.neutral.bold.default,
    paddingHorizontal: space.lg,
    paddingBottom: space.sm,
  },
  status: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: space.lg,
  },
  centered: {
    justifyContent: "center",
    alignItems: "center",
    gap: space.sm,
  },
});