---
paths:
  - "src/**/*.ts"
  - "src/**/*.tsx"
---

# Styles

<!-- Same text as the "Styles" section of AGENTS.md and .cursor/rules/styles.mdc. Change all three together. -->

All styling values come from `src/const/`. Components never hard-code colors, spacing, radii, font sizes, shadows or durations.

- **Colors**: `import { color } from "@/const/color"` and use a semantic role, `color.light.<surface>.<tone>.<emphasis>.<state>`.
  - Pick the surface by what is painted: `text.*` for text, `icon.*` for icons and spinners, `background.*` for fills, `border.*` for outlines.
  - Use the state key (`pressed`, `selected`, `disabled`) for interaction states instead of opacity tricks or ad-hoc colors.
  - Only the `light` theme exists. Always go through the theme index (`color.light`), never a bare role object, so a `dark` theme can slot in later.
  - No hex, `rgb()`/`rgba()` or named colors in components (`"transparent"` is fine).
- **Layout**: `import { space, radius, stroke, size, text, elevation, duration } from "@/const/layout"`.
  - `space.*` for padding, margin and gap. `radius.*` for corners. `stroke.*` for border widths (`StyleSheet.hairlineWidth` is fine). `size.*` for icon, avatar and touch-target dimensions.
  - Text: prefer `<AppText variant=…>`. Otherwise spread a tier: `{ ...text.body.md }`. Don't set `fontSize`, `lineHeight` or `fontWeight` by hand.
  - Shadows: spread `elevation.sm|md|lg`. Don't write `shadow*` or `elevation` numbers by hand.
  - Animation durations: `duration.*`.
- **Primitives**: `@/const/primitives` is the raw palette and scales. Only files in `src/const/` import it.
- **Tiers, not component names**: `src/const/` holds generic tiers (`sm`/`md`/`lg`) and semantic roles only. Never add a token named after a component (no `readerToolbarHeight`, `chapterNavShadow`).
- **Behaviour constants** (gesture distances, scale factors, aspect ratios) aren't styles. Keep them next to the code that uses them, for example `src/services/reader/readerLayoutConstants.ts`.
- **When nothing fits**: don't fall back to a literal. Use the nearest tier, or propose a new tier or role in `src/const/` and say so in your summary.
- **Known exceptions, not to copy**: the `rgba()` values in `CardModal`, `MissingFileBookCover` and `useReaderBookQuotes`, and `borderRadius: 10` in `Button`, `Snackbar` and `DataActionsSheet`, predate these rules.
