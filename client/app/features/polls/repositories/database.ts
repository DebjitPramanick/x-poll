import type { Poll } from '../types';
import Dexie, { type EntityTable } from 'dexie';

class XPollDatabase extends Dexie {
  polls!: EntityTable<Poll, 'id'>;

  constructor() {
    super('x-poll-db');

    this.version(1).stores({
      polls: 'id, ownerId, publicationStatus, createdAt, startDate, endDate',
    });
  }
}

export const db = new XPollDatabase();
