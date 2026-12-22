// import { getNowISO } from '@/lib/date';
// import type {
//   Poll,
//   PollCreate,
//   PollOption,
//   PollVote,
//   PollVoteSelection,
// } from '../types';
// import { db } from '@/database';
// import type { PollRepository } from './poll.repository';
// import { getVoterKey } from '../utils';

// export class DexiePollRepository implements PollRepository {
//   async getAll(): Promise<Poll[]> {
//     return db.polls.toArray();
//   }

//   async getById(id: string): Promise<Poll | null> {
//     const poll = await db.polls.get(id);
//     return poll ?? null;
//   }

//   async getOptions(id: string): Promise<PollOption[]> {
//     const options = await db.pollOptions
//       .where('pollId')
//       .equals(id)
//       .sortBy('position');
//     return options ?? [];
//   }

//   async create(poll: PollCreate): Promise<Poll> {
//     const { options, ...rest } = poll;

//     const nowISO = getNowISO();

//     const newPoll: Poll = {
//       id: crypto.randomUUID(),
//       createdAt: nowISO,
//       updatedAt: nowISO,
//       ...rest,
//     };

//     const pollOptions: PollOption[] = options.map((option) => ({
//       ...option,
//       id: crypto.randomUUID(),
//       pollId: newPoll.id,
//       createdAt: nowISO,
//       updatedAt: nowISO,
//     }));

//     await db.transaction('rw', db.polls, db.pollOptions, async () => {
//       await db.polls.add(newPoll);
//       await db.pollOptions.bulkAdd(pollOptions);
//     });
//     return newPoll;
//   }

//   async update(id: string, updates: Partial<Poll>): Promise<Poll> {
//     const existingPoll = await db.polls.get(id);

//     if (!existingPoll) {
//       throw new Error('Poll not found');
//     }

//     const updatedPoll: Poll = {
//       ...existingPoll,
//       ...updates,
//       id,
//       updatedAt: getNowISO(),
//     };

//     await db.polls.put(updatedPoll);

//     return updatedPoll;
//   }

//   async delete(id: string): Promise<void> {
//     await db.polls.delete(id);
//   }

//   async getVotes(
//     pollId: string,
//     voterId?: string,
//   ): Promise<{
//     votes: PollVote[];
//     selections: PollVoteSelection[];
//     submittedVote?: PollVote;
//   }> {
//     const voterKey = getVoterKey(pollId, voterId);
//     return await db.transaction('r', db.votes, db.voteSelections, async () => {
//       const votes = await db.votes
//         .where('pollId')
//         .equals(pollId)
//         .sortBy('createdAt');

//       const submittedVote = await db.votes
//         .where('[pollId+voterKey]')
//         .equals([pollId, voterKey])
//         .first();

//       const voteIds = votes.map((vote) => vote.id);

//       // Fetch selections belonging to those votes
//       const selections = voteIds.length
//         ? await db.voteSelections.where('voteId').anyOf(voteIds).toArray()
//         : [];

//       return {
//         votes,
//         selections,
//         submittedVote,
//       };
//     });
//   }

//   async submitVote({
//     pollId,
//     optionIds,
//     voterId,
//   }: {
//     pollId: string;
//     optionIds: string[];
//     voterId?: string;
//   }): Promise<PollVote | null> {
//     const nowISO = getNowISO();

//     const voterKey = getVoterKey(pollId, voterId);

//     const newVote: PollVote = {
//       id: crypto.randomUUID(),
//       pollId,
//       voterId,
//       voterKey,
//       createdAt: nowISO,
//       updatedAt: nowISO,
//     };

//     const newVoteSelections: PollVoteSelection[] = optionIds.map((oid) => ({
//       id: crypto.randomUUID(),
//       voteId: newVote.id,
//       optionId: oid,
//       createdAt: nowISO,
//     }));

//     await db.transaction('rw', db.votes, db.voteSelections, async () => {
//       await db.votes.add(newVote);
//       await db.voteSelections.bulkAdd(newVoteSelections);
//     });

//     return newVote;
//   }
// }
