import { OffsetPage } from '@/types';
import { SeedPollsPayload, UserRoleUpdate } from '../types';
import { User } from '@/features/users';

export interface AdminRepository {
  createSeedPolls(
    payload: SeedPollsPayload,
    options?: RequestInit,
  ): Promise<void>;

  updateUserRole(payload: UserRoleUpdate, options?: RequestInit): Promise<void>;

  getAllUsers(options?: RequestInit): Promise<OffsetPage<User>>;
}
