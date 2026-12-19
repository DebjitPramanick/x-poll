'use client';

import {
  type CombinedPollDetails,
  PollDetails,
  pollService,
  type SubmitVotePayload,
} from '@/features/polls';
import { usePoll } from '@/features/polls/hooks';
import { getErrorMsg } from '@/lib/utils';
import { toast } from 'sonner';

interface PollDetailsPageProps {
  pollId: string;
}

export default function PollDetailsPage({ pollId }: PollDetailsPageProps) {
  const {
    poll,
    pollOptions,
    votes,
    voteSelections,
    submittedVote,
    refreshVotes,
    isLoading,
    notFoundPoll,
  } = usePoll(pollId);

  const handleSubmitVote = async (payload: SubmitVotePayload) => {
    try {
      await pollService.submitVote(payload);
      await refreshVotes();
    } catch (error) {
      const msg = getErrorMsg(
        error,
        'Your vote was submitted, but the latest results could not be loaded.',
      );
      toast.error(msg);
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center">Loading poll...</div>;
  }

  if (notFoundPoll) {
    return <div className="p-8 text-center">Poll not found.</div>;
  }

  if (!poll) {
    return <div className="p-8 text-center">Unable to load poll.</div>;
  }

  const pollDetails: CombinedPollDetails = {
    poll,
    options: pollOptions,
    votes,
    voteSelections,
    submittedVote,
  };

  return (
    <PollDetails pollDetails={pollDetails} onSubmitVote={handleSubmitVote} />
  );
}
