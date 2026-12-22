import { getNowISO } from '@/lib/date';
import type { Poll, PollCreate, PollOption, PollVote } from '../types';
import { db } from '@/database';
import type { PollRepository } from './poll.repository';
import { apiFetch } from '@/lib/api';
import { HTTPError } from '@/lib/errors';
import { APIResponse } from '@/types';

export class APIPollRepository implements PollRepository {
  async getActivePolls(): Promise<Poll[]> {
    const response: APIResponse<Poll[]> = await apiFetch('/polls/active', {
      method: 'GET',
    });

    if (response.error) {
      throw new HTTPError(response.error);
    }

    return response.data;
  }

  async getMyPolls(): Promise<Poll[]> {
    const response: APIResponse<Poll[]> = await apiFetch('/polls/my-polls', {
      method: 'GET',
    });

    if (response.error) {
      throw new HTTPError(response.error);
    }

    return response.data;
  }

  async getById(id: string): Promise<Poll> {
    const response: APIResponse<Poll> = await apiFetch(`/polls/${id}`, {
      method: 'GET',
    });

    if (response.error) {
      throw new HTTPError(response.error);
    }

    return response.data;
  }

  async create(poll: PollCreate): Promise<Poll> {
    const response: APIResponse<Poll> = await apiFetch('/polls', {
      method: 'POST',
      body: JSON.stringify(poll),
    });

    if (response.error) {
      throw new HTTPError(response.error);
    }

    return response.data;
  }

  async submitVote(payload: {
    pollId: string;
    optionIds: string[];
  }): Promise<PollVote> {
    const response: APIResponse<PollVote> = await apiFetch(
      '/polls/submit-vote',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );

    if (response.error) {
      throw new HTTPError(response.error);
    }

    return response.data;
  }

  async getAll(): Promise<Poll[]> {
    return db.polls.toArray();
  }

  async getOptions(id: string): Promise<PollOption[]> {
    const options = await db.pollOptions
      .where('pollId')
      .equals(id)
      .sortBy('position');
    return options ?? [];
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
      updatedAt: getNowISO(),
    };

    await db.polls.put(updatedPoll);

    return updatedPoll;
  }

  async delete(id: string): Promise<void> {
    await db.polls.delete(id);
  }
}
