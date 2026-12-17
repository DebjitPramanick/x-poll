import { Poll, User } from './data';

export interface UserState {
  currentUser: User | null;
  isAuthenticated: boolean;
}

export interface PollState {
  polls: Poll[];
  loading: boolean;
  error: string | null;
}
