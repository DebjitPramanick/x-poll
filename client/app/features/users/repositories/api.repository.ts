import { APIResponse } from '@/types';
import { UserLogIn, User, UserSignUp } from '../types';
import { UserRepository } from './user.repository';
import { apiFetch } from '@/lib/api';
import { HTTPError } from '@/lib/errors';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export class APIRepository implements UserRepository {
  async logIn(payload: UserLogIn): Promise<User> {
    const response: APIResponse<User> = await apiFetch(
      `${API_URL}/auth/login`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
        credentials: 'include',
      },
    );

    if (response.error) {
      throw new HTTPError(response.error);
    }

    return response.data;
  }

  async signUp(payload: UserSignUp): Promise<User> {
    const response = await apiFetch<User>(`${API_URL}/auth/signup`, {
      method: 'POST',
      body: JSON.stringify(payload),
      credentials: 'include',
    });

    if (response.error) {
      throw new HTTPError(response.error);
    }

    return response.data;
  }

  async getCurrentUser(cookies?: string): Promise<User> {
    const headers: HeadersInit = {};
    if (cookies) {
      headers['Cookie'] = cookies;
    }

    const response = await apiFetch<User>(`${API_URL}/auth/me`, {
      method: 'GET',
      headers: { ...headers },
    });

    if (response.error) {
      throw new HTTPError(response.error);
    }

    return response.data;
  }

  async logOut(): Promise<void> {
    const response = await apiFetch<User>(`${API_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });

    if (response.error) {
      throw new HTTPError(response.error);
    }
  }

  async getById(userId: string): Promise<User | null> {
    const response = await fetch(`${API_URL}/users/${userId}`, {
      method: 'GET',
    });

    return response.json();
  }
}
