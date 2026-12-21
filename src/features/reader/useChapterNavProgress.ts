/* Shared values are mutated via `.value`; latest callbacks live in refs for worklets. */
/* eslint-disable react-hooks/immutability, react-hooks/exhaustive-deps, react-hooks/refs */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Gesture, type ExclusiveGesture } from "react-native-gesture-handler";
import {
  runOnJS,
  useAnimatedReaction,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

import {
  chapterNavOverscrollRevealPx,
  chapterNavOverscrollMinTopPx,
} from "@/services/reader/readerLayoutConstants";

import { applyChapterNavDelta } from "./chapterNavProgressMath";

const BUTTON_HIT_PROGRESS = 0.35;
const TAP_SLOP_PX = 10;
const FLING_MIN_VELOCITY = 180;

export function useChapterNavProgress(options: {
  enabled: boolean;
  previousEnabled: boolean;
  nextEnabled: boolean;
  scrollDocumentBy: (deltaY: number) => void;
  flingDocument: (velocityY: number) => void;
  onPageTap: () => void;
}): {
  topProgress: SharedValue<number>;
  bottomProgress: SharedValue<number>;
  previousInteractive: boolean;
  nextInteractive: boolean;
  captureEdge: boolean;
  sheetHeld: boolean;
  sheetGesture: ExclusiveGesture;
  onScrollEdge: (atTop: boolean, atBottom: boolean) => void;
  resetChapterNavProgress: () => void;
} {
  const { enabled, previousEnabled, nextEnabled, scrollDocumentBy, flingDocument, onPageTap } =
    options;
  const topProgress = useSharedValue(0);
  const bottomProgress = useSharedValue(0);
  const atTop = useSharedValue(true);
  const atBottom = useSharedValue(false);
  const previousOn = useSharedValue(false);
  const nextOn = useSharedValue(false);
  const lastTy = useSharedValue(0);
  const movedDoc = useSharedValue(false);
  const [previousInteractive, setPreviousInteractive] = useState(false);
  const [nextInteractive, setNextInteractive] = useState(false);
  const [sheetHeld, setSheetHeld] = useState(false);
  const [atTopEdge, setAtTopEdge] = useState(true);
  const [atBottomEdge, setAtBottomEdge] = useState(false);

  const scrollRef = useRef(scrollDocumentBy);
  const flingRef = useRef(flingDocument);
  const tapRef = useRef(onPageTap);
  useEffect(() => {
    scrollRef.current = scrollDocumentBy;
    flingRef.current = flingDocument;
    tapRef.current = onPageTap;
  }, [flingDocument, onPageTap, scrollDocumentBy]);

  const scrollJs = useCallback((deltaY: number) => {
    scrollRef.current(deltaY);
  }, []);
  const flingJs = useCallback((velocityY: number) => {
    flingRef.current(velocityY);
  }, []);
  const tapJs = useCallback(() => {
    tapRef.current();
  }, []);

  useEffect(() => {
    previousOn.value = previousEnabled;
  }, [previousEnabled, previousOn]);
  useEffect(() => {
    nextOn.value = nextEnabled;
  }, [nextEnabled, nextOn]);

  useAnimatedReaction(
    () => topProgress.value >= BUTTON_HIT_PROGRESS,
    (hit, previous) => {
      if (hit !== previous) {
        runOnJS(setPreviousInteractive)(hit);
      }
    },
  );
  useAnimatedReaction(
    () => bottomProgress.value >= BUTTON_HIT_PROGRESS,
    (hit, previous) => {
      if (hit !== previous) {
        runOnJS(setNextInteractive)(hit);
      }
    },
  );
  useAnimatedReaction(
    () => topProgress.value > 0.02 || bottomProgress.value > 0.02,
    (held, previous) => {
      if (held !== previous) {
        runOnJS(setSheetHeld)(held);
      }
    },
  );

  const onScrollEdge = useCallback((nextAtTop: boolean, nextAtBottom: boolean) => {
    atTop.value = nextAtTop;
    atBottom.value = nextAtBottom;
    setAtTopEdge(nextAtTop);
    setAtBottomEdge(nextAtBottom);
  }, []);

  const resetChapterNavProgress = useCallback(() => {
    topProgress.value = 0;
    bottomProgress.value = 0;
    atTop.value = true;
    atBottom.value = false;
    setPreviousInteractive(false);
    setNextInteractive(false);
    setSheetHeld(false);
    setAtTopEdge(true);
    setAtBottomEdge(false);
  }, []);

  const sheetGesture = useMemo(() => {
    const tap = Gesture.Tap()
      .enabled(enabled)
      .maxDuration(400)
      .maxDistance(TAP_SLOP_PX)
      .onEnd(() => {
        runOnJS(tapJs)();
      });

    const pan = Gesture.Pan()
      .enabled(enabled)
      .maxPointers(1)
      .activeOffsetY([-TAP_SLOP_PX, TAP_SLOP_PX])
      .activeOffsetX([-TAP_SLOP_PX, TAP_SLOP_PX])
      .onStart(() => {
        lastTy.value = 0;
        movedDoc.value = false;
      })
      .onUpdate((event) => {
        const ty = event.translationY;
        const dty = ty - lastTy.value;
        lastTy.value = ty;
        const beforeTop = topProgress.value;
        const beforeBottom = bottomProgress.value;
        const next = applyChapterNavDelta({
          top: beforeTop,
          bottom: beforeBottom,
          atTop: atTop.value,
          atBottom: atBottom.value,
          previousEnabled: previousOn.value,
          nextEnabled: nextOn.value,
          dty,
          revealPx: chapterNavOverscrollRevealPx,
        });
        topProgress.value = next.top;
        bottomProgress.value = next.bottom;
        if (next.top === beforeTop && next.bottom === beforeBottom && dty !== 0) {
          movedDoc.value = true;
          runOnJS(scrollJs)(-dty);
        }
      })
      .onEnd((event) => {
        const topPx = topProgress.value * chapterNavOverscrollRevealPx;
        if (topPx > 0 && topPx < chapterNavOverscrollMinTopPx) {
          topProgress.value = withTiming(0, { duration: 160 });
        }
        if (movedDoc.value && Math.abs(event.velocityY) >= FLING_MIN_VELOCITY) {
          runOnJS(flingJs)(-event.velocityY);
        }
      });

    return Gesture.Exclusive(tap, pan);
  }, [enabled, tapJs, scrollJs, flingJs]);

  const captureEdge =
    enabled &&
    (sheetHeld || (atTopEdge && previousEnabled) || (atBottomEdge && nextEnabled));

  return {
    topProgress,
    bottomProgress,
    previousInteractive,
    nextInteractive,
    captureEdge,
    sheetHeld,
    sheetGesture,
    onScrollEdge,
    resetChapterNavProgress,
  };
}
