import { Muted, P } from '@/components/typography';
import { formatDateTime } from '@/lib/date';
import { CalendarDays, Clock3, Users } from 'lucide-react';

type PollMetaProps = {
  createdAt: string;
  endsAt: string;
  totalVotes: number;
};

export function PollMeta({ createdAt, endsAt, totalVotes }: PollMetaProps) {
  const items = [
    {
      icon: CalendarDays,
      label: 'Created',
      value: formatDateTime(createdAt),
    },
    {
      icon: Clock3,
      label: 'Ends',
      value: formatDateTime(endsAt),
    },
    {
      icon: Users,
      label: 'Total votes',
      value: totalVotes.toLocaleString(),
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {items.map(({ icon: Icon, label, value }) => (
        <div
          key={label}
          className="bg-card flex items-center gap-3 rounded-xl border p-3"
        >
          <div className="bg-muted flex size-9 shrink-0 items-center justify-center rounded-lg">
            <Icon className="text-muted-foreground size-4" />
          </div>

          <div className="min-w-0">
            <Muted>{label}</Muted>
            <P className="truncate">{value}</P>
          </div>
        </div>
      ))}
    </div>
  );
}
