import { APIError } from '@/types';

export class HTTPError extends Error {
  public readonly code: string;
  public readonly statusCode?: number;
  public readonly details?: unknown;

  constructor({ code, message, statusCode, details }: APIError) {
    super(message);

    this.name = 'HTTPError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;

    Object.setPrototypeOf(this, new.target.prototype);
  }
}
