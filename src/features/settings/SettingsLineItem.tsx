import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { color } from "@/const/color";
import { space } from "@/const/layout";

type SettingsLineItemProps = {
  title: string;
  description: string;
  onPress: () => void;
};

export function SettingsLineItem({ title, description, onPress }: SettingsLineItemProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={(state) => [styles.row, state.pressed && styles.pressed]}
    >
      <View style={styles.textBlock}>
        <AppText variant="body">{title}</AppText>
        <AppText variant="caption" muted>
          {description}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    borderBottomColor: color.light.border.neutral.subtle.default,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: space.md,
  },
  pressed: {
    opacity: 0.88,
  },
  textBlock: {
    gap: space.xs,
  },
});