import { CheckCircle2 } from 'lucide-react';
import { Badge, Progress } from '@/components/ui';
import { Muted } from '@/components/typography';
import type { PollOption, PollVote, PollVoteSelection } from '../../types';
import { useMemo } from 'react';

type PollResultsProps = {
  options: PollOption[];
  votes: PollVote[];
  voteSelections: PollVoteSelection[];
  selectedOptionIds?: string[];
};

export function PollResults({
  options,
  votes,
  voteSelections,
  selectedOptionIds = [],
}: PollResultsProps) {
  const { totalVotes, maxVotes, optionIdToVotes } = useMemo(() => {
    const votesMap = votes.reduce(
      (prev: Record<string, PollVote>, cur: PollVote) => {
        prev[cur.id] = cur;
        return prev;
      },
      {},
    );

    const optionIdToVotes = voteSelections.reduce(
      (prev: Record<string, PollVote[]>, cur: PollVoteSelection) => {
        if (!prev[cur.optionId]) {
          prev[cur.optionId] = [];
        }

        prev[cur.optionId].push(votesMap[cur.voteId]);
        return prev;
      },
      {},
    );

    let maxVotes = 0;
    for (const optionId in optionIdToVotes) {
      const optionVotes = (optionIdToVotes[optionId] || []).length;
      maxVotes = Math.max(maxVotes, optionVotes);
    }

    return {
      totalVotes: votes.length,
      maxVotes,
      optionIdToVotes,
    };
  }, [votes, voteSelections]);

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
                <Muted className="truncate text-foreground font-medium">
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
