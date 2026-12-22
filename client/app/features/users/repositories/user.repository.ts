import type { User, UserLogIn, UserSignUp } from '../types';

export interface UserRepository {
  logIn(user: UserLogIn): Promise<User>;

  signUp(user: UserSignUp): Promise<User>;

  getCurrentUser(options?: RequestInit): Promise<User>;

  searchUsers(query: string, options?: RequestInit): Promise<User[]>;

  logOut(): Promise<void>;

  getById(userId: string, options?: RequestInit): Promise<User>;
}
