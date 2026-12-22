export interface OffsetPage<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface CursorPage<T> {
  items: T[];
  limit: number;
  next_cursor: string | null;
  has_next: boolean;
  has_previous: boolean;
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
