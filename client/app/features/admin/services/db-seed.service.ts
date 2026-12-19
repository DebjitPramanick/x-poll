import { db } from '@/database';
import { ADMIN_EMAIL } from '@/features/users/constants';
import type {
  Poll,
  PollOption,
  PollVote,
  PollVoteSelection,
} from '@/features/polls';

import { SEED_USERS, SEED_POLL_DEFINITIONS } from '../data';
import type { DatabaseStats, SeedProgress } from '../types';
import { getAvatarUrl } from '@/lib/utils';

type ProgressCallback = (progress: SeedProgress) => void;

function getPollDates(status: 'active' | 'upcoming' | 'ended') {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  if (status === 'upcoming') {
    return {
      startDate: new Date(now + 3 * day).toISOString(),
      endDate: new Date(now + 10 * day).toISOString(),
    };
  }

  if (status === 'ended') {
    return {
      startDate: new Date(now - 10 * day).toISOString(),
      endDate: new Date(now - 3 * day).toISOString(),
    };
  }

  return {
    startDate: new Date(now - 2 * day).toISOString(),
    endDate: new Date(now + 5 * day).toISOString(),
  };
}

function createPollRecords() {
  const now = new Date().toISOString();

  const polls: Poll[] = SEED_POLL_DEFINITIONS.map((definition) => {
    const dates = getPollDates(definition.status);

    return {
      id: definition.id,
      title: definition.title,
      description: definition.description,
      type: definition.type,
      ownerId: definition.ownerId,
      visibility: definition.visibility,
      publicationStatus: 'published',
      startDate: dates.startDate,
      endDate: dates.endDate,
      createdAt: now,
      updatedAt: now,
      settings: {
        allowMultipleSelections: definition.type === 'multiple_choice',
        maxSelections: definition.type === 'multiple_choice' ? 3 : undefined,
        allowVoteChange: true,
        showResultsBeforeEnd: true,
        showVoterIdentity: false,
        requireAuthentication: true,
      },
    } as Poll;
  });

  const options: PollOption[] = SEED_POLL_DEFINITIONS.flatMap((definition) =>
    definition.options.map((text, index) => ({
      id: `${definition.id}-option-${index + 1}`,
      pollId: definition.id,
      text,
      position: index,
      createdAt: now,
      updatedAt: now,
    })),
  );

  return { polls, options };
}

function createVoteRecords(options: PollOption[]): {
  votes: PollVote[];
  selections: PollVoteSelection[];
} {
  const votes: PollVote[] = [];
  const selections: PollVoteSelection[] = [];

  const viewers = SEED_USERS.filter((user) => user.role === 'VIEWER');

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  SEED_POLL_DEFINITIONS.forEach((poll) => {
    if (poll.status === 'upcoming') return;

    const pollOptions = options.filter((option) => option.pollId === poll.id);

    // Different vote counts per poll make the demo data varied.
    const voteCount = Math.floor(Math.random() * viewers.length);

    viewers.slice(0, voteCount).forEach((viewer, voterIndex) => {
      const voteId = `${poll.id}-vote-${viewer.id}`;

      const createdAt = new Date(now - (voterIndex + 1) * day).toISOString();

      votes.push({
        id: voteId,
        pollId: poll.id,
        voterId: viewer.id,
        voterKey: `user:${viewer.id}`,
        createdAt,
        updatedAt: createdAt,
      });

      const pollOptionIdx = Math.floor(
        Math.random() * (pollOptions.length - 1),
      );

      const selectedOptions =
        poll.type === 'multiple_choice'
          ? [
              pollOptions[pollOptionIdx],
              pollOptions[(pollOptionIdx + 1) % pollOptions.length],
            ]
          : [pollOptions[pollOptionIdx]];

      selectedOptions.forEach((option, selectionIndex) => {
        selections.push({
          id: `${voteId}-selection-${selectionIndex + 1}`,
          voteId,
          optionId: option.id,
          createdAt,
        });
      });
    });
  });

  return { votes, selections };
}

export async function getDatabaseStats(): Promise<DatabaseStats> {
  const [users, demoUsers, polls, options, votes, selections] =
    await Promise.all([
      db.users.count(),
      db.users.where('email').notEqual(ADMIN_EMAIL).count(),
      db.polls.count(),
      db.pollOptions.count(),
      db.votes.count(),
      db.voteSelections.count(),
    ]);

  const hasDemoData =
    demoUsers > 0 || polls > 0 || options > 0 || votes > 0 || selections > 0;

  return { users, polls, options, votes, selections, hasDemoData };
}

export async function generateDemoData(
  onProgress: ProgressCallback,
): Promise<void> {
  try {
    const existingUsers = await db.users
      .where('id')
      .startsWith('seed-user-')
      .toArray();

    if (existingUsers.some((user) => user.email !== ADMIN_EMAIL)) {
      throw new Error(
        'Demo data already exists. Reset the database before generating it again.',
      );
    }

    const { polls, options } = createPollRecords();
    const { votes, selections } = createVoteRecords(options);

    const total = 5;

    const usersToAdd = SEED_USERS.map((user) => ({
      ...user,
      avatarUrl: getAvatarUrl(user.email),
    }));

    await db.transaction(
      'rw',
      [db.users, db.polls, db.pollOptions, db.votes, db.voteSelections],
      async () => {
        onProgress({
          step: 'users',
          message: 'Creating demo users...',
          completed: 0,
          total,
        });
        await db.users.bulkAdd(usersToAdd);

        onProgress({
          step: 'polls',
          message: 'Creating polls...',
          completed: 1,
          total,
        });
        await db.polls.bulkAdd(polls);

        onProgress({
          step: 'options',
          message: 'Creating poll options...',
          completed: 2,
          total,
        });
        await db.pollOptions.bulkAdd(options);

        onProgress({
          step: 'votes',
          message: 'Creating votes...',
          completed: 3,
          total,
        });
        await db.votes.bulkAdd(votes);

        onProgress({
          step: 'selections',
          message: 'Creating vote selections...',
          completed: 4,
          total,
        });
        await db.voteSelections.bulkAdd(selections);
      },
    );

    onProgress({
      step: 'complete',
      message: 'Demo data generated successfully!',
      completed: total,
      total,
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
}

export async function resetDatabase(
  onProgress: ProgressCallback,
): Promise<void> {
  onProgress({
    step: 'users',
    message: 'Clearing demo records and preserving the admin account...',
    completed: 0,
    total: 1,
  });

  await db.transaction(
    'rw',
    [db.users, db.polls, db.pollOptions, db.votes, db.voteSelections],
    async () => {
      const existingAdmin = await db.users
        .where('email')
        .equals(ADMIN_EMAIL)
        .first();
      const adminUser =
        existingAdmin ?? SEED_USERS.find((user) => user.email === ADMIN_EMAIL);

      await Promise.all([
        db.voteSelections.clear(),
        db.votes.clear(),
        db.pollOptions.clear(),
        db.polls.clear(),
      ]);

      await db.users.clear();
      if (adminUser) await db.users.put(adminUser);
    },
  );

  onProgress({
    step: 'complete',
    message: 'Demo records cleared. The admin account is ready to log in.',
    completed: 1,
    total: 1,
  });
}
