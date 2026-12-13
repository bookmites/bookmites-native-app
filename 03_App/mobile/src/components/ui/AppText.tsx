import type { TextProps } from "react-native";
import { StyleSheet, Text } from "react-native";

import { colors, typography } from "@/design/tokens";

type AppTextVariant = "title" | "body" | "caption" | "uiCaption" | "uiBody1";

type AppTextProps = TextProps & {
  variant?: AppTextVariant;
  muted?: boolean;
  /** Muted caption (tertiary text token). */
  tertiary?: boolean;
};

export function AppText({
  variant = "body",
  muted = false,
  tertiary = false,
  style,
  ...rest
}: AppTextProps) {
  return (
    <Text
      style={[
        styles.base,
        styles[variant],
        muted && styles.muted,
        tertiary && styles.tertiary,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    color: colors.textPrimary,
  },
  title: typography.title,
  body: typography.body,
  caption: typography.caption,
  uiCaption: typography.uiCaption,
  uiBody1: typography.uiBody1,
  muted: {
    color: colors.textSecondary,
  },
  tertiary: {
    color: colors.textTertiary,
  },
});