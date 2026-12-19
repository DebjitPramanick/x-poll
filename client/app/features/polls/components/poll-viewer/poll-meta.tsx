import { Muted, P } from '@/components/typography';
import { formatDateTime } from '@/lib/date';
import { RootState } from '@/redux';
import { CalendarDays, Clock3, Users } from 'lucide-react';
import { useSelector } from 'react-redux';

export function PollMeta() {
  const { poll, votes } = useSelector(
    (state: RootState) => state.poll.currentPoll!,
  );

  const totalVotes = votes.length;

  const items = [
    {
      icon: CalendarDays,
      label: 'Created At',
      value: formatDateTime(poll.startDate),
    },
    {
      icon: Clock3,
      label: 'Ends At',
      value: formatDateTime(poll.endDate),
    },
    {
      icon: Users,
      label: 'Total votes',
      value: totalVotes.toLocaleString(),
    },
  ];

  return (
    <div className="bg-muted/30 grid grid-cols-1 overflow-hidden rounded-2xl border sm:grid-cols-3">
      {items.map(({ icon: Icon, label, value }, index) => (
        <div key={label} className="relative flex items-center gap-3 p-4">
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
  );
}
