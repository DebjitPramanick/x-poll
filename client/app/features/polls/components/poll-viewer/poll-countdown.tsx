import { H2, H3, Muted, P } from '@/components/typography';
import { Card, CardContent } from '@/components/ui';
import { useCountDown } from '@/hooks';
import { RootState } from '@/redux';
import { CalendarClock, CircleHelp } from 'lucide-react';
import { useSelector } from 'react-redux';
import { PollChoices, PollStatus } from '../../constants';
import { getPollStatus } from '../../utils';
import { getTimeRemaining } from '@/lib/date';

export const PollCountdown = () => {
  const { poll, options } = useSelector(
    (state: RootState) => state.poll.currentPoll!,
  );

  const pollStatus = getPollStatus(poll);
  const timeLeftInSeconds = useCountDown({
    deadline: new Date(poll.endDate),
    start: pollStatus === PollStatus.ACTIVE,
  });

  const votingPeriodMessage =
    pollStatus === PollStatus.ACTIVE
      ? 'Voting is currently open.'
      : pollStatus === PollStatus.UPCOMING
        ? 'Voting will open soon.'
        : 'Voting for this poll is closed.';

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
          </div>

          <H2 className="text-coral text-center">
            {getTimeRemaining(timeLeftInSeconds)}
          </H2>
          <P
            className={
              pollStatus === PollStatus.ACTIVE
                ? 'text-success'
                : 'text-muted-foreground'
            }
          >
            {votingPeriodMessage}
          </P>
        </section>
      </CardContent>
    </Card>
  );
};
