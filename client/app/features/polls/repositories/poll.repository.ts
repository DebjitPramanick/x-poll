import type { Poll } from '../types';

export interface PollRepository {
  getAll(): Promise<Poll[]>;

  getById(id: string): Promise<Poll | null>;

  create(poll: Poll): Promise<Poll>;

  update(id: string, updates: Partial<Poll>): Promise<Poll>;

  delete(id: string): Promise<void>;
}
