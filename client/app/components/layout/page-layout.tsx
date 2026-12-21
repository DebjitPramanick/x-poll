import { Suspense, type ReactNode } from 'react';
import type { User } from '@/features/users';
import { Header } from './header';
import { Sidebar } from './sidebar';

interface PageLayoutProps {
  children: ReactNode;
  currentUser: User;
}

export function PageLayout({ children, currentUser }: PageLayoutProps) {
  return (
    <div className="bg-background min-h-screen">
      <Header currentUser={currentUser} />

      <div className="flex">
        <Suspense fallback={<div className="w-64" />}>
          <Sidebar currentUser={currentUser} />
        </Suspense>

        <main className="bg-background-grey min-w-0 flex-1 p-4">
          {children}
        </main>
      </div>
    </div>
  );
}
