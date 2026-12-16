import { formatUserDataFilename } from "./formatUserDataFilename";

describe("formatUserDataFilename", () => {
  it("uses local YYYYMMDD-HHMMSS and uppercase .JSON", () => {
    const date = new Date(2026, 2, 5, 9, 8, 7);
    expect(formatUserDataFilename(date)).toBe("bookmites-UserData_20260305-090807.JSON");
  });
});