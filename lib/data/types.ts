export interface ImportRow {
  [key: string]: string;
}

export interface ValidationError {
  row: number;
  field: string;
  reason: string;
}

export interface ImportResult<T> {
  success: boolean;
  imported: number;
  failed: number;
  total: number;
  durationMs: number;
  importedIds: string[];
  errors: ValidationError[];
  data?: T[];
}
