import { Check, Circle } from 'lucide-react';
import { Muted } from '@/components/typography';
import { Progress } from '@/components/ui';
import { useSelector } from 'react-redux';
import type { RootState } from '@/redux';
import { selectStats } from '../../redux';

type PollResultsProps = {
  selectedOptionIds?: string[];
};

export function PollResults({ selectedOptionIds = [] }: PollResultsProps) {
  const options = useSelector(
    (state: RootState) => state.poll.currentPoll!.options,
  );
  const { totalVotes, optionIdToVotes } = useSelector(selectStats);

  return (
    <div className="space-y-3">
      {options.map((option) => {
        const optionVotes = optionIdToVotes[option.id]?.length ?? 0;
        const percentage =
          totalVotes > 0 ? Math.round((optionVotes / totalVotes) * 100) : 0;
        const wasSelected = selectedOptionIds.includes(option.id);

        return (
          <div
            key={option.id}
            className="bg-card flex items-center gap-3 rounded-2xl border px-4 py-3"
          >
            <div
              className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${
                wasSelected
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-muted-foreground/40 text-transparent'
              }`}
            >
              {wasSelected ? (
                <Check className="size-3" strokeWidth={3} />
              ) : (
                <Circle className="size-2" />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <Muted className="text-foreground truncate leading-normal font-medium">
                  {option.text}
                </Muted>
                <Muted className="text-foreground shrink-0 leading-normal font-medium tabular-nums">
                  {percentage}%{' '}
                  <span className="text-muted-foreground">({optionVotes})</span>
                </Muted>
              </div>

              <Progress
                className="[&_[data-slot=progress-track]]:bg-muted gap-0 [&_[data-slot=progress-indicator]]:rounded-full [&_[data-slot=progress-track]]:h-2.5"
                value={percentage}
                aria-label={`${option.text}: ${percentage}% (${optionVotes} votes)`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
