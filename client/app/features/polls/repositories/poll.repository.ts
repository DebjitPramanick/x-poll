import { CursorPage, OffsetPage } from '@/types';
import type { Poll, PollCreate, PollVote } from '../types';

export interface PollRepository {
  getAll(): Promise<Poll[]>;

  getActivePolls(): Promise<CursorPage<Poll>>;

  getMyPolls(): Promise<OffsetPage<Poll>>;

  getById(pollId: string): Promise<Poll>;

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
  }): Promise<PollVote>;

  getVotesForPoll(pollId: string): Promise<CursorPage<PollVote>>;
}
