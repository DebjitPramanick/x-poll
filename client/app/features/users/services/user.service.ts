import type { User, UserLogIn, UserSignUp } from '../types';
import type { UserRepository } from '../repositories';

export class UserService {
  constructor(private readonly repository: UserRepository) {}

  async getCurrentUser(cookies?: string): Promise<User | null> {
    return this.repository.getCurrentUser(cookies);
  }

  async signUp(user: UserSignUp): Promise<User> {
    return this.repository.signUp(user);
  }

  async logIn(user: UserLogIn): Promise<User> {
    return this.repository.logIn(user);
  }

  async logOut(): Promise<void> {
    return this.repository.logOut();
  }

  async getUserById(userId: string): Promise<User | null> {
    return this.repository.getById(userId);
  }
}
