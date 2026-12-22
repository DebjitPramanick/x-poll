import { PollCreate } from '@/features/polls';

export interface SeedPollsPayload {
  userId: string;
  seedPolls: PollCreate[];
}
