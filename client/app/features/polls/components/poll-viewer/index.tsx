'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  ArrowLeft,
  CalendarClock,
  ChartNoAxesColumn,
  Share2,
  Vote,
} from 'lucide-react';
import { H2, H3, Muted, P, Small } from '@/components/typography';
import { Badge, Button, Card, CardContent } from '@/components/ui';
import type { RootState } from '@/redux';
import { selectStats } from '../../redux';
import type { SubmitVotePayload } from '../../types';
import { PollChoices, PollStatus } from '../../constants';
import { getPollStatus, getPollStatusBadgeConfig } from '../../utils';
import { PollVotingCard } from './poll-voting-card';
import { PollInfo } from './poll-info';
import { formatDateTime } from '@/lib/date';

type PollDetailsProps = {
  onSubmitVote: (payload: SubmitVotePayload) => Promise<void>;
};

const CHART_COLORS = [
  'var(--primary)',
  'color-mix(in srgb, var(--primary) 72%, var(--card))',
  'color-mix(in srgb, var(--primary) 48%, var(--card))',
  'color-mix(in srgb, var(--primary) 24%, var(--card))',
  'color-mix(in srgb, var(--primary) 12%, var(--card))',
];

export function PollDetails({ onSubmitVote }: PollDetailsProps) {
  const poll = useSelector((state: RootState) => state.poll.currentPoll!);
  const { totalVotes, optionIdToVotes } = useSelector(selectStats);

  const { pollStatus, statusBadgeConfig } = useMemo(() => {
    const status = getPollStatus(poll);
    return {
      pollStatus: status,
      statusBadgeConfig: getPollStatusBadgeConfig(status),
    };
  }, [poll]);

  const submittedVote = {}; // TODO: Revisit this logic

  const canSeeResults =
    (poll.settings.showResultsBeforeEnd && !!submittedVote) ||
    pollStatus === PollStatus.ENDED;

  const resultItems = poll.options.map((option, index) => ({
    id: option.id,
    text: option.text,
    count: optionIdToVotes[option.id]?.length ?? 0,
    percentage:
      totalVotes > 0
        ? Math.round(
            ((optionIdToVotes[option.id]?.length ?? 0) / totalVotes) * 100,
          )
        : 0,
    color: CHART_COLORS[index % CHART_COLORS.length],
  }));

  const totalSelections = resultItems.reduce(
    (sum, item) => sum + item.count,
    0,
  );
  let chartOffset = 0;
  const chartStops = resultItems.map((item) => {
    const slice = totalSelections ? (item.count / totalSelections) * 100 : 0;
    const start = chartOffset;
    chartOffset += slice;
    return `${item.color} ${start}% ${chartOffset}%`;
  });
  const chartStyle = {
    background:
      totalSelections > 0
        ? `conic-gradient(${chartStops.join(', ')})`
        : 'var(--muted)',
  };

  const items = [
    {
      icon: CalendarClock,
      label: 'Created At',
      value: formatDateTime(poll.startDate),
    },
    {
      icon: CalendarClock,
      label: 'Ends At',
      value: formatDateTime(poll.endDate),
    },
    {
      icon: Vote,
      label: 'Total votes',
      value: totalVotes.toLocaleString(),
    },
  ];

  return (
    <main className="grid items-start gap-4 lg:grid-cols-[minmax(0,2.2fr)_minmax(300px,0.95fr)]">
      <Card className="gap-0 overflow-hidden rounded-2xl py-0 shadow-sm">
        <CardContent className="space-y-6 p-5 sm:p-7">
          <section className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className={statusBadgeConfig.className}>
                {statusBadgeConfig.label}
              </Badge>

              <Badge variant="secondary">
                {poll.type === PollChoices.SINGLE_CHOICE
                  ? 'Single choice'
                  : 'Multiple choice'}
              </Badge>
            </div>

            <div className="space-y-2">
              <H2 className="border-0 pb-0 text-2xl sm:text-3xl">
                {poll.title}
              </H2>
              {poll.description && (
                <Muted className="text-base leading-7">
                  {poll.description}
                </Muted>
              )}
            </div>

            <div className="bg-muted/30 grid grid-cols-1 overflow-hidden rounded-2xl border sm:grid-cols-3">
              {items.map(({ icon: Icon, label, value }, index) => (
                <div
                  key={label}
                  className="relative flex items-center gap-3 p-4"
                >
                  <div className="bg-background flex size-10 shrink-0 items-center justify-center rounded-full">
                    <Icon className="text-muted-foreground size-5" />
                  </div>

                  <div className="min-w-0">
                    <Muted>{label}</Muted>
                    <P className="truncate text-sm leading-normal font-medium">
                      {value}
                    </P>
                  </div>

                  {index < items.length - 1 && (
                    <div className="bg-border absolute top-3 right-0 bottom-3 hidden w-px sm:block" />
                  )}
                </div>
              ))}
            </div>
          </section>

          <PollVotingCard onSubmitVote={onSubmitVote} />
        </CardContent>
      </Card>

      <aside className="space-y-4">
        <PollInfo />

        {canSeeResults && (
          <Card className="gap-0 rounded-2xl py-0 shadow-sm">
            <CardContent className="p-5 sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="bg-coral-subtle text-coral flex size-10 items-center justify-center rounded-full">
                  <ChartNoAxesColumn className="size-5" />
                </div>
                <H3 className="text-base">Poll results</H3>
              </div>

              <div
                className="relative mx-auto mb-6 size-52 max-w-full rounded-full p-4"
                style={chartStyle}
              >
                <div className="bg-card flex h-full w-full flex-col items-center justify-center rounded-full">
                  <H3 className="text-3xl">{totalVotes.toLocaleString()}</H3>
                  <Muted>Total votes</Muted>
                </div>
              </div>

              <ul className="space-y-2">
                {resultItems.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 border-b pb-2 last:border-b-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <Small className="truncate text-sm font-normal">
                        {item.text}
                      </Small>
                    </div>
                    <Small className="shrink-0 text-sm tabular-nums">
                      {item.percentage}%{' '}
                      <span className="text-muted-foreground">
                        ({item.count})
                      </span>
                    </Small>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </aside>
    </main>
  );
}
