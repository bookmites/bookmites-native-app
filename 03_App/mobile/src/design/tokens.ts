export const colors = {
  background: "#f8f7f4",
  surface: "#ffffff",
  textPrimary: "#1a1a1a",
  textSecondary: "#3c3d47",
  textTertiary: "#70727c",
  accent: "#000000",
  destructive: "#b42318",
  /** Stub cover when no jacket art (nav, lists). */
  bookPlaceholder: "#000000",
  border: "#e2e0da",
  /** Reader chrome `nav` mode: area behind the scaled page card. */
  readerNavShell: "#e4e9ed",
  /** Cool gray shell / chapter nav (same value as readerNavShell). */
  backgroundTertiary: "#e4e9ed",
  /** Chapter nav button border — hue aligned with backgroundTertiary. */
  borderTertiary: "#cdd5dc",
} as const;

export const chapterNavOverscrollMinTopPx = 8;

export const chapterNavSurfaceWidthScaleMin = 0.9;

export const chapterNavButtonShadow = {
  color: "#101828",
  offset: { width: 0, height: 1 },
  opacity: 0.12,
  radius: 3,
  elevation: 2,
} as const;

export const chapterNavButtonBorderRadius = 8;

export const readerNavSurfaceRadius = 8;

export const readerNavSurfaceShadow = {
  color: "#1a1a1a",
  offset: { width: 0, height: 4 },
  opacity: 0.14,
  radius: 12,
  elevation: 5,
} as const;

/** GlobalNav “Last book” cover: fraction of cover height above the bar top edge. */
export const globalNavLastCoverPeekRatio = 0.25;

/** Width of last-book cover relative to its tab slot (centered). */
export const globalNavLastCoverSlotWidthRatio = 0.7;

export const globalNavLastCoverShadow = {
  color: "#1a1a1a",
  offset: { width: 0, height: 3 },
  opacity: 0.18,
  radius: 6,
  elevation: 4,
} as const;

export const bookCoverBorderRadius = 4;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

/** Uniform scale for `ReaderSurface` in reader chrome `nav` mode (visual only; no epub reflow). */
export const readerNavSurfaceScale = 0.8;

export const readerChromeTransitionMs = 280;

/** Horizontal gutter between screen edge and the reader page card (RN px). */
export const readerContentPaddingHorizontal = spacing.lg;

/** Optional in-document vertical `body` padding in the WebView (CSS px). 0 = none. */
export const readerContentPaddingVertical = 0;

export const typography = {
  title: {
    fontSize: 22,
    fontWeight: "600" as const,
    lineHeight: 28,
  },
  body: {
    fontSize: 16,
    fontWeight: "400" as const,
    lineHeight: 24,
  },
  caption: {
    fontSize: 14,
    fontWeight: "400" as const,
    lineHeight: 20,
  },
  /** Figma UI/Caption — chapter nav label line. */
  uiCaption: {
    fontSize: 13,
    fontWeight: "400" as const,
    lineHeight: 16,
  },
  /** Figma UI/Body/Body-1 — chapter title on nav button. */
  uiBody1: {
    fontSize: 17,
    fontWeight: "400" as const,
    lineHeight: 22,
  },
} as const;

/** Pull distance (px) to fully reveal a chapter nav button and fully narrow the sheet. */
export const chapterNavOverscrollRevealPx = 96;

/**
 * Collapsed chrome containers during read → nav animation (`overflow: hidden` on wrapper).
 * Must fit real layout or icons clip — derived from reader toolbar / section bar padding.
 */
export const readerToolbarMaxHeight = spacing.sm * 4 + 24 + spacing.xs;
export const readerSectionBarMaxHeight =
  spacing.sm * 2 + spacing.md * 2 + typography.body.lineHeight + spacing.xs;