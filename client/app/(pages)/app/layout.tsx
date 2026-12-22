import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AppShell, PageLoader } from '@/components/layout';
import { userService, type User } from '@/features/users';

async function AuthenticatedApp({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();

  let currentUser: User;

  try {
    currentUser = await userService.getCurrentUser({
      headers: {
        Cookie: cookieStore.toString(),
      },
    });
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
