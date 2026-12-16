import { useCallback, useEffect, useState } from "react";

import { loadUserDataTables, type UserDataTableRows } from "@/services/userData";

export type StoredDataDump = UserDataTableRows;

export function useStoredData() {
  const [data, setData] = useState<StoredDataDump | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await loadUserDataTables());
    } catch {
      setError("Could not load stored data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, loading, error, reload };
}