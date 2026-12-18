'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LoaderCircle, ShieldAlert } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '@/redux';
import { UserRole } from '@/features/users/constants';
import { fetchUser } from '@/features/users';
import { PageLayout } from './pagelayout';

const ROUTE_PERMISSIONS: {
  pattern: RegExp;
  roles: UserRole[];
}[] = [
  {
    pattern: /^\/create-poll(?:\/.*)?$/,
    roles: [UserRole.CREATOR, UserRole.ADMIN],
  },
  {
    pattern: /^\/my-polls(?:\/.*)?$/,
    roles: [UserRole.CREATOR, UserRole.ADMIN],
  },
  {
    pattern: /^\/polls\/[^/]+$/,
    roles: [UserRole.CREATOR, UserRole.ADMIN, UserRole.VIEWER],
  },
  {
    pattern: /^\/admin(?:\/.*)?$/,
    roles: ['ADMIN'],
  },
];

function canAccessRoute(pathname: string, role: UserRole) {
  const route = ROUTE_PERMISSIONS.find((item) => item.pattern.test(pathname));

  // Routes without specific restrictions are accessible
  // to all authenticated roles.
  return !route || route.roles.includes(role);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const { currentUser, isAuthenticated, isLoading } = useSelector(
    (state: RootState) => state.user,
  );

  const isLoginRoute = pathname === '/login';

  useEffect(() => {
    void dispatch(fetchUser());
  }, [dispatch]);

  const hasPermission =
    !!currentUser && canAccessRoute(pathname, currentUser.role);

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated && !isLoginRoute) {
      router.replace('/login');
      return;
    }

    if (isAuthenticated && isLoginRoute) {
      router.replace('/');
      return;
    }

    if (currentUser && !isLoginRoute && !hasPermission) {
      router.replace('/');
    }
  }, [
    isLoading,
    isAuthenticated,
    isLoginRoute,
    hasPermission,
    currentUser,
    router,
  ]);

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <LoaderCircle className="text-primary size-6 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated && !isLoginRoute) return null;
  if (isAuthenticated && isLoginRoute) return null;

  if (currentUser && !isLoginRoute && !hasPermission) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center">
        <ShieldAlert className="text-muted-foreground size-10" />
        <h1 className="text-xl font-semibold">Access denied</h1>
        <p className="text-muted-foreground text-sm">
          Your account {`doesn't`} have permission to access this page.
        </p>
      </div>
    );
  }

  if (isLoginRoute) {
    return <>{children}</>;
  }

  return <PageLayout>{children}</PageLayout>;
}
