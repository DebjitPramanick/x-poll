import { APIResponse } from '@/types';
import { AdminRepository } from './admin.repository';
import { apiFetch } from '@/lib/api';
import { HTTPError } from '@/lib/errors';
import { SeedPollsPayload } from '../types';

export class APIAdminRepository implements AdminRepository {
  async createSeedPolls(
    payload: SeedPollsPayload,
    options?: RequestInit,
  ): Promise<void> {
    const response: APIResponse<null> = await apiFetch('/admin/seed/polls', {
      method: 'POST',
      body: JSON.stringify(payload),
      ...options,
    });

    if (response.error) {
      throw new HTTPError(response.error);
    }
  }
}
