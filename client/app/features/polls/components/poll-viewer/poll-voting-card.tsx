'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, LockKeyhole, Vote } from 'lucide-react';
import { PollOptionItem } from './poll-option-item';
import { PollResults } from './poll-results';
import {
  Poll,
  PollOption,
  SubmitVotePayload,
  PollVote,
  CombinedPollDetails,
} from '../../types';
import { getPollStatus } from '../../utils';

type PollVotingCardProps = {
  pollDetails: CombinedPollDetails;
  onSubmitVote: (payload: SubmitVotePayload) => Promise<void>;
};

export function PollVotingCard({
  pollDetails,
  onSubmitVote,
}: PollVotingCardProps) {
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { poll, options, votes } = pollDetails;

  const pollStatus = getPollStatus(poll);

  const canVote = pollStatus === 'active' && !hasSubmitted;
  const isMultipleChoice = poll.type === 'multiple_choice';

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
    } catch {
      setError("We couldn't submit your vote. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const showResults = hasSubmitted || pollStatus === 'ended';

  return (
    <section className="bg-card rounded-2xl border shadow-sm">
      <div className="flex items-center justify-between border-b px-5 py-4">
        <div>
          <h2 className="font-semibold">
            {showResults ? 'Poll results' : 'Cast your vote'}
          </h2>
          <p className="text-muted-foreground mt-1 text-xs">
            {showResults
              ? `${votes.toLocaleString()} people participated`
              : isMultipleChoice
                ? `Select up to ${poll.settings.maxSelections ?? options.length} options`
                : 'Choose one option'}
          </p>
        </div>

        <div className="bg-primary/10 flex size-10 items-center justify-center rounded-xl">
          {showResults ? (
            <CheckCircle2 className="text-primary size-5" />
          ) : (
            <Vote className="text-primary size-5" />
          )}
        </div>
      </div>

      <div className="space-y-4 p-5">
        {showResults ? (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <PollResults
              options={options}
              totalVotes={votes.length}
              selectedOptionIds={hasSubmitted ? selectedOptionIds : []}
            />
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {options.map((option) => (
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
              <p role="alert" className="text-destructive text-sm">
                {error}
              </p>
            )}

            {pollStatus === 'upcoming' && (
              <div className="bg-muted text-muted-foreground flex items-center gap-2 rounded-lg p-3 text-sm">
                <LockKeyhole className="size-4" />
                Voting hasn&apos;t started yet.
              </div>
            )}

            {pollStatus === 'active' && (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!selectedOptionIds.length || isSubmitting}
                className="bg-primary text-primary-foreground flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-200 hover:opacity-90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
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
              </button>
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
              <p className="text-sm font-semibold">Vote submitted!</p>
              <p className="text-muted-foreground mt-1 text-xs">
                Thank you for participating in this poll.
              </p>
            </div>
          </div>
        )}

        {pollStatus === 'ended' && (
          <p className="text-muted-foreground text-center text-xs">
            This poll has ended. Voting is closed.
          </p>
        )}
      </div>
    </section>
  );
}
