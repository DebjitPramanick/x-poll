import { APIPollRepository } from '../repositories';
import { PollService } from './poll.service';

export { PollService } from './poll.service';

const pollRepository = new APIPollRepository();

export const pollService = new PollService(pollRepository);
