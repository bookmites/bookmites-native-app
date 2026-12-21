import { useCallback, useState } from "react";

export function useSnackbar() {
  const [message, setMessage] = useState<string | null>(null);

  const show = useCallback((nextMessage: string) => {
    setMessage(nextMessage);
  }, []);

  const dismiss = useCallback(() => {
    setMessage(null);
  }, []);

  return {
    snackbarMessage: message,
    snackbarVisible: message !== null,
    showSnackbar: show,
    dismissSnackbar: dismiss,
  };
}