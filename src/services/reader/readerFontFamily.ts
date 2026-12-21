import { color } from "@/const/color";

import type { ReaderFontSizeTier } from "./readerFontSizeTier";
import { readerFontSizePx } from "./readerFontSizeTier";

export const READER_FONT_FAMILIES = [
  "libre_baskerville",
  "lexend",
  "opendyslexic",
] as const;

export type ReaderFontFamily = (typeof READER_FONT_FAMILIES)[number];

export const DEFAULT_READER_FONT_FAMILY: ReaderFontFamily = "libre_baskerville";

export const READER_FONT_FAMILY_LABELS: Record<ReaderFontFamily, string> = {
  libre_baskerville: "Libre Baskerville",
  lexend: "Lexend",
  opendyslexic: "OpenDyslexic",
};

const READER_FONT_FAMILY_STACK: Record<ReaderFontFamily, string> = {
  libre_baskerville: "'Libre Baskerville', Georgia, 'Times New Roman', serif",
  lexend: "'Lexend', system-ui, -apple-system, sans-serif",
  opendyslexic: "'OpenDyslexic', sans-serif",
};

export function isReaderFontFamily(value: string): value is ReaderFontFamily {
  return (READER_FONT_FAMILIES as readonly string[]).includes(value);
}

/** Reader stylesheet injected into every spine document. */
export function buildReaderCss(
  tier: ReaderFontSizeTier,
  fontFamily: ReaderFontFamily,
  fontFaceCss: string,
): string {
  const stack = READER_FONT_FAMILY_STACK[fontFamily];
  return `
${fontFaceCss}
html {
  font-size: ${readerFontSizePx(tier)}px !important;
  background-color: ${color.light.background.neutral.subtlest.default} !important;
}
body {
  font-family: ${stack} !important;
  font-size: 1rem !important;
  line-height: 1.6;
  color: ${color.light.text.neutral.bold.default};
  background-color: transparent !important;
  overflow-wrap: break-word;
}
img, svg, video {
  max-width: 100%;
  height: auto;
}
`;
}