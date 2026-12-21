import { APIRepository } from '../repositories';
import { UserService } from './user.service';

export { UserService } from './user.service';

const userRepository = new APIRepository();

export const userService = new UserService(userRepository);
