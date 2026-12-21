import Constants from "expo-constants";

export function getAppVersionForExport(): string {
  const version = Constants.expoConfig?.version;
  return typeof version === "string" && version.length > 0 ? version : "unknown";
}