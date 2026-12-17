import { DexiePollRepository } from '../repositories';
import { PollService } from './poll.service';

export { PollService } from './poll.service';

const pollRepository = new DexiePollRepository();

export const pollService = new PollService(pollRepository);
