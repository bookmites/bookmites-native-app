import { useCallback, useEffect, useMemo, useState } from "react";

import {
  getReaderFontFamily,
  getReaderFontSizeTier,
  setReaderFontFamily,
  setReaderFontSizeTier,
} from "@/db/readerSettings";

import { loadReaderFontFaceCss } from "./readerFontAssets";
import {
  DEFAULT_READER_FONT_FAMILY,
  buildReaderCss,
  isReaderFontFamily,
  type ReaderFontFamily,
} from "./readerFontFamily";
import {
  DEFAULT_READER_FONT_SIZE_TIER,
  isReaderFontSizeTier,
  type ReaderFontSizeTier,
} from "./readerFontSizeTier";

export function useReaderSettings() {
  const [tier, setTierState] = useState<ReaderFontSizeTier>(DEFAULT_READER_FONT_SIZE_TIER);
  const [fontFamily, setFontFamilyState] = useState<ReaderFontFamily>(DEFAULT_READER_FONT_FAMILY);
  const [fontFaceCss, setFontFaceCss] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    void Promise.all([getReaderFontSizeTier(), getReaderFontFamily(), loadReaderFontFaceCss()])
      .then(([storedTier, storedFamily, faces]) => {
        if (cancelled) {
          return;
        }
        setTierState(isReaderFontSizeTier(storedTier) ? storedTier : DEFAULT_READER_FONT_SIZE_TIER);
        setFontFamilyState(
          isReaderFontFamily(storedFamily) ? storedFamily : DEFAULT_READER_FONT_FAMILY,
        );
        setFontFaceCss(faces);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const setTier = useCallback(async (next: ReaderFontSizeTier) => {
    setTierState(next);
    await setReaderFontSizeTier(next);
  }, []);

  const setFontFamily = useCallback(async (next: ReaderFontFamily) => {
    setFontFamilyState(next);
    await setReaderFontFamily(next);
  }, []);

  const css = useMemo(
    () => (fontFaceCss ? buildReaderCss(tier, fontFamily, fontFaceCss) : ""),
    [tier, fontFamily, fontFaceCss],
  );

  return { tier, setTier, fontFamily, setFontFamily, css, loading };
}

/** @deprecated Use `useReaderSettings` */
export const useReaderFontSize = useReaderSettings;