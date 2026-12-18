import { CheckCircle2 } from 'lucide-react';
import { PollOption } from '../../types';

type PollResultsProps = {
  options: PollOption[];
  totalVotes: number;
  selectedOptionIds?: string[];
};

export function PollResults({
  options,
  totalVotes,
  selectedOptionIds = [],
}: PollResultsProps) {
  //   const sortedOptions = [...options].sort((a, b) => b.votes - a.votes);

  const maxVotes = Math.max(...options.map((option) => 4), 0);

  return (
    <div className="space-y-5">
      {options.map((option) => {
        const percentage = totalVotes > 0 ? Math.round(4 * 100) : 0;

        const isLeading = true; // option.votes === maxVotes && maxVotes > 0;
        const wasSelected = selectedOptionIds.includes(option.id);

        return (
          <div key={option.id} className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <span className="truncate text-sm font-medium">
                  {option.text}
                </span>

                {wasSelected && (
                  <CheckCircle2 className="text-primary size-4 shrink-0" />
                )}

                {isLeading && (
                  <span className="bg-primary/10 text-primary shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold">
                    Leading
                  </span>
                )}
              </div>

              <span className="shrink-0 text-sm font-semibold tabular-nums">
                {percentage}%
              </span>
            </div>

            <div
              className="bg-muted h-2.5 overflow-hidden rounded-full"
              role="progressbar"
              aria-label={`${option.text}: ${percentage}%`}
              aria-valuenow={percentage}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="bg-primary h-full rounded-full transition-[width] duration-700 ease-out"
                style={{ width: `${percentage}%` }}
              />
            </div>

            <p className="text-muted-foreground text-xs">
              {/* {option.votes.toLocaleString()} votes */}
            </p>
          </div>
        );
      })}
    </div>
  );
}
