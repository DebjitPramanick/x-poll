import {
  Users,
  ChartNoAxesColumn,
  ListChecks,
  Vote,
  CheckCheck,
} from 'lucide-react';

import type { DatabaseStats } from '../types';
import { Muted, P } from '@/components/typography';

interface DatabaseStatsProps {
  stats: DatabaseStats;
  loading?: boolean;
}

const STAT_ITEMS = [
  { key: 'users', label: 'Users', icon: Users },
  { key: 'polls', label: 'Polls', icon: ChartNoAxesColumn },
  { key: 'options', label: 'Options', icon: ListChecks },
  { key: 'votes', label: 'Votes', icon: Vote },
  { key: 'selections', label: 'Selections', icon: CheckCheck },
] as const;

export function DatabaseStatsCard({
  stats,
  loading = false,
}: DatabaseStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
      {STAT_ITEMS.map(({ key, label, icon: Icon }) => (
        <div key={key} className="bg-card rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <Muted>{label}</Muted>
            <Icon className="text-muted-foreground size-4" />
          </div>

          <P className="mt-3 text-2xl font-semibold tabular-nums">
            {loading ? '—' : stats[key].toLocaleString()}
          </P>
        </div>
      ))}
    </div>
  );
}
