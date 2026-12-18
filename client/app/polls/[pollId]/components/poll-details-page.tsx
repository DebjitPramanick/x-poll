'use client';

import {
  CombinedPollDetails,
  PollDetails,
  SubmitVotePayload,
} from '@/features/polls';
import { usePoll } from '@/features/polls/hooks';

interface PollDetailsPageProps {
  pollId: string;
}

export default function PollDetailsPage({ pollId }: PollDetailsPageProps) {
  const { poll, pollOptions, isLoading, notFoundPoll } = usePoll(pollId);

  const handleSubmitVote = async (payload: SubmitVotePayload) => {
    // TODO: Connect your vote service.
    console.log(payload);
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
    options: pollOptions || [],
    votes: [],
    voteSelections: [],
  };

  return (
    <PollDetails pollDetails={pollDetails} onSubmitVote={handleSubmitVote} />
  );
}
