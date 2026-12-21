import type {
  Poll,
  PollCreate,
  PollOption,
  PollVote,
  PollVoteSelection,
} from '../types';

export interface PollRepository {
  getActivePolls(): Promise<Poll[]>;

  getAll(): Promise<Poll[]>;

  getById(pollId: string): Promise<Poll | null>;

  create(poll: PollCreate): Promise<Poll>;

  update(id: string, updates: Partial<Poll>): Promise<Poll>;

  delete(id: string): Promise<void>;

  getOptions(pollId: string): Promise<PollOption[] | null>;

  getVotes(
    pollId: string,
    voterId?: string,
  ): Promise<{
    votes: PollVote[];
    selections: PollVoteSelection[];
    submittedVote?: PollVote;
  }>;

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
