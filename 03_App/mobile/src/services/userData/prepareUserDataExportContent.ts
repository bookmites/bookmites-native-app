import { buildUserDataExport } from "./buildUserDataExport";
import { formatUserDataFilename } from "./formatUserDataFilename";
import { loadUserDataTables } from "./loadUserDataTables";

export type UserDataExportContent = {
  json: string;
  filename: string;
};

export async function prepareUserDataExportContent(): Promise<UserDataExportContent> {
  const rows = await loadUserDataTables();
  const payload = buildUserDataExport(rows);
  return {
    json: JSON.stringify(payload, null, 2),
    filename: formatUserDataFilename(),
  };
}