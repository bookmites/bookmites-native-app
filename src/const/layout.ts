/**
 * Layout tiers: spacing, radius, border, size, type and elevation scales.
 *
 * Components pick a tier (`space.md`, `radius.sm`, `text.body.md`,
 * `elevation.lg`) rather than a number, and nothing here is named after a
 * component. Every value resolves to a primitive in `primitives.ts`; where
 * the old `tokens.ts` disagreed with the primitives, the primitives won.
 */

import {
  borderRadius,
  borderWidth,
  font,
  palette,
  sizing,
  spacing,
} from "./primitives";

/** Padding, margins and gaps. */
export const space = {
  none: spacing[0],
  xs: spacing[1], // 4
  sm: spacing[2], // 8
  md: spacing[4], // 16
  lg: spacing[6], // 24
  xl: spacing[8], // 32
  "2xl": spacing[12], // 48
  "3xl": spacing[16], // 64
} as const;

/** Corner radius. */
export const radius = {
  none: borderRadius.none,
  sm: borderRadius.sm, // 4: book covers, small chips
  md: borderRadius.base, // 8: buttons, cards, surfaces
  lg: borderRadius.lg, // 12
  xl: borderRadius.xl, // 16: sheets
  "2xl": borderRadius["2xl"], // 24
  full: borderRadius.full, // pills and circles
} as const;

/** Stroke width for borders and dividers. */
export const stroke = {
  none: borderWidth[0],
  sm: borderWidth[1],
  md: borderWidth[2],
  lg: borderWidth[4],
} as const;

/** Square sizes for icons, avatars, thumbnails and hit targets. */
export const size = {
  xs: sizing[4], // 16
  sm: sizing[5], // 20
  md: sizing[6], // 24: default icon
  lg: sizing[8], // 32
  xl: sizing[10], // 40
  "2xl": sizing[12], // 48: minimum touch target
  "3xl": sizing[16], // 64
} as const;

/**
 * Font families from the primitives. These fonts are not loaded by the app
 * yet, so `text` below leaves `fontFamily` unset; add it once they are.
 */
export const fontFamily = font.family;

const weight = {
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
} as const satisfies Record<keyof typeof font.weight, string>;

const style = (
  step: keyof typeof font.size,
  fontWeight: (typeof weight)[keyof typeof weight],
) => ({
  fontSize: font.size[step],
  lineHeight: font.lineheight[step],
  fontWeight,
});

/** Text styles. Spread into a `Text` style: `{ ...text.body.md }`. */
export const text = {
  /** Display titles, such as the book title on its detail screen. */
  display: style("4xl", weight.bold), // 34/44
  heading: {
    lg: style("3xl", weight.semibold), // 28/40
    md: style("2xl", weight.semibold), // 24/36
    sm: style("xl", weight.semibold), // 20/32: screen titles
  },
  body: {
    lg: style("lg", weight.regular), // 18/28
    md: style("base", weight.regular), // 16/24: default
    sm: style("sm", weight.regular), // 14/20
  },
  label: {
    md: style("base", weight.medium), // 16/24: buttons, list rows
    sm: style("sm", weight.medium), // 14/20: tabs, chips
  },
  /** Metadata, timestamps and small captions. */
  caption: style("xs", weight.regular), // 12/16
} as const;

/** Shadows, from a resting card to a floating surface. Spread into a style. */
export const elevation = {
  none: {
    shadowColor: palette.grey[900],
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  /** Buttons and cards that sit just above the page. */
  sm: {
    shadowColor: palette.grey[900],
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  /** Raised elements such as a cover lifted out of a bar. */
  md: {
    shadowColor: palette.grey[900],
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 4,
  },
  /** Floating surfaces such as a scaled page card or a sheet. */
  lg: {
    shadowColor: palette.grey[900],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 5,
  },
} as const;

/** Animation durations in milliseconds. */
export const duration = {
  md: 280, // chrome and sheet transitions
} as const;
