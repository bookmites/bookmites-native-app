export class UserDataImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UserDataImportError";
  }
}

export class UserDataImportCanceledError extends Error {
  constructor() {
    super("Import canceled");
    this.name = "UserDataImportCanceledError";
  }
}

export function isUserDataImportCanceled(error: unknown): boolean {
  return error instanceof UserDataImportCanceledError;
}

export function isUserDataImportError(error: unknown): error is UserDataImportError {
  return error instanceof UserDataImportError;
}