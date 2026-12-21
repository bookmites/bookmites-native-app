import type { PressableProps } from "react-native";
import { Pressable, StyleSheet } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { color } from "@/const/color";
import { space, text } from "@/const/layout";

type ButtonProps = PressableProps & {
  label: string;
  variant?: "primary" | "secondary" | "tertiary" | "danger";
};

export function Button({ label, variant = "primary", style, ...rest }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      style={(state) => [
        styles.base,
        variant === "primary"
          ? styles.primary
          : variant === "secondary"
            ? styles.secondary
            : variant === "danger"
              ? styles.danger
              : styles.tertiary,
        state.pressed && styles.pressed,
        typeof style === "function" ? style(state) : style,
      ]}
      {...rest}
    >
      <AppText
        style={[
          styles.label,
          variant === "primary"
            ? styles.labelPrimary
            : variant === "secondary"
              ? styles.labelSecondary
              : variant === "danger"
                ? styles.labelDanger
                : styles.labelTertiary,
        ]}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    borderRadius: 10,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  primary: {
    backgroundColor: color.light.background.brand.bold.default,
  },
  secondary: {
    backgroundColor: color.light.background.neutral.subtlest.default,
    borderColor: color.light.border.neutral.subtle.default,
    borderWidth: 1,
  },
  tertiary: {
    backgroundColor: color.light.background.neutral.subtlest.default,
  },
  danger: {
    backgroundColor: color.light.background.danger.bold.default,
  },
  pressed: {
    opacity: 0.88,
  },
  label: {
  },
  labelPrimary: {
    color: color.light.text.inverse.bold.default,
    ...text.label.md,
  },
  labelSecondary: {
    color: color.light.text.neutral.bold.default,
    ...text.label.md,
  },
  labelTertiary: {
    color: color.light.text.neutral.subtle.default,
    ...text.label.md,
  },
  labelDanger: {
    color: color.light.text.inverse.bold.default,
    ...text.label.md,
  },
});