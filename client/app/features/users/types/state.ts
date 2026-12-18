import type { User } from './data';

export interface UserState {
  currentUser: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export type UserLogIn = Pick<User, 'name' | 'email'>;

export type UserSignUp = Pick<User, 'name' | 'email' | 'role'>;
