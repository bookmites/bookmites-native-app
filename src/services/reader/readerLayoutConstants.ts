/**
 * Reader behaviour constants: gesture distances and transform ratios shared by
 * the reader surface and its chrome. These describe how the reader moves, not
 * how it is styled, so they live here rather than in `@/const/layout`.
 */

import { space } from "@/const/layout";

/** Pull distance (px) to fully reveal a chapter nav button and fully narrow the sheet. */
export const chapterNavOverscrollRevealPx = 96;

/** Smallest non-zero top reveal (px) before a pull snaps back. */
export const chapterNavOverscrollMinTopPx = 8;

/** Narrowest scale of the page card while a chapter nav button is revealed. */
export const chapterNavSurfaceWidthScaleMin = 0.9;

/** Uniform scale for `ReaderSurface` in reader chrome `nav` mode (visual only; no epub reflow). */
export const readerNavSurfaceScale = 0.8;

/** Horizontal gutter between screen edge and the reader page card (RN px). */
export const readerContentPaddingHorizontal = space.lg;

/** Optional in-document vertical `body` padding in the WebView (CSS px). 0 = none. */
export const readerContentPaddingVertical = 0;
