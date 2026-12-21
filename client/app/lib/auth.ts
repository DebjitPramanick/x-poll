/*
This will be used when the actual implementation moves to server side
*/

import { User } from '@/features/users';
import { apiFetch } from './api';
import { NextRequest } from 'next/server';

const API_URL = process.env.API_URL;

export async function getUserFromRequest(
  request: NextRequest,
): Promise<User | null> {
  const cookie = request.headers.get('cookie');

  if (!cookie) {
    return null;
  }

  const response = await apiFetch<User>(`${API_URL}/auth/me`, {
    method: 'GET',
    headers: {
      Cookie: cookie,
    },
  });

  if (response.error) {
    return null;
  }

  return response.data ?? null;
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
