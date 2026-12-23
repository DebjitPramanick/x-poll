import { Muted } from '@/components/typography';
import { PollVotesStats } from '../../types';

type PollResultsProps = {
  votesStats: PollVotesStats;
};

export function PollResults({ votesStats }: PollResultsProps) {
  const { options, userVote } = votesStats;

  const selectedOptionIds: Record<string, boolean> =
    userVote?.selections.reduce(
      (prev, selection) => {
        prev[selection.optionId] = true;
        return prev;
      },
      {} as Record<string, boolean>,
    ) ?? {};

  return (
    <div className="space-y-3">
      {options.map((option) => {
        const { id: optionId, text, percentage: votePercentage } = option;

        const wasSelected = selectedOptionIds[optionId];
        const percentage = Math.round(votePercentage);

        return (
          <div
            key={option.id}
            className={`bg-card relative flex h-12 items-center gap-3 overflow-hidden rounded-2xl border px-4 ${wasSelected ? 'border-coral/40' : ''}`}
          >
            <div
              className={`${wasSelected ? 'bg-coral/10' : 'bg-black/10'} absolute top-0 left-0 h-full`}
              style={{ width: `${percentage}%` }}
            ></div>
            <div
              className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${
                wasSelected
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-muted-foreground/40 text-transparent'
              }`}
            >
              {/* {wasSelected ? (
                <Check className="size-3" />
              ) : (
                <Circle className="size-4" />
              )} */}
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <Muted className="text-foreground truncate leading-normal font-medium">
                  {text}
                </Muted>
                <Muted className="text-foreground shrink-0 leading-normal font-medium tabular-nums">
                  {percentage}%{' '}
                </Muted>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
