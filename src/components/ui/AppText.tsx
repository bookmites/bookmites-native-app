import type { TextProps } from "react-native";
import { StyleSheet, Text } from "react-native";

import { color } from "@/const/color";
import { text } from "@/const/layout";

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
    color: color.light.text.neutral.bold.default,
  },
  title: text.heading.sm,
  body: text.body.md,
  caption: text.body.sm,
  uiCaption: text.caption,
  uiBody1: text.body.lg,
  muted: {
    color: color.light.text.neutral.subtle.default,
  },
  tertiary: {
    color: color.light.text.neutral.subtlest.default,
  },
});