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
import { Muted } from '@/components/typography';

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
    return <Muted className="p-8 text-center">Loading poll...</Muted>;
  }

  if (notFoundPoll) {
    return <Muted className="p-8 text-center">Poll not found.</Muted>;
  }

  if (!poll) {
    return <Muted className="p-8 text-center">Unable to load poll.</Muted>;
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
