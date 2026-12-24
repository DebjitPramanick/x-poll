'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { Check, CircleAlert, Eye, EyeOff, UserPlus } from 'lucide-react';

import { PageHeader } from '@/components/layout';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Spinner,
} from '@/components/ui';
import { Muted, Small } from '@/components/typography';
import {
  useGetUsersQuery,
  useProvisionUserMutation,
  useUpdateUserRoleMutation,
} from '@/features/admin/redux';
import { UserRole, type UserSignUp } from '@/features/users';
import { getErrorMsg } from '@/lib/generic';
import type { DataTablePagination } from '@/components/ui';
import { UsersTable } from './components/users-table';

const PAGE_SIZE = 10;

function getRequestErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const data = error.data;
    if (typeof data === 'object' && data !== null) {
      if ('error' in data && typeof data.error === 'object' && data.error) {
        const apiError = data.error;
        if ('message' in apiError && typeof apiError.message === 'string') {
          return apiError.message;
        }
      }
      if ('message' in data && typeof data.message === 'string') {
        return data.message;
      }
    }
  }

  return getErrorMsg(error, fallback);
}

export default function AdminUsersPage() {
  const [page, setPage] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [pageError, setPageError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [roleChanges, setRoleChanges] = useState<Record<string, UserRole>>({});
  const [savingRole, setSavingRole] = useState<string | null>(null);

  const {
    data: usersResponse,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetUsersQuery(page);
  const [provisionUser, { isLoading: isCreatingUser }] =
    useProvisionUserMutation();
  const [updateUserRole] = useUpdateUserRoleMutation();

  const users = usersResponse?.items ?? [];
  const pagination: DataTablePagination = {
    page: usersResponse?.page ?? page,
    pageSize: usersResponse?.limit ?? PAGE_SIZE,
    total: usersResponse?.total ?? 0,
    onPageChange: setPage,
  };

  async function handleCreateUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');
    setSuccessMessage('');

    const normalizedName = name.trim();
    const normalizedEmail = email.trim();
    if (!normalizedName || !normalizedEmail || !password) {
      setFormError('Please fill in all fields.');
      return;
    }
    if (password.length < 8) {
      setFormError('Password must contain at least 8 characters.');
      return;
    }

    try {
      const payload: UserSignUp = {
        name: normalizedName,
        email: normalizedEmail,
        password,
      };
      await provisionUser(payload).unwrap();
      setName('');
      setEmail('');
      setPassword('');
      setPage(1);
      setSuccessMessage('User created successfully.');
    } catch (requestError) {
      setFormError(
        getRequestErrorMessage(
          requestError,
          'Unable to create user. Please try again.',
        ),
      );
    }
  }

  function handleRoleSelection(userId: string, role: UserRole) {
    const currentRole = users.find((user) => user.id === userId)?.role;
    setRoleChanges((previous) => {
      const next = { ...previous };
      if (role === currentRole) {
        delete next[userId];
      } else {
        next[userId] = role;
      }
      return next;
    });
    setPageError('');
    setSuccessMessage('');
  }

  async function handleSaveRole(userId: string) {
    const role = roleChanges[userId];
    if (!role) return;

    setSavingRole(userId);
    setPageError('');
    setSuccessMessage('');
    try {
      await updateUserRole({ userId, role }).unwrap();
      setRoleChanges((previous) => {
        const next = { ...previous };
        delete next[userId];
        return next;
      });
      setSuccessMessage('User role updated successfully.');
    } catch (requestError) {
      setPageError(
        getRequestErrorMessage(
          requestError,
          'Unable to update user role. Please try again.',
        ),
      );
    } finally {
      setSavingRole(null);
    }
  }

  function cancelRoleChange(userId: string) {
    setRoleChanges((previous) => {
      const next = { ...previous };
      delete next[userId];
      return next;
    });
  }

  return (
    <main className="space-y-6">
      <PageHeader
        title="User management"
        description="Provision users and manage their access to X-Poll."
      />

      <Card>
        <CardHeader className="border-b">
          <div className="flex items-center gap-3">
            <div className="bg-brand-subtle text-brand flex size-9 items-center justify-center rounded-md">
              <UserPlus className="size-4" />
            </div>
            <div>
              <CardTitle>Provision a new user</CardTitle>
              <CardDescription>
                Create an account with the default Viewer role.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleCreateUser} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="user-name">Full name</Label>
                <Input
                  id="user-name"
                  autoComplete="name"
                  placeholder="e.g. Alex Morgan"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  disabled={isCreatingUser}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="user-email">Email address</Label>
                <Input
                  id="user-email"
                  type="email"
                  autoComplete="email"
                  placeholder="alex@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={isCreatingUser}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="user-password">Temporary password</Label>
                <div className="relative">
                  <Input
                    id="user-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    disabled={isCreatingUser}
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                    className="absolute top-1/2 right-1 -translate-y-1/2"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {formError && (
              <Card
                role="alert"
                className="border-destructive/30 bg-destructive/5"
              >
                <CardContent className="text-destructive flex items-start gap-2 py-3">
                  <CircleAlert className="mt-0.5 size-4 shrink-0" />
                  <Small>{formError}</Small>
                </CardContent>
              </Card>
            )}

            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <Muted className="text-xs">
                New accounts are provisioned with the Viewer role.
              </Muted>
              <Button type="submit" loading={isCreatingUser}>
                {!isCreatingUser && <UserPlus className="size-4" />}
                {isCreatingUser ? 'Creating user…' : 'Create user'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {pageError && (
        <Card role="alert" className="border-destructive/30 bg-destructive/5">
          <CardContent className="text-destructive flex items-start gap-2 py-3">
            <CircleAlert className="mt-0.5 size-4 shrink-0" />
            <Small>{pageError}</Small>
          </CardContent>
        </Card>
      )}

      {successMessage && (
        <Card role="status" className="border-success/30 bg-success-subtle">
          <CardContent className="text-success flex items-center gap-2 py-3">
            <Check className="size-4 shrink-0" />
            <Small>{successMessage}</Small>
          </CardContent>
        </Card>
      )}

      <section className="space-y-4">
        {isError ? (
          <Card role="alert">
            <CardContent className="flex min-h-48 flex-col items-center justify-center gap-3 text-center">
              <Small className="text-destructive">
                {getRequestErrorMessage(error, 'Unable to load users.')}
              </Small>
              <Button variant="outline" onClick={() => refetch()}>
                Retry loading users
              </Button>
            </CardContent>
          </Card>
        ) : isLoading ? (
          <Card>
            <CardContent className="flex min-h-48 items-center justify-center">
              <Spinner label="Loading users…" />
            </CardContent>
          </Card>
        ) : (
          <div aria-busy={isFetching}>
            <UsersTable
              users={users}
              pagination={pagination}
              roleChanges={roleChanges}
              savingRole={savingRole}
              onRoleChange={handleRoleSelection}
              onSaveRole={handleSaveRole}
              onCancelRole={cancelRoleChange}
            />
            {isFetching && (
              <Spinner size="sm" label="Updating users…" className="mt-3" />
            )}
          </div>
        )}
      </section>
    </main>
  );
}
