import type { User, UserLogIn, UserSignUp } from '../types';

export interface UserRepository {
  logIn(user: UserLogIn): Promise<User>;

  signUp(user: UserSignUp): Promise<User>;

  getCurrentUser(cookies?: string): Promise<User | null>;

  logOut(): Promise<void>;

  getById(userId: string): Promise<User | null>;
}
