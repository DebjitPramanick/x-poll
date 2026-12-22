import { AdminRepository } from '../repositories/admin.repository';
import { SeedPollsPayload } from '../types';

export class AdminService {
  constructor(private readonly repository: AdminRepository) {}

  async createSeedPolls(
    payload: SeedPollsPayload,
    options?: RequestInit,
  ): Promise<void> {
    this.repository.createSeedPolls(payload, options);
  }
}
