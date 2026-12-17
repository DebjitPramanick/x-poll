import { getISODate } from '@/lib/date';
import type { Poll, PollCreate } from '../types';
import { db } from './database';
import type { PollRepository } from './poll.repository';

export class DexiePollRepository implements PollRepository {
  async getAll(): Promise<Poll[]> {
    return db.polls.toArray();
  }

  async getById(id: string): Promise<Poll | null> {
    const poll = await db.polls.get(id);
    return poll ?? null;
  }

  async create(poll: PollCreate): Promise<Poll> {
    const newPoll = {
      id: crypto.randomUUID(),
      createdAt: getISODate(new Date()),
      ...poll,
    };
    await db.polls.add(newPoll);
    return newPoll;
  }

  async update(id: string, updates: Partial<Poll>): Promise<Poll> {
    const existingPoll = await db.polls.get(id);

    if (!existingPoll) {
      throw new Error('Poll not found');
    }

    const updatedPoll: Poll = {
      ...existingPoll,
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
    };

    await db.polls.put(updatedPoll);

    return updatedPoll;
  }

  async delete(id: string): Promise<void> {
    await db.polls.delete(id);
  }
}
