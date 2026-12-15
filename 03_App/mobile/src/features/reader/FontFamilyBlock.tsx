import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { SelectButtonRow } from "@/components/ui/selectbutton";
import { spacing } from "@/design/tokens";
import {
  READER_FONT_FAMILIES,
  READER_FONT_FAMILY_LABELS,
  type ReaderFontFamily,
} from "@/services";

type FontFamilyBlockProps = {
  fontFamily: ReaderFontFamily;
  onFontFamilyChange: (family: ReaderFontFamily) => void;
};

const OPTIONS = READER_FONT_FAMILIES.map((value) => ({
  value,
  label: READER_FONT_FAMILY_LABELS[value],
}));

export function FontFamilyBlock({ fontFamily, onFontFamilyChange }: FontFamilyBlockProps) {
  return (
    <View style={styles.block}>
      <AppText variant="body" style={styles.label}>
        Font
      </AppText>
      <SelectButtonRow
        options={OPTIONS}
        selectionMode="single"
        selectedValues={[fontFamily]}
        onSelectionChange={(values) => {
          const next = values[0];
          if (next && values.length === 1) {
            onFontFamilyChange(next as ReaderFontFamily);
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: spacing.md,
  },
  label: {
    fontWeight: "600",
  },
});