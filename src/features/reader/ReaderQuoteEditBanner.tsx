import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { space } from "@/const/layout";

type ReaderQuoteEditBannerProps = {
  onCancel: () => void;
};

export function ReaderQuoteEditBanner({ onCancel }: ReaderQuoteEditBannerProps) {
  return (
    <View style={styles.banner}>
      <AppText variant="caption" style={styles.bannerText}>
        Select the passage you want, then tap Highlight to update this quote.
      </AppText>
      <Button label="Cancel" variant="secondary" onPress={onCancel} style={styles.bannerButton} />
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingBottom: space.sm,
  },
  bannerText: {
    flex: 1,
  },
  bannerButton: {
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
  },
});