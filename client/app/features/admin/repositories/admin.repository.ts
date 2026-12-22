export interface AdminRepository {
  createSeedPolls(options?: RequestInit): Promise<void>;
}
