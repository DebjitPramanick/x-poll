import { getNowISO } from '@/lib/date';
import type {
  FeedPoll,
  MyPollsStats,
  Poll,
  PollCreate,
  PollVote,
  PollVotesStats,
  PollWithOptions,
} from '../types';
import { db } from '@/database';
import type { PollRepository } from './poll.repository';
import { apiFetch } from '@/lib/api';
import { HTTPError } from '@/lib/errors';
import { APIResponse, CursorPage, OffsetPage } from '@/types';

export class APIPollRepository implements PollRepository {
  async getAll(options?: RequestInit): Promise<Poll[]> {
    // TODO: Implement this
    return [];
  }

  async getActivePolls(
    cursor?: string,
    options?: RequestInit,
  ): Promise<CursorPage<FeedPoll>> {
    const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : '';
    const response: APIResponse<CursorPage<FeedPoll>> = await apiFetch(
      `/polls/feed${query}`,
      {
        method: 'GET',
        ...options,
      },
    );

    if (response.error) {
      throw new HTTPError(response.error);
    }

    return response.data;
  }

  async getMyPolls(
    page: number,
    options?: RequestInit,
  ): Promise<OffsetPage<Poll>> {
    const urlParams = new URLSearchParams({ page: String(page) });

    const response: APIResponse<OffsetPage<Poll>> = await apiFetch(
      `/polls/my-polls?${urlParams.toString()}`,
      {
        method: 'GET',
        ...options,
      },
    );

    if (response.error) {
      throw new HTTPError(response.error);
    }

    return response.data;
  }

  async getMyPollsStats(options?: RequestInit): Promise<MyPollsStats> {
    const response: APIResponse<MyPollsStats> = await apiFetch(
      '/polls/my-polls/stats',
      {
        method: 'GET',
        ...options,
      },
    );

    if (response.error) {
      throw new HTTPError(response.error);
    }

    return response.data;
  }

  async getById(id: string, options?: RequestInit): Promise<PollWithOptions> {
    const response: APIResponse<PollWithOptions> = await apiFetch(
      `/polls/${id}`,
      {
        method: 'GET',
        ...options,
      },
    );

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

  async update(id: string, updates: Partial<Poll>): Promise<Poll> {
    // TODO: Implement this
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
    // TODO: Implement this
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

  async getVotesForPoll(
    pollId: string,
    options?: RequestInit,
  ): Promise<CursorPage<PollVote>> {
    const response: APIResponse<CursorPage<PollVote>> = await apiFetch(
      `/polls/${pollId}/votes`,
      {
        method: 'GET',
        ...options,
      },
    );

    if (response.error) {
      throw new HTTPError(response.error);
    }

    return response.data;
  }

  async getVotesStatsForPoll(
    pollId: string,
    options?: RequestInit,
  ): Promise<PollVotesStats> {
    const response: APIResponse<PollVotesStats> = await apiFetch(
      `/polls/${pollId}/votes/stats`,
      {
        method: 'GET',
        ...options,
      },
    );

    if (response.error) {
      throw new HTTPError(response.error);
    }

    return response.data;
  }
}
