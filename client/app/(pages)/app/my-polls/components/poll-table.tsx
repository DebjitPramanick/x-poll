import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';

import { DataTable } from '@/components/ui';
import type { DataTableColumn, DataTablePagination } from '@/components/ui';
import { Poll } from '@/features/polls';
import {
  getPollStatus,
  getPollStatusBadgeConfig,
} from '@/features/polls/utils';
import { PollChoices } from '@/features/polls/constants';
import { formatDateTime } from '@/lib/date';

type PollsTableProps = {
  polls: Poll[];
  pagination?: DataTablePagination;
};

const columns: DataTableColumn<Poll>[] = [
  {
    id: 'title',
    header: 'Poll',
    cell: (poll) => (
      <div className="min-w-48">
        <p className="text-foreground font-medium">{poll.title}</p>
      </div>
    ),
    sorting: true,
  },
  {
    id: 'type',
    header: 'Type',
    cell: (poll) => (
      <Badge variant="outline" className="font-normal">
        {poll.type === PollChoices.SINGLE_CHOICE
          ? 'Single choice'
          : 'Multiple choice'}
      </Badge>
    ),
    filtering: true,
  },
  {
    id: 'status',
    header: 'Status',
    cell: (poll) => {
      const status = getPollStatus(poll);
      const badgeConfig = getPollStatusBadgeConfig(status);

      return (
        <Badge variant="outline" className={badgeConfig.className}>
          {badgeConfig.label}
        </Badge>
      );
    },
    filtering: true,
  },
  {
    id: 'visibility',
    header: 'Visibility',
    cell: (poll) => (
      <span className="text-muted-foreground capitalize">
        {poll.visibility}
      </span>
    ),
    filtering: true,
  },
  {
    id: 'createdAt',
    header: 'Created',
    cell: (poll) => (
      <span className="text-muted-foreground whitespace-nowrap">
        {formatDateTime(poll.createdAt)}
      </span>
    ),
    sorting: true,
  },
  {
    id: 'endDate',
    header: 'Ends On',
    cell: (poll) => (
      <span className="text-muted-foreground whitespace-nowrap">
        {formatDateTime(poll.endDate)}
      </span>
    ),
    sorting: true,
  },
  {
    id: 'actions',
    header: 'Actions',
    headerClassName: 'text-right',
    className: 'text-right',
    cell: (poll) => (
      <Link
        href={`/app/polls/${poll.id}`}
        aria-label="View poll"
        className={buttonVariants({
          size: 'icon-sm',
          variant: 'ghost',
        })}
      >
        <ArrowUpRight className="size-4" />
      </Link>
    ),
  },
];

export function PollsTable({ polls, pagination }: PollsTableProps) {
  return (
    <DataTable
      data={polls}
      columns={columns}
      getRowId={(poll) => poll.id}
      pagination={pagination}
      emptyMessage="You haven't created any polls yet."
    />
  );
}
