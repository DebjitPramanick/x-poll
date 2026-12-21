'use client';

import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '@/redux';
import { setUser, type User } from '@/features/users';
import { PageLayout } from './page-layout';

export function AppShell({
  children,
  currentUser,
}: {
  children: React.ReactNode;
  currentUser: User;
}) {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    dispatch(setUser(currentUser));
  }, [currentUser, dispatch]);

  return <PageLayout currentUser={currentUser}>{children}</PageLayout>;
}
