import { DexieUserRepository } from '../repositories';
import { UserService } from './user.service';

export { UserService } from './user.service';

const userRepository = new DexieUserRepository();

export const userService = new UserService(userRepository);
