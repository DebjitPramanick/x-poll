import { CheckCircle2 } from 'lucide-react';
import { Badge, Progress } from '@/components/ui';
import { Muted } from '@/components/typography';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux';
import { selectStats } from '../../redux';

type PollResultsProps = {
  selectedOptionIds?: string[];
};

export function PollResults({ selectedOptionIds = [] }: PollResultsProps) {
  const options = useSelector(
    (state: RootState) => state.poll.currentPoll!.options,
  );
  const { totalVotes, maxVotes, optionIdToVotes } = useSelector(
    (state: RootState) => selectStats(state),
  );

  return (
    <div className="space-y-5">
      {options.map((option) => {
        const totalVotesForOption = optionIdToVotes[option.id]?.length || 0;
        const percentage =
          totalVotes > 0
            ? Math.round((totalVotesForOption / totalVotes) * 100)
            : 0;

        const isLeading = totalVotesForOption === maxVotes && maxVotes > 0;
        const wasSelected = selectedOptionIds.includes(option.id);

        return (
          <div key={option.id} className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <Muted className="text-foreground truncate font-medium">
                  {option.text}
                </Muted>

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
