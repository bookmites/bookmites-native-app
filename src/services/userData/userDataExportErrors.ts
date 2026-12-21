export class UserDataExportCanceledError extends Error {
  constructor() {
    super("Export canceled");
    this.name = "UserDataExportCanceledError";
  }
}

export function isUserDataExportCanceled(error: unknown): boolean {
  return error instanceof UserDataExportCanceledError;
}