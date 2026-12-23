import type { Poll, PollOption } from './data';

export type PollCreate = Omit<
  Poll,
  'id' | 'createdAt' | 'updatedAt' | 'owner' | 'ownerId' | 'votes' | 'options'
> & {
  options: Pick<PollOption, 'text' | 'position'>[];
};

export interface SubmitVotePayload {
  pollId: string;
  optionIds: string[];
}
