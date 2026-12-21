import { UserRole } from '@/features/users';

export const ROUTE_PERMISSIONS = [
  {
    pattern: '/app',
    roles: [UserRole.CREATOR, UserRole.ADMIN, UserRole.VIEWER],
  },
  {
    pattern: '/app/create-poll',
    roles: [UserRole.CREATOR, UserRole.ADMIN],
  },
  {
    pattern: '/app/my-polls',
    roles: [UserRole.CREATOR, UserRole.ADMIN],
  },
  {
    pattern: '/app/polls',
    roles: [UserRole.CREATOR, UserRole.ADMIN, UserRole.VIEWER],
  },
  {
    pattern: '/app/admin',
    roles: [UserRole.ADMIN],
  },
];
