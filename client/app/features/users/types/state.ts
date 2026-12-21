import type { User } from './data';

export interface UserState {
  currentUser: User | null;
  isLoadingUser: boolean;
  currentUserError: string | null;

  isActionInProgress: boolean;
  actionError: string | null;
}

export type UserLogIn = {
  email: string;
  password: string;
};

export type UserSignUp = {
  name: string;
  email: string;
  password: string;
};
