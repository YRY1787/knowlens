export class ImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImportError";
  }
}

export function createImportError(message: string): ImportError {
  return new ImportError(message);
}
