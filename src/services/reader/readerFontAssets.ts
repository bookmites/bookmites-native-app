import { LibreBaskerville_400Regular, LibreBaskerville_700Bold } from "@expo-google-fonts/libre-baskerville";
import { Lexend_400Regular, Lexend_700Bold } from "@expo-google-fonts/lexend";
import { Asset } from "expo-asset";
import { readAsStringAsync } from "expo-file-system/legacy";

// OFL-1.1 — @fontsource/opendyslexic (see node_modules/@fontsource/opendyslexic/LICENSE)
// eslint-disable-next-line @typescript-eslint/no-require-imports
const OpenDyslexic400 = require("@fontsource/opendyslexic/files/opendyslexic-latin-400-normal.woff2");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const OpenDyslexic700 = require("@fontsource/opendyslexic/files/opendyslexic-latin-700-normal.woff2");

let cachedFontFaceCss: string | null = null;
let loadPromise: Promise<string> | null = null;

type FontAssetFormat = "truetype" | "woff2";

async function fontModuleToDataUri(
  moduleId: number,
  format: FontAssetFormat,
): Promise<string> {
  const asset = Asset.fromModule(moduleId);
  await asset.downloadAsync();
  const uri = asset.localUri ?? asset.uri;
  const base64 = await readAsStringAsync(uri, { encoding: "base64" });
  const mime = format === "woff2" ? "font/woff2" : "font/ttf";
  return `data:${mime};base64,${base64}`;
}

function fontFaceRule(
  family: string,
  weight: number,
  dataUri: string,
  format: FontAssetFormat,
): string {
  return `@font-face {
  font-family: '${family}';
  src: url('${dataUri}') format('${format}');
  font-weight: ${String(weight)};
  font-style: normal;
}`;
}

/** Base64 @font-face blocks for reader typefaces (cached). Safe for WebView injection. */
export async function loadReaderFontFaceCss(): Promise<string> {
  if (cachedFontFaceCss) {
    return cachedFontFaceCss;
  }
  if (!loadPromise) {
    loadPromise = (async () => {
      const [lbRegular, lbBold, lexRegular, lexBold, odRegular, odBold] = await Promise.all([
        fontModuleToDataUri(LibreBaskerville_400Regular, "truetype"),
        fontModuleToDataUri(LibreBaskerville_700Bold, "truetype"),
        fontModuleToDataUri(Lexend_400Regular, "truetype"),
        fontModuleToDataUri(Lexend_700Bold, "truetype"),
        fontModuleToDataUri(OpenDyslexic400, "woff2"),
        fontModuleToDataUri(OpenDyslexic700, "woff2"),
      ]);
      const css = [
        fontFaceRule("Libre Baskerville", 400, lbRegular, "truetype"),
        fontFaceRule("Libre Baskerville", 700, lbBold, "truetype"),
        fontFaceRule("Lexend", 400, lexRegular, "truetype"),
        fontFaceRule("Lexend", 700, lexBold, "truetype"),
        fontFaceRule("OpenDyslexic", 400, odRegular, "woff2"),
        fontFaceRule("OpenDyslexic", 700, odBold, "woff2"),
      ].join("\n");
      cachedFontFaceCss = css;
      return css;
    })();
  }
  return loadPromise;
}