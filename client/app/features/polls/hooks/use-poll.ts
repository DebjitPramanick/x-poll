import { useCallback, useEffect, useState } from 'react';
import type { Poll, PollOption, PollVote, PollVoteSelection } from '../types';
import { pollService } from '../services';
import { toast } from 'sonner';
import { getErrorMsg } from '@/lib/utils';

export const usePoll = (pollId: string) => {
  const [poll, setPoll] = useState<Poll | null>(null);
  const [pollOptions, setPollOptions] = useState<PollOption[]>([]);
  const [votes, setVotes] = useState<PollVote[]>([]);
  const [submittedVote, setSubmittedVote] = useState<PollVote | undefined>();

  const [voteSelections, setVoteSelections] = useState<PollVoteSelection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFoundPoll, setNotFoundPoll] = useState(false);

  const refreshVotes = useCallback(async () => {
    const pollVotes = await pollService.getPollVotes(pollId);
    setVotes(pollVotes.votes);
    setVoteSelections(pollVotes.selections);
  }, [pollId]);

  useEffect(() => {
    let cancelled = false;

    async function fetchPoll() {
      try {
        const promises = [
          pollService.getPollById(pollId),
          pollService.getPollOptions(pollId),
          pollService.getPollVotes(pollId),
        ] as const;

        const [poll, pollOptions, pollVotes] = await Promise.all(promises);

        if (cancelled) return;

        if (!poll) {
          setNotFoundPoll(true);
          return;
        }

        setPoll(poll as Poll);
        setPollOptions(pollOptions as PollOption[]);
        setVotes(pollVotes.votes);
        setVoteSelections(pollVotes.selections);
        setSubmittedVote(pollVotes.submittedVote);
      } catch (error) {
        const msg = getErrorMsg(
          error,
          'Failed to fetch poll, options and votes.',
        );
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
    votes,
    voteSelections,
    submittedVote,
    refreshVotes,

    isLoading,
    notFoundPoll,
  };
};
