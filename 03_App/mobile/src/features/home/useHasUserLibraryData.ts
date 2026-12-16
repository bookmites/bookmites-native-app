import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { hasUserLibraryData } from "@/services/userData";

export function useHasUserLibraryData() {
  const [hasData, setHasData] = useState(true);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setHasData(await hasUserLibraryData());
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  return { hasUserLibraryData: hasData, loading, refresh };
}