import { APIUserRepository } from '../repositories';
import { UserService } from './user.service';

export { UserService } from './user.service';

const userRepository = new APIUserRepository();

export const userService = new UserService(userRepository);
