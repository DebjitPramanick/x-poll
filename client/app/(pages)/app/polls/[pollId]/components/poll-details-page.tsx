'use client';

import {
  fetchPollDetails,
  PollDetails,
  pollService,
  type SubmitVotePayload,
} from '@/features/polls';
import { getErrorMsg } from '@/lib/generic';
import { toast } from 'sonner';
import { Muted } from '@/components/typography';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import { AppDispatch, RootState } from '@/redux';
import { PageHeader } from '@/components/layout';
import { Button } from '@/components/ui';
import { Share2 } from 'lucide-react';

interface PollDetailsPageProps {
  pollId: string;
}

export default function PollDetailsPage({ pollId }: PollDetailsPageProps) {
  const { currentPoll, currentPollError, currentPollLoading } = useSelector(
    (state: RootState) => state.poll,
  );

  const dispatch = useDispatch<AppDispatch>();

  const handleSubmitVote = async (payload: SubmitVotePayload) => {
    try {
      await pollService.submitVote(payload);
      await getPollDetails();
    } catch (error) {
      const msg = getErrorMsg(
        error,
        'Your vote was submitted, but the latest results could not be loaded.',
      );
      toast.error(msg);
    }
  };

  const getPollDetails = async () => {
    try {
      await dispatch(fetchPollDetails(pollId));
    } catch (error) {
      const msg = getErrorMsg(error, 'Failed to load poll details.');
      toast.error(msg);
    }
  };

  const handleShare = async () => {
    if (!currentPoll) {
      toast.error('No poll found to share.');
      return;
    }

    const { poll } = currentPoll;

    const url = window.location.href;

    if (navigator.share) {
      await navigator.share({ title: poll.title, url });
    } else {
      await navigator.clipboard.writeText(url);
    }
  };

  useEffect(() => {
    getPollDetails();
  }, [pollId]);

  if (currentPollLoading) {
    return <Muted className="p-8 text-center">Loading poll...</Muted>;
  }

  if (currentPollError || !currentPoll) {
    return <Muted className="p-8 text-center">{currentPollError}</Muted>;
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
      <PollDetails onSubmitVote={handleSubmitVote} />;
    </>
  );
}
