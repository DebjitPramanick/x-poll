import type { Poll, PollOption, PollVote, PollVoteSelection } from '../types';
import Dexie, { type EntityTable } from 'dexie';

class XPollDatabase extends Dexie {
  polls!: EntityTable<Poll, 'id'>;
  pollOptions!: EntityTable<PollOption, 'id'>;
  votes!: EntityTable<PollVote, 'id'>;
  voteSelections!: EntityTable<PollVoteSelection, 'id'>;

  constructor() {
    super('x-poll-db');

    this.version(2).stores({
      polls: 'id, ownerId, publicationStatus, createdAt, startDate, endDate',

      pollOptions: 'id, pollId, [pollId+position]',

      votes: 'id, pollId, voterId, createdAt, &[pollId+voterKey]',

      voteSelections: 'id, voteId, optionId, [voteId+optionId]',
    });
  }
}

export const db = new XPollDatabase();
