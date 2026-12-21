import type { Poll, PollOption, PollVote, PollVoteSelection } from './data';

export interface PollState {
  polls: Poll[];
  activePolls: Poll[];
  currentPoll: CombinedPollDetails | null;

  pollsLoading: boolean;
  activePollsLoading: boolean;
  currentPollLoading: boolean;

  pollsError: string | null;
  currentPollError: string | null;
  activePollsError: string | null;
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
