import { getISODate } from '@/lib/date';
import type { Poll, PollCreate, PollOption } from '../types';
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

  async getOptions(id: string): Promise<PollOption[] | null> {
    const poll = await db.pollOptions
      .where('pollId')
      .equals(id)
      .sortBy('position');
    return poll ?? null;
  }

  async create(poll: PollCreate): Promise<Poll> {
    const { options, ...rest } = poll;

    const nowISO = getISODate(new Date());

    const newPoll: Poll = {
      id: crypto.randomUUID(),
      createdAt: nowISO,
      updatedAt: nowISO,
      ...rest,
    };

    const pollOptions: PollOption[] = options.map((option) => ({
      ...option,
      id: crypto.randomUUID(),
      pollId: newPoll.id,
      createdAt: nowISO,
      updatedAt: nowISO,
    }));

    await db.transaction('rw', db.polls, db.pollOptions, async () => {
      await db.polls.add(newPoll);
      await db.pollOptions.bulkAdd(pollOptions);
    });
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
