import type { User } from './data';

export interface UserState {
  currentUser: User | null;
  isAuthenticated: boolean;
}
