'use client';

import {
  PollDetails,
  pollService,
  PollVote,
  PollVotesStats,
  PollWithOptions,
  type SubmitVotePayload,
} from '@/features/polls';
import { getErrorMsg } from '@/lib/generic';
import { toast } from 'sonner';
import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout';
import { Button } from '@/components/ui';
import { Share2 } from 'lucide-react';

interface PollDetailsPageProps {
  poll: PollWithOptions;
}

export default function PollDetailsPage({
  poll: currentPoll,
}: PollDetailsPageProps) {
  const [votes, setVotes] = useState<PollVote[]>([]);
  const [votesStats, setVotesStats] = useState<PollVotesStats | null>(null);

  const handleSubmitVote = async (payload: SubmitVotePayload) => {
    try {
      await pollService.submitVote(payload);
      await fetchVotesForPoll();
    } catch (error) {
      const msg = getErrorMsg(
        error,
        'Your vote was submitted, but the latest results could not be loaded.',
      );
      toast.error(msg);
    }
  };

  const fetchVotesForPoll = async () => {
    try {
      const response = await pollService.getVotesForPoll(currentPoll.id);
      setVotes(response.items);
    } catch (error) {
      const msg = getErrorMsg(error, 'Failed to load votes for poll.');
      toast.error(msg);
    }
  };

  const fetchVotesStatsForPoll = async () => {
    try {
      const response = await pollService.getVotesStatsForPoll(currentPoll.id);
      setVotesStats(response);
    } catch (error) {
      const msg = getErrorMsg(error, 'Failed to load votes stats for poll.');
      toast.error(msg);
    }
  };

  const handleShare = async () => {
    if (!currentPoll) {
      toast.error('No poll found to share.');
      return;
    }

    const url = window.location.href;

    if (navigator.share) {
      await navigator.share({ title: currentPoll.title, url });
    } else {
      await navigator.clipboard.writeText(url);
    }
  };

  useEffect(() => {
    fetchVotesForPoll();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchVotesStatsForPoll();
  }, []);

  if (!votesStats) {
    return null;
  }

  return (
    <>
      <PageHeader
        title="Poll Details"
        showBack
        actionNode={
          <Button onClick={handleShare}>
            <Share2 className="size-4" />
            Share poll
          </Button>
        }
      />
      <PollDetails
        poll={currentPoll}
        votes={votes}
        votesStats={votesStats}
        onSubmitVote={handleSubmitVote}
      />
      ;
    </>
  );
}
