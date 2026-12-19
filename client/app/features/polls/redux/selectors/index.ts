import { createSelector } from '@reduxjs/toolkit';
import { CombinedPollDetails, PollVote, PollVoteSelection } from '../../types';
import { RootState } from '@/redux';

export const selectStats = createSelector(
  [(state: RootState) => state.poll.currentPoll],
  (currentPoll: CombinedPollDetails | null) => {
    if (!currentPoll) {
      return {
        totalVotes: 0,
        maxVotes: 0,
        optionIdToVotes: {} as Record<string, PollVote[]>,
      };
    }

    const { votes, voteSelections } = currentPoll;
    const votesMap = votes.reduce(
      (prev: Record<string, PollVote>, cur: PollVote) => {
        prev[cur.id] = cur;
        return prev;
      },
      {},
    );

    const optionIdToVotes = voteSelections.reduce(
      (prev: Record<string, PollVote[]>, cur: PollVoteSelection) => {
        if (!prev[cur.optionId]) {
          prev[cur.optionId] = [];
        }

        prev[cur.optionId].push(votesMap[cur.voteId]);
        return prev;
      },
      {},
    );

    let maxVotes = 0;
    for (const optionId in optionIdToVotes) {
      const optionVotes = (optionIdToVotes[optionId] || []).length;
      maxVotes = Math.max(maxVotes, optionVotes);
    }

    return {
      totalVotes: votes.length,
      maxVotes,
      optionIdToVotes,
    };
  },
);
