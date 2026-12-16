import type { PressableProps } from "react-native";
import { Pressable, StyleSheet } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { colors, spacing, typography } from "@/design/tokens";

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
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  primary: {
    backgroundColor: colors.accent,
  },
  secondary: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
  },
  tertiary: {
    backgroundColor: colors.background,
  },
  danger: {
    backgroundColor: colors.destructive,
  },
  pressed: {
    opacity: 0.88,
  },
  label: {
  },
  labelPrimary: {
    color: colors.surface,
    ...typography.body,
    fontWeight: "600",
  },
  labelSecondary: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: "600",
  },
  labelTertiary: {
    color: colors.textSecondary,
    ...typography.body,
    fontWeight: "600",
  },
  labelDanger: {
    color: colors.surface,
    ...typography.body,
    fontWeight: "600",
  },
});