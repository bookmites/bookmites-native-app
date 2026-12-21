import { useCallback, useState } from "react";

import {
  hasUserLibraryData,
  importUserDataFromFile,
  isUserDataImportCanceled,
} from "@/services/userData";

const RESTORE_SUCCESS_MESSAGE = "Data restored — re-import your epub files.";

type UseRestoreUserDataOptions = {
  onSuccess?: (message: string) => void;
};

export function useRestoreUserData(options: UseRestoreUserDataOptions = {}) {
  const { onSuccess } = options;
  const [restoring, setRestoring] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [replaceConfirmOpen, setReplaceConfirmOpen] = useState(false);

  const runImport = useCallback(async () => {
    setRestoring(true);
    setError(null);
    try {
      await importUserDataFromFile();
      setReplaceConfirmOpen(false);
      onSuccess?.(RESTORE_SUCCESS_MESSAGE);
    } catch (caught) {
      if (isUserDataImportCanceled(caught)) {
        return;
      }
      const message =
        caught instanceof Error ? caught.message : "Could not import your data.";
      setError(message);
    } finally {
      setRestoring(false);
    }
  }, [onSuccess]);

  const startRestore = useCallback(async () => {
    setError(null);
    const hasData = await hasUserLibraryData();
    if (hasData) {
      setReplaceConfirmOpen(true);
      return;
    }
    await runImport();
  }, [runImport]);

  const confirmReplace = useCallback(() => {
    void runImport();
  }, [runImport]);

  const closeReplaceConfirm = useCallback(() => {
    if (!restoring) {
      setReplaceConfirmOpen(false);
    }
  }, [restoring]);

  return {
    startRestore,
    confirmReplace,
    restoring,
    error,
    clearError: () => setError(null),
    replaceConfirmOpen,
    closeReplaceConfirm,
    restoreWithoutReplaceCheck: runImport,
  };
}