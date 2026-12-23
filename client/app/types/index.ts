export interface OffsetPage<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface CursorPage<T> {
  items: T[];
  limit: number;
  nextCursor: string | null;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface APIError {
  code: string;
  message: string;
  statusCode: number;
  details?: Record<string, unknown> | unknown[];
}

export type APIResponse<T> =
  | {
      data: T;
      message?: string;
      error: null;
    }
  | {
      data: null;
      message?: string;
      error: APIError;
    };

export interface AppErrorOptions {
  code: string;
  message: string;
  statusCode?: number;
  details?: unknown;
}
