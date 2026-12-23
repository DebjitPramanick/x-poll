import type {
  FeedPoll,
  MyPollsStats,
  Poll,
  PollCreate,
  PollVote,
  PollVotesStats,
  PollWithOptions,
  SubmitVotePayload,
} from '../types';
import type { PollRepository } from '../repositories';
import { CursorPage, OffsetPage } from '@/types';

export class PollService {
  constructor(private readonly repository: PollRepository) {}

  async getAll(options?: RequestInit): Promise<Poll[]> {
    return this.repository.getAll(options);
  }

  async getActivePolls(
    cursor?: string,
    options?: RequestInit,
  ): Promise<CursorPage<FeedPoll>> {
    return this.repository.getActivePolls(cursor, options);
  }

  async getMyPolls(
    page: number,
    options?: RequestInit,
  ): Promise<OffsetPage<Poll>> {
    return this.repository.getMyPolls(page, options);
  }

  async getMyPollsStats(options?: RequestInit): Promise<MyPollsStats> {
    return this.repository.getMyPollsStats(options);
  }

  async getById(id: string, options?: RequestInit): Promise<PollWithOptions> {
    return this.repository.getById(id, options);
  }

  async create(poll: PollCreate): Promise<Poll> {
    return this.repository.create(poll);
  }

  async update(id: string, updates: Partial<Poll>): Promise<Poll> {
    return this.repository.update(id, updates);
  }

  async delete(id: string): Promise<void> {
    return this.repository.delete(id);
  }

  async submitVote(payload: SubmitVotePayload): Promise<PollVote> {
    return this.repository.submitVote(payload);
  }

  async getVotesForPoll(
    poll_id: string,
    options?: RequestInit,
  ): Promise<CursorPage<PollVote>> {
    return this.repository.getVotesForPoll(poll_id, options);
  }

  async getVotesStatsForPoll(
    poll_id: string,
    options?: RequestInit,
  ): Promise<PollVotesStats> {
    return this.repository.getVotesStatsForPoll(poll_id, options);
  }
}
