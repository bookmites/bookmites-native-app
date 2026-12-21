/**
 * Semantic color roles (formerly "semantic-color.tokens.json").
 *
 * Look up a theme first, then the role. Build components from these roles,
 * never from raw hex values or palette steps:
 *   color.<theme>.<surface>.<tone>.<emphasis>.<state>
 *   theme    light (dark to come)
 *   surface  background | text | icon | border
 *   tone     neutral | brand | accent | info | success | warning | danger | inverse
 *   emphasis subtlest | subtle | bold (| inverse)
 *   state    default | pressed | selected | disabled
 *
 * Each description names the intended use and its measured contrast.
 */

import { palette } from "./primitives";

const light = {
  background: {
    neutral: {
      subtlest: {
        /** Main reading surface and screen background · text.neutral.bold.default on it 16.33:1 */
        default: palette.base.white,
        /** Pressed list rows on the main surface · text.neutral.bold.default on it 15.44:1 */
        pressed: palette.grey[50],
      },
      subtle: {
        /** Cards, sheets and grouped lists · text.neutral.bold.default on it 15.44:1 */
        default: palette.grey[50],
        /** Pressed cards and secondary buttons · text.neutral.bold.default on it 14.34:1 */
        pressed: palette.grey[100],
        /** Disabled secondary buttons and inputs · contrast exempt */
        disabled: palette.grey[100],
      },
      bold: {
        /** Snackbars and tooltips · text.inverse.bold.default on it 12.38:1 */
        default: palette.grey[800],
        /** Pressed snackbar actions · text.inverse.bold.default on it 16.33:1 */
        pressed: palette.grey[900],
      },
    },
    brand: {
      subtlest: {
        /** Brand-tinted sections such as reading goals · text.neutral.bold.default on it 15.06:1 */
        default: palette.teal[50],
      },
      subtle: {
        /** Tonal buttons · text.neutral.bold.default on it 12.77:1 */
        default: palette.teal[100],
        /** Pressed tonal buttons · text.neutral.bold.default on it 8.68:1 */
        pressed: palette.teal[200],
        /** Selected chips, tabs and list rows · text.neutral.bold.default on it 12.77:1 */
        selected: palette.teal[100],
      },
      bold: {
        /** Primary buttons · text.inverse.bold.default on it 5.28:1 */
        default: palette.teal[600],
        /** Pressed primary buttons · text.inverse.bold.default on it 8.68:1 */
        pressed: palette.teal[700],
        /** Toggles and segmented controls when on · text.inverse.bold.default on it 8.68:1 */
        selected: palette.teal[700],
        /** Disabled primary buttons · contrast exempt */
        disabled: palette.grey[200],
      },
    },
    accent: {
      subtle: {
        /** Highlighted passages in the reader · text.neutral.bold.default on it 13.34:1 */
        default: palette.pink[100],
        /** Pressed highlighted passages · text.neutral.bold.default on it 9.46:1 */
        pressed: palette.pink[200],
        /** Highlight being edited or shared · text.neutral.bold.default on it 9.46:1 */
        selected: palette.pink[200],
      },
    },
    info: {
      subtle: {
        /** Info banners · text.neutral.bold.default on it 13.48:1 */
        default: palette.blue[100],
      },
      bold: {
        /** Info badges · text.inverse.bold.default on it 8.65:1 */
        default: palette.blue[700],
      },
    },
    success: {
      subtle: {
        /** Success banners · text.neutral.bold.default on it 14.06:1 */
        default: palette.green[100],
      },
      bold: {
        /** Success badges and toasts · text.inverse.bold.default on it 7.20:1 */
        default: palette.green[700],
      },
    },
    warning: {
      subtle: {
        /** Warning banners · text.neutral.bold.default on it 14.49:1 */
        default: palette.yellow[100],
      },
      bold: {
        /** Bold warning badges and banners · text.warning.inverse on it 8.78:1 */
        default: palette.yellow[500],
      },
    },
    danger: {
      subtle: {
        /** Error banners · text.neutral.bold.default on it 13.55:1 */
        default: palette.red[100],
      },
      bold: {
        /** Destructive buttons · text.inverse.bold.default on it 8.30:1 */
        default: palette.red[700],
        /** Pressed destructive buttons · text.inverse.bold.default on it 15.08:1 */
        pressed: palette.red[900],
        /** Disabled destructive buttons · contrast exempt */
        disabled: palette.grey[200],
      },
    },
  },
  text: {
    neutral: {
      bold: {
        /** Body, reading and heading text · 16.33:1 on main reading bg, 15.44:1 on card bg (min 4.5:1) */
        default: palette.grey[900],
      },
      subtle: {
        /** Secondary text and unselected tab labels · 8.24:1 on main reading bg, 7.78:1 on card bg (min 4.5:1) */
        default: palette.grey[700],
        /** Disabled labels · contrast exempt */
        disabled: palette.grey[400],
      },
      subtlest: {
        /** Placeholders and timestamps only · 3.87:1 on main reading bg, 3.66:1 on card bg (min 3:1) */
        default: palette.grey[500],
      },
    },
    brand: {
      bold: {
        /** Links and text buttons · 8.68:1 on main reading bg, 8.21:1 on card bg (min 4.5:1) */
        default: palette.teal[700],
        /** Pressed links and text buttons · 12.32:1 on main reading bg, 11.65:1 on card bg (min 4.5:1) */
        pressed: palette.teal[800],
        /** Selected tab and chip labels · 8.68:1 on main reading bg, 8.21:1 on card bg (min 4.5:1) */
        selected: palette.teal[700],
      },
    },
    accent: {
      bold: {
        /** Bookmark and saved-passage labels · 7.47:1 on main reading bg, 7.06:1 on card bg (min 4.5:1) */
        default: palette.pink[700],
      },
    },
    info: {
      bold: {
        /** Info messages · 8.65:1 on main reading bg, 8.18:1 on card bg (min 4.5:1) */
        default: palette.blue[700],
      },
    },
    success: {
      bold: {
        /** Success messages · 7.20:1 on main reading bg, 6.81:1 on card bg (min 4.5:1) */
        default: palette.green[700],
      },
    },
    warning: {
      bold: {
        /** Warning messages · 5.12:1 on main reading bg, 4.84:1 on card bg (min 4.5:1) */
        default: palette.yellow[700],
      },
      inverse: {
        /** Text on bold warning backgrounds · 8.78:1 on background.warning.bold (min 4.5:1) */
        default: palette.grey[900],
      },
    },
    danger: {
      bold: {
        /** Error messages and validation text · 8.30:1 on main reading bg, 7.85:1 on card bg (min 4.5:1) */
        default: palette.red[700],
      },
    },
    inverse: {
      bold: {
        /** Text on bold backgrounds · lowest 5.28:1 (on brand.bold.default, min 4.5:1) */
        default: palette.base.white,
      },
    },
  },
  icon: {
    neutral: {
      bold: {
        /** Primary icons such as reader controls · lowest 15.44:1 (on neutral.subtle.default, min 3:1) */
        default: palette.grey[900],
      },
      subtle: {
        /** Secondary icons and unselected tab icons · lowest 5.23:1 (on neutral.subtle.default, min 3:1) */
        default: palette.grey[600],
        /** Disabled icons · contrast exempt */
        disabled: palette.grey[400],
      },
    },
    brand: {
      bold: {
        /** Brand icons and icon buttons · lowest 4.99:1 (on neutral.subtle.default, min 3:1) */
        default: palette.teal[600],
        /** Pressed icon buttons · lowest 8.21:1 (on neutral.subtle.default, min 3:1) */
        pressed: palette.teal[700],
        /** Selected tab icons · lowest 8.21:1 (on neutral.subtle.default, min 3:1) */
        selected: palette.teal[700],
      },
    },
    accent: {
      bold: {
        /** Bookmark and highlight icons · lowest 3.57:1 (on neutral.subtle.default, min 3:1) */
        default: palette.pink[500],
        /** Pressed bookmark and highlight icons · lowest 7.06:1 (on neutral.subtle.default, min 3:1) */
        pressed: palette.pink[700],
      },
    },
    info: {
      bold: {
        /** Info icons · lowest 3.35:1 (on info.subtle.default, min 3:1) */
        default: palette.blue[500],
      },
    },
    success: {
      bold: {
        /** Success icons · lowest 6.20:1 (on success.subtle.default, min 3:1) */
        default: palette.green[700],
      },
    },
    warning: {
      bold: {
        /** Warning icons · lowest 4.54:1 (on warning.subtle.default, min 3:1) */
        default: palette.yellow[700],
      },
      inverse: {
        /** Icons on bold warning backgrounds · 8.78:1 on background.warning.bold (min 3:1) */
        default: palette.grey[900],
      },
    },
    danger: {
      bold: {
        /** Error icons · lowest 6.89:1 (on danger.subtle.default, min 3:1) */
        default: palette.red[700],
      },
    },
    inverse: {
      bold: {
        /** Icons on bold backgrounds · lowest 5.28:1 (on brand.bold.default, min 3:1) */
        default: palette.base.white,
      },
    },
  },
  border: {
    neutral: {
      subtle: {
        /** Dividers and card outlines (decorative) · decorative, no contrast minimum */
        default: palette.grey[200],
        /** Disabled field outlines · contrast exempt */
        disabled: palette.grey[300],
      },
      bold: {
        /** Text field and checkbox outlines · lowest 3.66:1 (on neutral.subtle.default, min 3:1) */
        default: palette.grey[500],
      },
    },
    brand: {
      bold: {
        /** Outlined buttons and focused fields · lowest 4.99:1 (on neutral.subtle.default, min 3:1) */
        default: palette.teal[600],
        /** Selected chip and card outlines · lowest 4.99:1 (on neutral.subtle.default, min 3:1) */
        selected: palette.teal[600],
      },
    },
    accent: {
      bold: {
        /** Highlight and bookmark markers · lowest 3.57:1 (on neutral.subtle.default, min 3:1) */
        default: palette.pink[500],
      },
    },
    info: {
      subtle: {
        /** Info banner outlines (decorative) · decorative, no contrast minimum */
        default: palette.blue[300],
      },
    },
    success: {
      subtle: {
        /** Success banner outlines (decorative) · decorative, no contrast minimum */
        default: palette.green[300],
      },
    },
    warning: {
      subtle: {
        /** Warning banner outlines (decorative) · decorative, no contrast minimum */
        default: palette.yellow[300],
      },
    },
    danger: {
      bold: {
        /** Error field outlines · lowest 7.85:1 (on neutral.subtle.default, min 3:1) */
        default: palette.red[700],
      },
    },
  },
} as const;

/** The shape every theme must match, with `light` as the reference. */
export type ColorTheme = Widen<typeof light>;

/**
 * Color themes, keyed by mode: the root of every color lookup.
 * Only `light` exists so far. A `dark` theme added here must match its shape.
 */
export const color = {
  light,
} as const satisfies Record<string, ColorTheme>;

export type ThemeName = keyof typeof color;

type Widen<T> = {
  readonly [K in keyof T]: T[K] extends string ? string : Widen<T[K]>;
};
