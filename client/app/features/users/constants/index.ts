import type { User } from '../types';

export const UserRole = {
  CREATOR: 'CREATOR',
  VIEWER: 'VIEWER',
  ADMIN: 'ADMIN',
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const ADMIN_EMAIL = 'admin@xpoll.demo';

const PRESET_USERS_TIMESTAMP = new Date().toISOString();

export const PRESET_USERS = [
  {
    id: 'user-creator-001',
    name: 'Alice Johnson',
    email: 'alice@xpoll.demo',
    role: UserRole.CREATOR,
    createdAt: PRESET_USERS_TIMESTAMP,
    updatedAt: PRESET_USERS_TIMESTAMP,
  },
  {
    id: 'user-viewer-001',
    name: 'Bob Smith',
    email: 'bob@xpoll.demo',
    role: UserRole.VIEWER,
    createdAt: PRESET_USERS_TIMESTAMP,
    updatedAt: PRESET_USERS_TIMESTAMP,
  },
  {
    id: 'user-admin-001',
    name: 'Admin XPoll',
    email: ADMIN_EMAIL,
    role: UserRole.ADMIN,
    createdAt: PRESET_USERS_TIMESTAMP,
    updatedAt: PRESET_USERS_TIMESTAMP,
  },
] satisfies User[];

export const CURRENT_USER_STORAGE_KEY = 'x-poll-current-user-id';
