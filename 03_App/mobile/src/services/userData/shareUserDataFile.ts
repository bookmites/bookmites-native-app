import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

import { prepareUserDataExportContent } from "./prepareUserDataExportContent";

export async function shareUserDataFile(): Promise<void> {
  const available = await Sharing.isAvailableAsync();
  if (!available) {
    throw new Error("Sharing is not available on this device.");
  }

  const { json, filename } = await prepareUserDataExportContent();

  const file = new File(Paths.cache, filename);
  try {
    file.write(json);
    await Sharing.shareAsync(file.uri, {
      mimeType: "application/json",
      UTI: "public.json",
      dialogTitle: "Share to an App",
    });
  } finally {
    if (file.exists) {
      file.delete();
    }
  }
}