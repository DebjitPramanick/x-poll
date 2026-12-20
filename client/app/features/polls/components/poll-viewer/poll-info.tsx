import { H2, H3, Muted, P } from '@/components/typography';
import { Badge, Card, CardContent } from '@/components/ui';
import { useCountDown } from '@/hooks';
import { RootState } from '@/redux';
import { CalendarClock, CircleHelp, Hourglass } from 'lucide-react';
import { useSelector } from 'react-redux';
import { PollChoices, PollStatus } from '../../constants';
import { getPollStatus, getVotingStatusBadgeConfig } from '../../utils';
import { getTimeRemaining } from '@/lib/date';

export const PollInfo = () => {
  const { poll, options } = useSelector(
    (state: RootState) => state.poll.currentPoll!,
  );

  const pollStatus = getPollStatus(poll);
  const timeLeftInSeconds = useCountDown({
    deadline: new Date(poll.endDate),
    start: pollStatus === PollStatus.ACTIVE,
  });

  const votingStatusConfig = getVotingStatusBadgeConfig(pollStatus);

  return (
    <Card className="gap-0 rounded-2xl py-0 shadow-sm">
      <CardContent className="p-5 sm:p-6">
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="bg-muted flex size-10 shrink-0 items-center justify-center rounded-full">
              <CircleHelp className="text-muted-foreground size-5" />
            </div>
            <H3 className="text-base">About this poll</H3>
          </div>

          <Muted className="leading-6">
            {poll.type === PollChoices.SINGLE_CHOICE
              ? 'Select one option that best represents your opinion.'
              : `Choose up to ${poll.settings.maxSelections ?? options.length} options that best represent your opinion.`}
          </Muted>
        </section>

        <div className="my-5 border-t" />

        <section className="space-y-3">
          <div className="flex items-center gap-3">
            <CalendarClock className="text-muted-foreground size-5" />
            <H3 className="text-base">Voting period</H3>
            <Badge variant="outline" className={votingStatusConfig.className}>
              {votingStatusConfig.label}
            </Badge>
          </div>

          <div className="bg-coral/10 border-coral/30 overflow-hidden rounded-2xl border sm:grid-cols-3">
            <div className="flex items-center gap-4 p-4">
              <div className="border-coral/50 flex size-12 shrink-0 items-center justify-center border-r pr-4">
                <Hourglass className="text-coral" size="xl" />
              </div>

              <div className="flex-1 space-y-1">
                <Muted className="font-bold">Time Left:</Muted>
                <H2 className="text-coral">
                  {getTimeRemaining(timeLeftInSeconds)}
                </H2>
              </div>
            </div>
          </div>
        </section>
      </CardContent>
    </Card>
  );
};
