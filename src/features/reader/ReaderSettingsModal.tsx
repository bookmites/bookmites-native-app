import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { CardModal } from "@/components/ui/CardModal";
import { space } from "@/const/layout";
import type { ReaderFontFamily, ReaderFontSizeTier } from "@/services";

import { ReaderSettings } from "./ReaderSettings";

type ReaderSettingsModalProps = {
  visible: boolean;
  fontSizeTier: ReaderFontSizeTier;
  fontFamily: ReaderFontFamily;
  onClose: () => void;
  onFontSizeTierChange: (tier: ReaderFontSizeTier) => void;
  onFontFamilyChange: (family: ReaderFontFamily) => void;
};

export function ReaderSettingsModal({
  visible,
  fontSizeTier,
  fontFamily,
  onClose,
  onFontSizeTierChange,
  onFontFamilyChange,
}: ReaderSettingsModalProps) {
  return (
    <CardModal visible={visible} onClose={onClose}>
      <View style={styles.header}>
        <AppText variant="title" style={styles.title}>
          Reader Settings
        </AppText>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close reader settings"
          hitSlop={8}
          style={styles.close}
        >
          <AppText variant="body" style={styles.closeLabel}>
            ×
          </AppText>
        </Pressable>
      </View>
      <ReaderSettings
        fontSizeTier={fontSizeTier}
        fontFamily={fontFamily}
        onFontSizeTierChange={onFontSizeTierChange}
        onFontFamilyChange={onFontFamilyChange}
      />
    </CardModal>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: space.lg,
  },
  title: {
    flex: 1,
    paddingRight: space.md,
  },
  close: {
    paddingHorizontal: space.xs,
  },
  closeLabel: {
    fontSize: 28,
    lineHeight: 28,
    fontWeight: "400",
  },
});