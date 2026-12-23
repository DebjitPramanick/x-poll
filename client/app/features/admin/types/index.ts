import { PollCreate } from '@/features/polls';
import { UserRole } from '@/features/users';

export interface SeedPollsPayload {
  userId: string;
  seedPolls: PollCreate[];
}

export interface UserRoleUpdate {
  userId: string;
  role: UserRole;
}
