import { APIResponse } from '@/types';
import { UserLogIn, User, UserSignUp } from '../types';
import { UserRepository } from './user.repository';
import { apiFetch } from '@/lib/api';
import { HTTPError } from '@/lib/errors';

export class APIUserRepository implements UserRepository {
  async logIn(payload: UserLogIn): Promise<User> {
    const response: APIResponse<User> = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
      credentials: 'include',
    });

    if (response.error) {
      throw new HTTPError(response.error);
    }

    return response.data;
  }

  async signUp(payload: UserSignUp): Promise<User> {
    const response = await apiFetch<User>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
      credentials: 'include',
    });

    if (response.error) {
      throw new HTTPError(response.error);
    }

    return response.data;
  }

  async getCurrentUser(options?: RequestInit): Promise<User> {
    const response = await apiFetch<User>('/auth/me', {
      method: 'GET',
      ...options,
    });

    if (response.error) {
      throw new HTTPError(response.error);
    }

    return response.data;
  }

  async searchUsers(query: string, options?: RequestInit): Promise<User[]> {
    const params = new URLSearchParams({ query });
    const response = await apiFetch<User[]>(
      `/users/search?${params.toString()}`,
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

  async logOut(): Promise<void> {
    const response = await apiFetch<User>('/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });

    if (response.error) {
      throw new HTTPError(response.error);
    }
  }

  async getById(userId: string, options?: RequestInit): Promise<User> {
    const response: APIResponse<User> = await apiFetch(`/users/${userId}`, {
      method: 'GET',
      ...options,
    });

    if (response.error) {
      throw new HTTPError(response.error);
    }

    return response.data;
  }
}
