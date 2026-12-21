import { useCallback, useState } from "react";

import { deleteAllUserData } from "@/services/userData";

type DeleteState = "idle" | "deleting";

export function useDeleteUserData(onSuccess?: () => void) {
  const [state, setState] = useState<DeleteState>("idle");
  const [error, setError] = useState<string | null>(null);

  const confirmDelete = useCallback(async () => {
    setState("deleting");
    setError(null);
    try {
      await deleteAllUserData();
      onSuccess?.();
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Could not delete your data.";
      setError(message);
    } finally {
      setState("idle");
    }
  }, [onSuccess]);

  return {
    confirmDelete,
    deleting: state === "deleting",
    error,
    clearError: () => setError(null),
  };
}