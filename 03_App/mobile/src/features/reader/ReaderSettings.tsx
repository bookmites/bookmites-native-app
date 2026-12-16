import { StyleSheet, View } from "react-native";

import { spacing } from "@/design/tokens";
import type { ReaderFontFamily, ReaderFontSizeTier } from "@/services";

import { FontFamilyBlock } from "./FontFamilyBlock";
import { TextSizeBlock } from "./TextSizeBlock";

type ReaderSettingsProps = {
  fontSizeTier: ReaderFontSizeTier;
  fontFamily: ReaderFontFamily;
  onFontSizeTierChange: (tier: ReaderFontSizeTier) => void;
  onFontFamilyChange: (family: ReaderFontFamily) => void;
};

export function ReaderSettings({
  fontSizeTier,
  fontFamily,
  onFontSizeTierChange,
  onFontFamilyChange,
}: ReaderSettingsProps) {
  return (
    <View style={styles.root}>
      <FontFamilyBlock fontFamily={fontFamily} onFontFamilyChange={onFontFamilyChange} />
      <TextSizeBlock tier={fontSizeTier} onTierChange={onFontSizeTierChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: spacing.lg,
  },
});