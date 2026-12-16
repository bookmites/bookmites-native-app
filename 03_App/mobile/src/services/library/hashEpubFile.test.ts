import { digestArrayBufferToHexLower } from "./digestHex";

describe("digestArrayBufferToHexLower", () => {
  it("formats bytes as lowercase hex", () => {
    const buffer = new Uint8Array([0x00, 0x0f, 0xff, 0xa1]).buffer;
    expect(digestArrayBufferToHexLower(buffer)).toBe("000fffa1");
  });

  it("produces 64-char SHA-256 length when given 32 bytes", () => {
    const buffer = new Uint8Array(32).fill(0xab).buffer;
    expect(digestArrayBufferToHexLower(buffer)).toHaveLength(64);
    expect(digestArrayBufferToHexLower(buffer)).toBe("ab".repeat(32));
  });
});