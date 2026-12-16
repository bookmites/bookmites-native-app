import { CryptoDigestAlgorithm, digest } from "expo-crypto";
import { File } from "expo-file-system";

import { digestArrayBufferToHexLower } from "./digestHex";

/** SHA-256 of the whole file at `fileUri`, as lowercase hex. */
export async function hashEpubFile(fileUri: string): Promise<string> {
  const bytes = await new File(fileUri).bytes();
  const digestBuffer = await digest(CryptoDigestAlgorithm.SHA256, bytes);
  return digestArrayBufferToHexLower(digestBuffer);
}