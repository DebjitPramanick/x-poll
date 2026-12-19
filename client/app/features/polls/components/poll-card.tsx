import Link from 'next/link';
import { ArrowUpRight, CalendarDays } from 'lucide-react';

import { H2, Muted, Small } from '@/components/typography';
import { Badge, buttonVariants, Card, CardContent } from '@/components/ui';
import type { Poll } from '../types';
import { formatDateTime } from '@/lib/date';
import { getPollStatus, getPollStatusBadgeConfig } from '../utils';
import { PollChoices } from '../constants';

export type ViewMode = 'grid' | 'list';

interface PollCardProps {
  poll: Poll;
  viewMode: ViewMode;
}

export function PollCard({ poll, viewMode }: PollCardProps) {
  const status = getPollStatus(poll);
  const statusBadgeConfig = getPollStatusBadgeConfig(status);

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
            : 'flex flex-1 flex-col gap-4 px-4'
        }
      >
        <div className="min-w-0 flex-1 space-y-3">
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

          <div className="space-y-1">
            <H2 className="line-clamp-1 border-0 pb-0 text-lg font-semibold">
              {poll.title}
            </H2>

            <Muted>{poll.description || 'No description provided.'}</Muted>
          </div>

          <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <Small className="flex items-center gap-1.5 text-xs font-normal">
              <CalendarDays className="size-3.5" />
              {formatDateTime(poll.createdAt)}
            </Small>
          </div>
        </div>

        <div
          className={
            viewMode === 'list'
              ? 'flex items-center justify-between gap-4 sm:justify-end'
              : 'mt-auto flex items-center justify-between border-t pt-4'
          }
        >
          <Muted className="text-xs">
            Ends {formatDateTime(poll.endDate)}
          </Muted>

          <Link
            href={`/app/polls/${poll.id}`}
            className={buttonVariants({
              variant: 'outline',
              size: 'sm',
            })}
          >
            View Poll
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
