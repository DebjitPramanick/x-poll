import type { Poll, PollCreate, PollOption } from '../types';
import type { PollRepository } from '../repositories';

export class PollService {
  constructor(private readonly repository: PollRepository) {}

  async getAllPolls(): Promise<Poll[]> {
    return this.repository.getAll();
  }

  async getPollById(id: string): Promise<Poll | null> {
    return this.repository.getById(id);
  }

  async getPollOptions(id: string): Promise<PollOption[] | null> {
    return this.repository.getOptions(id);
  }

  async createPoll(poll: PollCreate): Promise<Poll> {
    if (!poll.title.trim()) {
      throw new Error('Poll title is required');
    }

    // if (poll.options.length < 2) {
    //   throw new Error('A poll must have at least two options');
    // }

    if (new Date(poll.endDate) <= new Date(poll.startDate)) {
      throw new Error('End date must be after start date');
    }

    return this.repository.create(poll);
  }

  async updatePoll(id: string, updates: Partial<Poll>): Promise<Poll> {
    return this.repository.update(id, updates);
  }

  async deletePoll(id: string): Promise<void> {
    return this.repository.delete(id);
  }
}
