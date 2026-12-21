import type { PressableProps } from "react-native";
import { Pressable, StyleSheet } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { color } from "@/const/color";
import { space, radius, text } from "@/const/layout";

type SelectButtonProps = PressableProps & {
  label: string;
  selected?: boolean;
};

export function SelectButton({ label, selected = false, style, ...rest }: SelectButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={(state) => [
        styles.base,
        selected ? styles.selected : styles.unselected,
        state.pressed && styles.pressed,
        typeof style === "function" ? style(state) : style,
      ]}
      {...rest}
    >
      <AppText
        variant="caption"
        style={[styles.label, selected ? styles.labelSelected : styles.labelUnselected]}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    minWidth: 52,
    alignItems: "center",
  },
  selected: {
    backgroundColor: color.light.background.brand.bold.selected,
    borderColor: color.light.border.brand.bold.selected,
  },
  unselected: {
    backgroundColor: color.light.background.neutral.subtlest.default,
    borderColor: color.light.border.neutral.subtle.default,
  },
  pressed: {
    opacity: 0.9,
  },
  label: {
    fontWeight: text.body.md.fontWeight,
  },
  labelSelected: {
    color: color.light.text.inverse.bold.default,
    fontWeight: "600",
  },
  labelUnselected: {
    color: color.light.text.neutral.bold.default,
  },
});