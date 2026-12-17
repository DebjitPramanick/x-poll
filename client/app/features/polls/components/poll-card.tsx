import Link from 'next/link';
import { ArrowUpRight, CalendarDays, Vote } from 'lucide-react';

import { H2, Muted } from '@/components/typography';
import { Badge, Button, Card, CardContent } from '@/components/ui';
import type { Poll, PollStatus } from '../types';

export type ViewMode = 'grid' | 'list';

interface PollCardProps {
  poll: Poll;
  viewMode: ViewMode;
}

export function getPollStatus(poll: Poll): PollStatus {
  if (poll.publicationStatus === 'draft') return 'draft';

  const now = new Date();
  const startDate = new Date(poll.startDate);
  const endDate = new Date(poll.endDate);

  if (now < startDate) return 'upcoming';
  if (now >= endDate) return 'ended';

  return 'active';
}

function getStatusBadge(status: PollStatus) {
  const variants = {
    active: {
      label: 'Active',
      className: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    },
    upcoming: {
      label: 'Upcoming',
      className: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    },
    ended: {
      label: 'Ended',
      className: 'bg-muted text-muted-foreground',
    },
    draft: {
      label: 'Draft',
      className: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    },
  };

  const config = variants[status];

  return (
    <Badge variant="outline" className={config.className}>
      {config.label}
    </Badge>
  );
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
}

export function PollCard({ poll, viewMode }: PollCardProps) {
  const status = getPollStatus(poll);

  return (
    <Card
      className={
        viewMode === 'list'
          ? 'hover:border-primary/40 transition-colors'
          : 'hover:border-primary/40 flex flex-col transition-all hover:-translate-y-0.5 hover:shadow-md'
      }
    >
      <CardContent
        className={
          viewMode === 'list'
            ? 'flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between'
            : 'flex flex-1 flex-col gap-4 p-5'
        }
      >
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {getStatusBadge(status)}

            <Badge variant="secondary">
              {poll.type === 'single_choice'
                ? 'Single choice'
                : 'Multiple choice'}
            </Badge>
          </div>

          <div className="space-y-1">
            <H2 className="line-clamp-1 border-0 pb-0 text-lg font-semibold">
              {poll.title}
            </H2>

            <Muted>{poll.description || 'No description provided.'}</Muted>
          </div>

          <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <span className="flex items-center gap-1.5">
              <Vote className="size-3.5" />
              21 options {/**TODO: think about something for this count */}
            </span>

            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-3.5" />
              {formatDate(poll.createdAt)}
            </span>
          </div>
        </div>

        <div
          className={
            viewMode === 'list'
              ? 'flex items-center justify-between gap-4 sm:justify-end'
              : 'mt-auto flex items-center justify-between border-t pt-4'
          }
        >
          <div className="text-muted-foreground text-xs">
            Ends {formatDate(poll.endDate)}
          </div>

          <Button variant="outline" size="sm">
            <Link href={`/polls/${poll.id}`}>
              View Poll
              <ArrowUpRight className="ml-2 size-3.5" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
