import type { Poll, PollCreate, PollOption } from '../types';

export interface PollRepository {
  getAll(): Promise<Poll[]>;

  getById(id: string): Promise<Poll | null>;

  getOptions(id: string): Promise<PollOption[] | null>;

  create(poll: PollCreate): Promise<Poll>;

  update(id: string, updates: Partial<Poll>): Promise<Poll>;

  delete(id: string): Promise<void>;
}
