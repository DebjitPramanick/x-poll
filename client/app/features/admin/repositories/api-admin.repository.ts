import { APIResponse, OffsetPage } from '@/types';
import { AdminRepository } from './admin.repository';
import { apiFetch } from '@/lib/api';
import { HTTPError } from '@/lib/errors';
import { SeedPollsPayload, UserRoleUpdate } from '../types';
import { User } from '@/features/users';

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

  async updateUserRole(
    payload: UserRoleUpdate,
    options?: RequestInit,
  ): Promise<void> {
    const { userId, role } = payload;
    const response: APIResponse<void> = await apiFetch(
      `/admin/users/${userId}/role`,
      {
        method: 'PATCH',
        body: JSON.stringify({ role }),
        ...options,
      },
    );

    if (response.error) {
      throw new HTTPError(response.error);
    }

    return;
  }

  async getAllUsers(options?: RequestInit): Promise<OffsetPage<User>> {
    const response: APIResponse<OffsetPage<User>> = await apiFetch(
      '/admin/users',
      {
        method: 'GET',
        ...options,
      },
    );

    if (response.error) {
      throw new HTTPError(response.error);
    }

    return response.data;
  }
}
