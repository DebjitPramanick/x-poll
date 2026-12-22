import { CursorPage, OffsetPage } from '@/types';
import type { Poll, PollOption } from './data';

export interface PollState {
  polls: Poll[];
  activePolls: CursorPage<Poll>;
  myPolls: OffsetPage<Poll>;
  currentPoll: Poll | null;

  pollsLoading: boolean;
  activePollsLoading: boolean;
  currentPollLoading: boolean;
  myPollsLoading: boolean;

  pollsError: string | null;
  currentPollError: string | null;
  activePollsError: string | null;
  myPollsError: string | null;
}

export type PollCreate = Omit<
  Poll,
  | 'id'
  | 'createdAt'
  | 'updatedAt'
  | 'owner'
  | 'ownerId'
  | 'votes'
  | 'options'
> & {
  options: Pick<PollOption, 'text' | 'position'>[];
};

export interface SubmitVotePayload {
  pollId: string;
  optionIds: string[];
}
