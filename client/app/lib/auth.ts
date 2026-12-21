/*
This will be used when the actual implementation moves to server side
*/

import type { User } from '@/features/users';
import type { APIResponse } from '@/types';
import { apiFetch, transformKeysToCamelCase } from './api';
import { NextRequest } from 'next/server';

const API_URL = process.env.API_URL;

export interface UserFromRequestResult {
  user: User | null;
  cookies: string[];
}

export async function getUserFromRequest(
  request: NextRequest,
): Promise<UserFromRequestResult> {
  const cookie = request.headers.get('cookie');

  if (!cookie) {
    return { user: null, cookies: [] };
  }

  const response = await apiFetch<User>(`${API_URL}/auth/me`, {
    method: 'GET',
    headers: {
      Cookie: cookie,
    },
  });

  if (!response.error) {
    return { user: response.data, cookies: [] };
  }

  console.log('Auth me response', response.error);

  if (response.error.statusCode === 401) {
    const refreshResponse = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        Cookie: cookie,
      },
      cache: 'no-store',
    });

    const refreshResult = transformKeysToCamelCase(
      (await refreshResponse.json()) as APIResponse<User>,
    ) as APIResponse<User>;

    console.log('Refresh response', refreshResult.error);

    if (!refreshResult.error) {
      return {
        user: refreshResult.data,
        cookies: refreshResponse.headers.getSetCookie(),
      };
    }
  }

  return { user: null, cookies: [] };
}

// export async function requireUser(allowedRoles?: UserRole[]) {
//   const user = await getCurrentUser();

//   if (!user) {
//     redirect('/login');
//   }

//   if (allowedRoles && !allowedRoles.includes(user.role)) {
//     redirect('/');
//   }

//   return user;
// }
