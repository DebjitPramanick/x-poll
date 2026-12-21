import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AppShell, PageLoader } from '@/components/layout';
import { type User } from '@/features/users';
import { apiFetch } from '@/lib/api';
import { APIResponse } from '@/types';

const API_URL = process.env.API_URL;

async function AuthenticatedApp({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();

  let currentUser: User;

  try {
    const response: APIResponse<User> = await apiFetch(`${API_URL}/auth/me`, {
      method: 'GET',
      headers: {
        Cookie: cookieStore.toString(),
      },
    });

    if (response.error) {
      redirect('/login');
    }

    currentUser = response.data;
  } catch {
    redirect('/login');
  }

  return <AppShell currentUser={currentUser}>{children}</AppShell>;
}

export default function AppLayout({ children }: LayoutProps<'/app'>) {
  return (
    <Suspense fallback={<PageLoader />}>
      <AuthenticatedApp>{children}</AuthenticatedApp>
    </Suspense>
  );
}
