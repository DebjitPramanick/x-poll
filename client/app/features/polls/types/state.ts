import type { Poll, PollOption, PollVote, PollVoteSelection } from './data';

export interface PollState {
  polls: Poll[];
  currentPoll: CombinedPollDetails | null;

  pollsLoading: boolean;
  currentPollLoading: boolean;

  pollsError: string | null;
  currentPollError: string | null;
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
