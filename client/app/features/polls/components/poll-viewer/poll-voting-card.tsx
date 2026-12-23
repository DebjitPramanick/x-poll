'use client';

import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Loader2, LockKeyhole, Vote } from 'lucide-react';
import { PollOptionItem } from './poll-option-item';
import { PollResults } from './poll-results';
import { Button, Card, CardContent } from '@/components/ui';
import { H3, Muted } from '@/components/typography';
import {
  PollVotesStats,
  PollWithOptions,
  SubmitVotePayload,
} from '../../types';
import { getPollStatus } from '../../utils';
import { getErrorMsg } from '@/lib/generic';
import { PollChoices, PollStatus } from '../../constants';

type PollVotingCardProps = {
  poll: PollWithOptions;
  votesStats: PollVotesStats;
  onSubmitVote: (payload: SubmitVotePayload) => Promise<void>;
};

export function PollVotingCard({
  poll,
  votesStats,
  onSubmitVote,
}: PollVotingCardProps) {
  const { userVote } = votesStats;
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOptionSelect = (optionId: string) => {
    if (!canVote || isSubmitting) return;

    setError(null);

    if (!isMultipleChoice) {
      setSelectedOptionIds([optionId]);
      return;
    }

    setSelectedOptionIds((current) => {
      const alreadySelected = current.includes(optionId);

      if (alreadySelected) {
        return current.filter((id) => id !== optionId);
      }

      const maxSelections = poll.settings.maxSelections;

      if (maxSelections && current.length >= maxSelections) {
        setError(`You can select up to ${maxSelections} options.`);
        return current;
      }

      return [...current, optionId];
    });
  };

  const handleSubmit = async () => {
    if (!selectedOptionIds.length || isSubmitting || !canVote) return;

    setIsSubmitting(true);
    setError(null);

    try {
      await onSubmitVote({
        pollId: poll.id,
        optionIds: selectedOptionIds,
      });

      setHasSubmitted(true);
    } catch (error) {
      setError(
        getErrorMsg(error, "We couldn't submit your vote. Please try again."),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (userVote) {
      const selectionIds = userVote.selections
        .filter((selection) => selection.voteId === userVote.id)
        .map((selection) => selection.optionId);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedOptionIds(selectionIds);
      setHasSubmitted(true);
    }
  }, [userVote]);

  const pollStatus = useMemo(() => {
    return getPollStatus(poll);
  }, [poll]);

  const showResults = useMemo(() => {
    const showResultsBeforeEnd = poll.settings.showResultsBeforeEnd;
    if (showResultsBeforeEnd) {
      return hasSubmitted || pollStatus === PollStatus.ENDED;
    }
    return pollStatus === PollStatus.ENDED;
  }, [hasSubmitted, pollStatus, poll.settings.showResultsBeforeEnd]);

  const canVote = pollStatus === PollStatus.ACTIVE && !hasSubmitted;
  const isMultipleChoice = poll.type === PollChoices.MULTIPLE_CHOICE;
  const showSubmitBtn = pollStatus === PollStatus.ACTIVE && !hasSubmitted;

  return (
    <Card className="gap-0 rounded-none border-0 bg-transparent py-0 shadow-none ring-0">
      <CardContent className="space-y-4 px-0">
        {showResults ? (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <PollResults
              optionStats={votesStats.options}
              userVote={votesStats.userVote}
            />
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {poll.options.map((option) => (
                <PollOptionItem
                  key={option.id}
                  text={option.text}
                  selected={selectedOptionIds.includes(option.id)}
                  disabled={!canVote || isSubmitting}
                  onClick={() => handleOptionSelect(option.id)}
                />
              ))}
            </div>

            {error && (
              <Muted role="alert" className="text-destructive">
                {error}
              </Muted>
            )}

            {pollStatus === PollStatus.UPCOMING && (
              <div className="bg-muted text-muted-foreground flex items-center gap-2 rounded-lg p-3 text-sm">
                <LockKeyhole className="size-4" />
                Voting hasn&apos;t started yet.
              </div>
            )}

            {showSubmitBtn && (
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={!selectedOptionIds.length || isSubmitting}
                className="h-auto w-full rounded-xl px-5 py-3 font-semibold duration-200 active:scale-[0.99]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Submitting your vote...
                  </>
                ) : (
                  <>
                    Submit vote
                    <Vote className="size-4" />
                  </>
                )}
              </Button>
            )}
          </>
        )}

        {hasSubmitted && (
          <div
            role="status"
            className="animate-in fade-in slide-in-from-bottom-2 flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 duration-300"
          >
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
            <div>
              <H3 className="text-sm">Vote submitted!</H3>
              <Muted className="mt-1 text-xs">
                Thank you for participating in this poll.
              </Muted>
            </div>
          </div>
        )}

        {pollStatus === PollStatus.ENDED && (
          <Muted className="text-center text-xs">
            This poll has ended. Voting is closed.
          </Muted>
        )}
      </CardContent>
    </Card>
  );
}
