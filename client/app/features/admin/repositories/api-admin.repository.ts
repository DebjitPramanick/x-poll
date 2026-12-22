import { APIResponse } from '@/types';
import { AdminRepository } from './admin.repository';
import { apiFetch } from '@/lib/api';
import { HTTPError } from '@/lib/errors';

export class APIAdminRepository implements AdminRepository {
  async createSeedPolls(options?: RequestInit): Promise<void> {
    const response: APIResponse<null> = await apiFetch('/admin/seed/polls', {
      method: 'POST',
      ...options,
    });

    if (response.error) {
      throw new HTTPError(response.error);
    }
  }
}
