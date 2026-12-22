import type {
  Poll,
  PollCreate,
  PollOption,
  PollVote,
  PollVoteSelection,
  SubmitVotePayload,
} from '../types';
import type { PollRepository } from '../repositories';

export class PollService {
  constructor(private readonly repository: PollRepository) {}

  async getAllPolls(): Promise<Poll[]> {
    return this.repository.getAll();
  }

  async getActivePolls(): Promise<Poll[]> {
    return this.repository.getActivePolls();
  }

  async getMyPolls(): Promise<Poll[]> {
    return this.repository.getMyPolls();
  }

  async getPollById(id: string): Promise<Poll | null> {
    return this.repository.getById(id);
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

  async submitVote(payload: SubmitVotePayload): Promise<PollVote> {
    const { pollId, optionIds } = payload;
    return {} as PollVote;
  }

  async createPoll(poll: PollCreate): Promise<Poll> {
    return this.repository.create(poll);
  }

  async updatePoll(id: string, updates: Partial<Poll>): Promise<Poll> {
    return this.repository.update(id, updates);
  }

  async deletePoll(id: string): Promise<void> {
    return this.repository.delete(id);
  }
}
