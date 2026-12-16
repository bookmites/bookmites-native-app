/** Lowercase hex string from a digest `ArrayBuffer` (64 chars for SHA-256). */
export function digestArrayBufferToHexLower(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let hex = "";
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i]!.toString(16).padStart(2, "0");
  }
  return hex;
}