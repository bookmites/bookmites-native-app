/**
 * Primitive design tokens: the raw values every other style definition is
 * built from. Source of truth (formerly the Figma export "Primitives DS.tokens.json").
 *
 * Components should not import from here directly. Use the semantic roles in
 * `color.ts` and the tiers in `layout.ts`; reach for a primitive only when
 * no role or tier fits, and consider adding one instead.
 *
 * Color descriptions give contrast against white and teal-900.
 */

export const palette = {
  base: {
    /** 1:1 on white, 15.01:1 on teal-900 */
    white: "#FFFFFF",
  },
  grey: {
    /** 1.06:1 on white, 14.19:1 on teal-900 */
    "50": "#F6F9FA",
    /** 1.14:1 on white, 13.18:1 on teal-900 */
    "100": "#ECF1F3",
    /** 1.34:1 on white, 11.24:1 on teal-900 */
    "200": "#D9E0E3",
    /** 1.67:1 on white, 8.99:1 on teal-900 */
    "300": "#C0CACE",
    /** 2.62:1 on white, 5.72:1 on teal-900 */
    "400": "#95A2A7",
    /** 3.87:1 on white, 3.88:1 on teal-900 */
    "500": "#75848A",
    /** 5.54:1 on white, 2.71:1 on teal-900 */
    "600": "#5C6B70",
    /** 8.24:1 on white, 1.82:1 on teal-900 */
    "700": "#435156",
    /** 12.38:1 on white, 1.21:1 on teal-900 */
    "800": "#2C363A",
    /** 16.33:1 on white, 1.09:1 on teal-900 */
    "900": "#1A2123",
  },
  teal: {
    /** 1.08:1 on white, 13.84:1 on teal-900 */
    "50": "#ECF8F9",
    /** 1.28:1 on white, 11.74:1 on teal-900 */
    "100": "#CCE9EB",
    /** 1.88:1 on white, 7.98:1 on teal-900 */
    "200": "#8DC7CB",
    /** 2.21:1 on white, 6.80:1 on teal-900 */
    "300": "#6DBBC0",
    /** 2.50:1 on white, 6.01:1 on teal-900 */
    "400": "#50B2B9",
    /** 2.95:1 on white, 5.09:1 on teal-900 */
    "500": "#40A4AB",
    /** 5.28:1 on white, 2.84:1 on teal-900 */
    "600": "#2A7584",
    /** 8.68:1 on white, 1.73:1 on teal-900 */
    "700": "#215162",
    /** 12.32:1 on white, 1.22:1 on teal-900 */
    "800": "#133947",
    /** 15.01:1 on white, 1.00:1 on teal-900 */
    "900": "#0F2A33",
  },
  pink: {
    /** 1.09:1 on white, 13.79:1 on teal-900 */
    "50": "#FCF3F6",
    /** 1.22:1 on white, 12.26:1 on teal-900 */
    "100": "#F8E3E9",
    /** 1.73:1 on white, 8.69:1 on teal-900 */
    "200": "#ECB7C7",
    /** 2.02:1 on white, 7.44:1 on teal-900 */
    "300": "#E3A6B8",
    /** 3.77:1 on white, 3.98:1 on teal-900 */
    "500": "#BF6983",
    /** 7.47:1 on white, 2.01:1 on teal-900 */
    "700": "#824054",
    /** 13.86:1 on white, 1.08:1 on teal-900 */
    "900": "#43232C",
  },
  blue: {
    /** 1.21:1 on white, 12.39:1 on teal-900 */
    "100": "#DEEBF7",
    /** 1.95:1 on white, 7.71:1 on teal-900 */
    "300": "#98BEE1",
    /** 4.06:1 on white, 3.70:1 on teal-900 */
    "500": "#3B82C4",
    /** 8.65:1 on white, 1.73:1 on teal-900 */
    "700": "#204E79",
    /** 14.69:1 on white, 1.02:1 on teal-900 */
    "900": "#102A41",
  },
  red: {
    /** 1.21:1 on white, 12.45:1 on teal-900 */
    "100": "#FAE5E7",
    /** 2.02:1 on white, 7.43:1 on teal-900 */
    "300": "#EAA4AB",
    /** 4.27:1 on white, 3.52:1 on teal-900 */
    "500": "#D14D5B",
    /** 8.30:1 on white, 1.81:1 on teal-900 */
    "700": "#8C2C36",
    /** 15.08:1 on white, 1.00:1 on teal-900 */
    "900": "#45171C",
  },
  yellow: {
    /** 1.13:1 on white, 13.32:1 on teal-900 */
    "100": "#FDF0D8",
    /** 1.44:1 on white, 10.43:1 on teal-900 */
    "300": "#F8D28C",
    /** 1.86:1 on white, 8.07:1 on teal-900 */
    "500": "#F2B33D",
    /** 5.12:1 on white, 2.93:1 on teal-900 */
    "700": "#9C601C",
    /** 12.37:1 on white, 1.21:1 on teal-900 */
    "900": "#4B2E11",
  },
  green: {
    /** 1.16:1 on white, 12.91:1 on teal-900 */
    "100": "#DDF3E9",
    /** 1.72:1 on white, 8.72:1 on teal-900 */
    "300": "#92D3B5",
    /** 3.38:1 on white, 4.44:1 on teal-900 */
    "500": "#2E9E6A",
    /** 7.20:1 on white, 2.08:1 on teal-900 */
    "700": "#1D6342",
    /** 13.84:1 on white, 1.08:1 on teal-900 */
    "900": "#0F3322",
  },
} as const;

export const font = {
  family: {
    heading: "Atkinson Hyperlegible Next",
    body: "Inter",
  },
  weight: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  size: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    "2xl": 24,
    "3xl": 28,
    "4xl": 34,
  },
  lineheight: {
    xs: 16,
    sm: 20,
    base: 24,
    lg: 28,
    xl: 32,
    "2xl": 36,
    "3xl": 40,
    "4xl": 44,
  },
} as const;

export const spacing = {
  "0": 0,
  "1": 4,
  "2": 8,
  "3": 12,
  "4": 16,
  "5": 20,
  "6": 24,
  "8": 32,
  "10": 40,
  "12": 48,
  "16": 64,
} as const;

export const borderRadius = {
  none: 0,
  sm: 4,
  base: 8,
  lg: 12,
  xl: 16,
  "2xl": 24,
  full: 9999,
} as const;

export const borderWidth = {
  "0": 0,
  "1": 1,
  "2": 2,
  "4": 4,
} as const;

/** Opacity in percent (0–100), as exported from Figma. Divide by 100 for React Native. */
export const opacity = {
  "0": 0,
  "10": 10,
  "20": 20,
  "40": 40,
  "60": 60,
  "80": 80,
  "100": 100,
} as const;

export const sizing = {
  "4": 16,
  "5": 20,
  "6": 24,
  "8": 32,
  "10": 40,
  "12": 48,
  "14": 56,
  "16": 64,
  "20": 80,
} as const;
