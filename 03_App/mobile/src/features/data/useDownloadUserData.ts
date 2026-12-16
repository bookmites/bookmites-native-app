import { useCallback, useState } from "react";

import {
  isUserDataExportCanceled,
  saveUserDataFileLocally,
  shareUserDataFile,
} from "@/services/userData";

type ExportState = "idle" | "exporting";

export function useDownloadUserData() {
  const [chooserOpen, setChooserOpen] = useState(false);
  const [state, setState] = useState<ExportState>("idle");
  const [error, setError] = useState<string | null>(null);

  const openChooser = useCallback(() => {
    setError(null);
    setChooserOpen(true);
  }, []);

  const closeChooser = useCallback(() => {
    if (state !== "exporting") {
      setChooserOpen(false);
    }
  }, [state]);

  const runExport = useCallback(async (action: () => Promise<void>) => {
    setState("exporting");
    setError(null);
    try {
      await action();
      setChooserOpen(false);
    } catch (caught) {
      if (isUserDataExportCanceled(caught)) {
        return;
      }
      const message =
        caught instanceof Error ? caught.message : "Could not download your data.";
      setError(message);
    } finally {
      setState("idle");
    }
  }, []);

  const shareToApp = useCallback(() => {
    void runExport(shareUserDataFile);
  }, [runExport]);

  const saveLocally = useCallback(() => {
    void runExport(saveUserDataFileLocally);
  }, [runExport]);

  return {
    openChooser,
    closeChooser,
    chooserOpen,
    shareToApp,
    saveLocally,
    exporting: state === "exporting",
    error,
    clearError: () => setError(null),
  };
}