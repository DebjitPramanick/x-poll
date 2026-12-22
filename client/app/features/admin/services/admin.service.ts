import { AdminRepository } from '../repositories/admin.repository';

export class AdminService {
  constructor(private readonly repository: AdminRepository) {}

  async createSeedPolls(options?: RequestInit): Promise<void> {
    this.repository.createSeedPolls(options);
  }
}
