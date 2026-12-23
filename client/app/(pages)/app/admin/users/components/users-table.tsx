'use client';

import { Check, X } from 'lucide-react';

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  DataTable,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui';
import type { DataTableColumn, DataTablePagination } from '@/components/ui';
import { H3, Muted, P } from '@/components/typography';
import { UserRole, type User } from '@/features/users';
import { formatDateTime } from '@/lib/date';
import { getUserNameInitials } from '@/lib/generic';

type UsersTableProps = {
  users: User[];
  pagination: DataTablePagination;
  roleChanges: Record<string, UserRole>;
  savingRole: string | null;
  onRoleChange: (userId: string, role: UserRole) => void;
  onSaveRole: (userId: string) => void;
  onCancelRole: (userId: string) => void;
};

const roles = [UserRole.ADMIN, UserRole.CREATOR, UserRole.VIEWER] as const;

const roleLabels: Record<UserRole, string> = {
  [UserRole.ADMIN]: 'Admin',
  [UserRole.CREATOR]: 'Creator',
  [UserRole.VIEWER]: 'Viewer',
};

export function UsersTable({
  users,
  pagination,
  roleChanges,
  savingRole,
  onRoleChange,
  onSaveRole,
  onCancelRole,
}: UsersTableProps) {
  const columns: DataTableColumn<User>[] = [
    {
      id: 'name',
      header: 'User',
      cell: (user) => (
        <div className="flex min-w-52 items-center gap-3">
          <Avatar>
            <AvatarImage
              src={user.avatarUrl}
              loading="eager"
              fetchPriority="high"
            />
            <AvatarFallback>{getUserNameInitials(user.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <P className="text-foreground leading-normal font-medium">
              {user.name}
            </P>
            <Muted className="truncate text-xs">{user.email}</Muted>
          </div>
        </div>
      ),
      sorting: true,
    },
    {
      id: 'role',
      header: 'Role',
      cell: (user) => {
        const selectedRole = roleChanges[user.id] ?? user.role;
        const isChanged = selectedRole !== user.role;
        const isSaving = savingRole === user.id;

        const roleItems = roles.map((role) => ({
          value: role,
          label: roleLabels[role],
        }));

        return (
          <div className="flex min-w-56 items-center gap-2">
            <Select
              items={roleItems}
              value={selectedRole}
              onValueChange={(value) => {
                if (value && roles.includes(value as UserRole)) {
                  onRoleChange(user.id, value as UserRole);
                }
              }}
              disabled={isSaving}
            >
              <SelectTrigger
                aria-label={`Change role for ${user.name}`}
                className="w-32"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {roles.map((role) => (
                  <SelectItem key={role} value={role}>
                    {roleLabels[role]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {isChanged && (
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  size="icon-sm"
                  aria-label={`Save ${user.name}'s role`}
                  title="Save role"
                  loading={isSaving}
                  disabled={isSaving}
                  onClick={() => onSaveRole(user.id)}
                >
                  {!isSaving && <Check />}
                </Button>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Cancel role change for ${user.name}`}
                  title="Cancel role change"
                  disabled={isSaving}
                  onClick={() => onCancelRole(user.id)}
                >
                  <X />
                </Button>
              </div>
            )}
          </div>
        );
      },
      filtering: true,
    },
    {
      id: 'createdAt',
      header: 'Joined',
      cell: (user) => (
        <span className="text-muted-foreground text-sm whitespace-nowrap">
          {formatDateTime(user.createdAt)}
        </span>
      ),
      sorting: true,
    },
  ];

  return (
    <section className="space-y-4">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <H3>All users</H3>
          <Muted>Manage accounts and control user permissions.</Muted>
        </div>
        <Muted>{pagination.total} users</Muted>
      </div>

      <DataTable
        data={users}
        columns={columns}
        getRowId={(user) => user.id}
        pagination={pagination}
        emptyMessage="No users found."
      />
    </section>
  );
}
