function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** PRD filename: `bookmites-UserData_YYYYMMDD-HHMMSS.JSON` in local device time. */
export function formatUserDataFilename(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  const h = pad2(date.getHours());
  const min = pad2(date.getMinutes());
  const s = pad2(date.getSeconds());
  return `bookmites-UserData_${y}${m}${d}-${h}${min}${s}.JSON`;
}