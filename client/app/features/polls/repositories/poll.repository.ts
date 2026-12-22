import type { Poll, PollCreate, PollVote } from '../types';

export interface PollRepository {
  getActivePolls(): Promise<Poll[]>;

  getMyPolls(): Promise<Poll[]>;

  getAll(): Promise<Poll[]>;

  getById(pollId: string): Promise<Poll | null>;

  create(poll: PollCreate): Promise<Poll>;

  update(id: string, updates: Partial<Poll>): Promise<Poll>;

  delete(id: string): Promise<void>;

  submitVote({
    pollId,
    optionIds,
    voterId,
  }: {
    pollId: string;
    optionIds: string[];
    voterId?: string;
  }): Promise<PollVote | null>;
}
