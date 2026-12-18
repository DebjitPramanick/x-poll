import type { Poll, PollOption, PollVote, PollVoteSelection } from './data';

export interface PollState {
  polls: Poll[];
  loading: boolean;
  error: string | null;
}

export type PollCreate = Omit<
  Poll,
  'id' | 'createdAt' | 'updatedAt' | 'deletedAt'
> & {
  options: Pick<PollOption, 'text' | 'position'>[];
};

export interface SubmitVotePayload {
  pollId: string;
  optionIds: string[];
}

export interface CombinedPollDetails {
  poll: Poll;
  options: PollOption[];
  votes: PollVote[];
  voteSelections: PollVoteSelection[];
  submittedVote?: PollVote;
}
