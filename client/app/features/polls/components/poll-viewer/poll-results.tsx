import { CheckCircle2 } from 'lucide-react';
import { Badge, Progress } from '@/components/ui';
import { Muted } from '@/components/typography';
import type { PollOption } from '../../types';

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
                  <Badge variant="secondary" className="text-primary">
                    Leading
                  </Badge>
                )}
              </div>

              <Muted className="text-foreground shrink-0 font-semibold tabular-nums">
                {percentage}%
              </Muted>
            </div>

            <Progress
              className="gap-0 [&_[data-slot=progress-track]]:h-2.5"
              value={percentage}
              aria-label={`${option.text}: ${percentage}%`}
            />
          </div>
        );
      })}
    </div>
  );
}
