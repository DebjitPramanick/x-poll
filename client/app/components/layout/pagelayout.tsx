import { Suspense, type ReactNode } from 'react';
import { Header } from './header';
import { Sidebar } from './sidebar';

interface PageLayoutProps {
  children: ReactNode;
}

export function PageLayout({ children }: PageLayoutProps) {
  return (
    <div className="bg-background-white min-h-screen">
      <Header />

      <div className="flex">
        <Suspense fallback={<div className="w-64" />}>
          <Sidebar />
        </Suspense>

        <main className="bg-background-white min-w-0 flex-1 p-4">
          {children}
        </main>
      </div>
    </div>
  );
}
