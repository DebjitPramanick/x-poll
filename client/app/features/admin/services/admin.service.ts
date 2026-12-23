import { OffsetPage } from '@/types';
import { AdminRepository } from '../repositories/admin.repository';
import { SeedPollsPayload, UserRoleUpdate } from '../types';
import { User } from '@/features/users';

export class AdminService {
  constructor(private readonly repository: AdminRepository) {}

  async createSeedPolls(
    payload: SeedPollsPayload,
    options?: RequestInit,
  ): Promise<void> {
    this.repository.createSeedPolls(payload, options);
  }

  async updateUserRole(
    payload: UserRoleUpdate,
    options?: RequestInit,
  ): Promise<void> {
    this.repository.updateUserRole(payload, options);
  }

  async getAllUsers(options?: RequestInit): Promise<OffsetPage<User>> {
    return this.repository.getAllUsers(options);
  }
}
