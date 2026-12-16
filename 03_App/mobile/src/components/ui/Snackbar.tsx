import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText } from "@/components/ui/AppText";
import { colors, spacing } from "@/design/tokens";

const DEFAULT_DURATION_MS = 4500;

type SnackbarProps = {
  message: string;
  visible: boolean;
  onDismiss: () => void;
  durationMs?: number;
};

/** Simple bottom snackbar; reuse for transient success/error messages. */
export function Snackbar({
  message,
  visible,
  onDismiss,
  durationMs = DEFAULT_DURATION_MS,
}: SnackbarProps) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!visible) {
      return;
    }
    const timer = setTimeout(onDismiss, durationMs);
    return () => clearTimeout(timer);
  }, [visible, durationMs, onDismiss]);

  if (!visible) {
    return null;
  }

  return (
    <View pointerEvents="box-none" style={[styles.host, { bottom: insets.bottom + spacing.md }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={message}
        onPress={onDismiss}
        style={({ pressed }) => [styles.bar, pressed && styles.barPressed]}
      >
        <AppText variant="body" style={styles.text}>
          {message}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 100,
  },
  bar: {
    backgroundColor: colors.textPrimary,
    borderRadius: 10,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  barPressed: {
    opacity: 0.92,
  },
  text: {
    color: colors.surface,
    textAlign: "center",
  },
});