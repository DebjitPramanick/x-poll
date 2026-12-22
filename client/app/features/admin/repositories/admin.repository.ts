import { SeedPollsPayload } from '../types';

export interface AdminRepository {
  createSeedPolls(
    payload: SeedPollsPayload,
    options?: RequestInit,
  ): Promise<void>;
}
