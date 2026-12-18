import { useEffect, useState } from 'react';
import { Poll, PollOption } from '../types';
import { pollService } from '../services';
import { toast } from 'sonner';
import { getErrorMsg } from '@/lib/utils';

export const usePoll = (pollId: string) => {
  const [poll, setPoll] = useState<Poll | null>(null);
  const [pollOptions, setPollOptions] = useState<PollOption[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFoundPoll, setNotFoundPoll] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchPoll() {
      try {
        const promises = [
          pollService.getPollById(pollId),
          pollService.getPollOptions(pollId),
        ];

        const [poll, pollOptions] = await Promise.all(promises);

        if (cancelled) return;

        if (!poll) {
          setNotFoundPoll(true);
          return;
        }

        setPoll(poll as Poll);
        setPollOptions(pollOptions as PollOption[]);
      } catch (error) {
        const msg = getErrorMsg(error, 'Failed to fetch poll and options');
        toast.error(msg);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchPoll();

    return () => {
      cancelled = true;
    };
  }, [pollId]);

  return {
    poll,
    pollOptions,

    isLoading,
    notFoundPoll,
  };
};
