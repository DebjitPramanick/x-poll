/*
This will be used when the actual implementation moves to server side
*/

import { UserRole } from '@/features/users';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const API_URL = process.env.API_URL!;

export async function getCurrentUser() {
  const cookieStore = await cookies();

  const response = await fetch(`${API_URL}/auth/me`, {
    headers: {
      Cookie: cookieStore.toString(),
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    return null;
  }

  return response.json();
}

export async function requireUser(allowedRoles?: UserRole[]) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    redirect('/');
  }

  return user;
}
