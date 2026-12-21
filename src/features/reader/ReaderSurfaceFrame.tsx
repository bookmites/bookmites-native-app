import type { ReactNode } from "react";
import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { GestureDetector, type ExclusiveGesture } from "react-native-gesture-handler";
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  type SharedValue,
} from "react-native-reanimated";

import { color } from "@/const/color";
import { space, radius, elevation } from "@/const/layout";
import {
  chapterNavOverscrollRevealPx,
  chapterNavSurfaceWidthScaleMin,
  readerNavSurfaceScale,
} from "@/services/reader/readerLayoutConstants";

type ReaderSurfaceFrameProps = {
  progress: SharedValue<number>;
  topProgress: SharedValue<number>;
  bottomProgress: SharedValue<number>;
  previousButton?: ReactNode;
  nextButton?: ReactNode;
  previousInteractive?: boolean;
  nextInteractive?: boolean;
  sheetGesture?: ExclusiveGesture;
  captureEdge?: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

export function ReaderSurfaceFrame({
  progress,
  topProgress,
  bottomProgress,
  previousButton,
  nextButton,
  previousInteractive = false,
  nextInteractive = false,
  sheetGesture,
  captureEdge = false,
  style,
  children,
}: ReaderSurfaceFrameProps) {
  const shellStyle = useAnimatedStyle(() => {
    const chapter = Math.max(topProgress.value, bottomProgress.value);
    const readShell = interpolateColor(
      chapter,
      [0, 1],
      [color.light.background.neutral.subtlest.default, color.light.background.neutral.subtle.default],
    );
    return {
      backgroundColor: interpolateColor(progress.value, [0, 1], [readShell, color.light.background.neutral.subtle.default]),
    };
  });

  const cardStyle = useAnimatedStyle(() => {
    const top = topProgress.value;
    const bottom = bottomProgress.value;
    const chapter = Math.max(top, bottom);
    const navScale = interpolate(progress.value, [0, 1], [1, readerNavSurfaceScale]);
    const chapterScale = interpolate(chapter, [0, 1], [1, chapterNavSurfaceWidthScaleMin]);
    const travel = chapterNavOverscrollRevealPx;
    return {
      transform: [
        { translateY: top * travel - bottom * travel },
        { scale: navScale * chapterScale },
      ],
      borderRadius: interpolate(
        Math.max(progress.value, chapter),
        [0, 1],
        [0, radius.md],
      ),
      shadowOpacity: interpolate(progress.value, [0, 1], [0, elevation.lg.shadowOpacity]),
      elevation: interpolate(progress.value, [0, 1], [0, elevation.lg.elevation]),
    };
  });

  const previousStyle = useAnimatedStyle(() => ({
    opacity: interpolate(topProgress.value, [0, 0.12, 1], [0, 1, 1]),
    transform: [
      { translateY: interpolate(topProgress.value, [0, 1], [-chapterNavOverscrollRevealPx, 0]) },
    ],
  }));

  const nextStyle = useAnimatedStyle(() => ({
    opacity: interpolate(bottomProgress.value, [0, 0.12, 1], [0, 1, 1]),
    transform: [
      { translateY: interpolate(bottomProgress.value, [0, 1], [chapterNavOverscrollRevealPx, 0]) },
    ],
  }));

  return (
    <Animated.View style={[styles.shell, style, shellStyle]}>
      {previousButton ? (
        <Animated.View
          pointerEvents={previousInteractive ? "auto" : "none"}
          style={[styles.previousSlot, previousStyle]}
        >
          {previousButton}
        </Animated.View>
      ) : null}
      <Animated.View style={styles.cardHost}>
        <Animated.View style={[styles.card, cardStyle]}>{children}</Animated.View>
        {sheetGesture ? (
          <GestureDetector gesture={sheetGesture}>
            <Animated.View
              collapsable={false}
              pointerEvents={captureEdge ? "auto" : "none"}
              style={styles.edgeCapture}
            />
          </GestureDetector>
        ) : null}
      </Animated.View>
      {nextButton ? (
        <Animated.View
          pointerEvents={nextInteractive ? "auto" : "none"}
          style={[styles.nextSlot, nextStyle]}
        >
          {nextButton}
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  cardHost: {
    flex: 1,
    alignSelf: "stretch",
    zIndex: 1,
    position: "relative",
  },
  edgeCapture: {
    ...StyleSheet.absoluteFill,
    zIndex: 3,
  },
  card: {
    flex: 1,
    overflow: "hidden",
    backgroundColor: color.light.background.neutral.subtlest.default,
    shadowColor: elevation.lg.shadowColor,
    shadowOffset: elevation.lg.shadowOffset,
    shadowRadius: elevation.lg.shadowRadius,
  },
  previousSlot: {
    position: "absolute",
    top: space.sm,
    left: 0,
    right: 0,
    zIndex: 2,
  },
  nextSlot: {
    position: "absolute",
    bottom: space.sm,
    left: 0,
    right: 0,
    zIndex: 2,
  },
});