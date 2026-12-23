import { CursorPage, OffsetPage } from '@/types';
import type {
  FeedPoll,
  MyPollsStats,
  Poll,
  PollCreate,
  PollVote,
  PollVotesStats,
  PollWithOptions,
} from '../types';

export interface PollRepository {
  getAll(options?: RequestInit): Promise<Poll[]>;

  getActivePolls(
    cursor?: string,
    options?: RequestInit,
  ): Promise<CursorPage<FeedPoll>>;

  getMyPolls(page: number, options?: RequestInit): Promise<OffsetPage<Poll>>;

  getMyPollsStats(options?: RequestInit): Promise<MyPollsStats>;

  getById(pollId: string, options?: RequestInit): Promise<PollWithOptions>;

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

  getVotesForPoll(
    pollId: string,
    options?: RequestInit,
  ): Promise<CursorPage<PollVote>>;

  getVotesStatsForPoll(
    pollId: string,
    options?: RequestInit,
  ): Promise<PollVotesStats>;
}
