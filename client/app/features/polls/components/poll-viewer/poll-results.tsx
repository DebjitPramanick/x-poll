import { Muted } from '@/components/typography';
import { PollOptionsStats, PollVote } from '../../types';

type PollResultsProps = {
  optionStats: PollOptionsStats[];
  userVote?: PollVote | null;
};

export function PollResults({
  optionStats,
  userVote = null,
}: PollResultsProps) {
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
      {optionStats.map((option) => {
        const { id: optionId, text, percentage: votePercentage } = option;

        const wasSelected = selectedOptionIds[optionId];
        const percentage = Math.round(votePercentage);

        return (
          <div
            key={option.id}
            className={`bg-card relative flex h-12 items-center gap-3 overflow-hidden rounded-2xl border px-4 ${wasSelected ? 'border-brand/70' : ''}`}
          >
            <div
              className={`${wasSelected ? 'bg-brand/20' : 'bg-white/10'} absolute top-0 left-0 h-full`}
              style={{ width: `${percentage}%` }}
            ></div>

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
