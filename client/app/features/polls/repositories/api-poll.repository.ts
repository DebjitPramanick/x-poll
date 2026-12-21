import { getNowISO } from '@/lib/date';
import type {
  Poll,
  PollCreate,
  PollOption,
  PollVote,
  PollVoteSelection,
} from '../types';
import { db } from '@/database';
import type { PollRepository } from './poll.repository';
import { getVoterKey } from '../utils';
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

  async getAll(): Promise<Poll[]> {
    return db.polls.toArray();
  }

  async getById(id: string): Promise<Poll | null> {
    const poll = await db.polls.get(id);
    return poll ?? null;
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

  async getVotes(
    pollId: string,
    voterId?: string,
  ): Promise<{
    votes: PollVote[];
    selections: PollVoteSelection[];
    submittedVote?: PollVote;
  }> {
    const voterKey = getVoterKey(pollId, voterId);
    return await db.transaction('r', db.votes, db.voteSelections, async () => {
      const votes = await db.votes
        .where('pollId')
        .equals(pollId)
        .sortBy('createdAt');

      const submittedVote = await db.votes
        .where('[pollId+voterKey]')
        .equals([pollId, voterKey])
        .first();

      const voteIds = votes.map((vote) => vote.id);

      // Fetch selections belonging to those votes
      const selections = voteIds.length
        ? await db.voteSelections.where('voteId').anyOf(voteIds).toArray()
        : [];

      return {
        votes,
        selections,
        submittedVote,
      };
    });
  }

  async submitVote({
    pollId,
    optionIds,
    voterId,
  }: {
    pollId: string;
    optionIds: string[];
    voterId?: string;
  }): Promise<PollVote | null> {
    const nowISO = getNowISO();

    const voterKey = getVoterKey(pollId, voterId);

    const newVote: PollVote = {
      id: crypto.randomUUID(),
      pollId,
      voterId,
      voterKey,
      createdAt: nowISO,
      updatedAt: nowISO,
    };

    const newVoteSelections: PollVoteSelection[] = optionIds.map((oid) => ({
      id: crypto.randomUUID(),
      voteId: newVote.id,
      optionId: oid,
      createdAt: nowISO,
    }));

    await db.transaction('rw', db.votes, db.voteSelections, async () => {
      await db.votes.add(newVote);
      await db.voteSelections.bulkAdd(newVoteSelections);
    });

    return newVote;
  }
}
