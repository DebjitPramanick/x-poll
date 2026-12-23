import type {
  MyPollsStats,
  Poll,
  PollCreate,
  PollOption,
  PollVote,
  PollVoteSelection,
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
  ): Promise<CursorPage<Poll>> {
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

  async getById(id: string, options?: RequestInit): Promise<Poll> {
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

  async getPollOptions(id: string): Promise<PollOption[] | null> {
    return [];
  }

  async getPollVotes(
    pollId: string,
    voterId?: string,
  ): Promise<{
    votes: PollVote[];
    selections: PollVoteSelection[];
    submittedVote?: PollVote;
  }> {
    return {
      votes: [],
      selections: [],
    };
  }
}
