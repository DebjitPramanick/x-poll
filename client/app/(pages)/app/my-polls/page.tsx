'use client';

import { useMemo, useState } from 'react';
import { Plus, Vote, Clock, CheckCircle2, Archive } from 'lucide-react';
import Link from 'next/link';

import { H2 } from '@/components/typography';

import {
  Card,
  CardContent,
  buttonVariants,
  DataTablePagination,
  Spinner,
} from '@/components/ui';
import { PageHeader } from '@/components/layout';
import { useGetMyPollsQuery, useGetMyPollsStatsQuery } from '@/features/polls';
import { StatCard } from './components/stat-card';
import { PollsTable } from './components/poll-table';
import { DEFAULT_OFFSET_PAGINATION } from '@/constants';
import { getErrorMsg } from '@/lib/generic';

export default function MyPollsPage() {
  const [page, setPage] = useState(DEFAULT_OFFSET_PAGINATION.page);
  const {
    data: pollsResponse,
    isLoading: isLoadingPolls,
    isFetching: isFetchingPolls,
    isError: isPollsError,
    error: pollsError,
    refetch: refetchPolls,
  } = useGetMyPollsQuery(page);
  const {
    data: stats,
    isLoading: isLoadingStats,
    isError: isStatsError,
    error: statsError,
    refetch: refetchStats,
  } = useGetMyPollsStatsQuery();
  const polls = pollsResponse?.items ?? [];
  const pagination = pollsResponse ?? DEFAULT_OFFSET_PAGINATION;

  const tablePagination: DataTablePagination = useMemo(
    () => ({
      page: pagination.page,
      pageSize: pagination.limit,
      total: pagination.total,
      onPageChange: setPage,
    }),
    [pagination],
  );

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <PageHeader
        title="My Polls"
        description="Manage your polls and track their performance."
        actionNode={
          <Link
            href="/app/create-poll"
            className={buttonVariants({
              variant: 'default',
              size: 'default',
            })}
          >
            <Plus className="size-4" />
            Create Poll
          </Link>
        }
      />

      {/* Statistics */}
      {isStatsError && (
        <Card role="alert">
          <CardContent className="flex items-center justify-between gap-4 py-4">
            <p className="text-sm">{getErrorMsg(statsError, 'Failed to load stats.')}</p>
            <button
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
              onClick={() => refetchStats()}
            >
              Retry stats
            </button>
          </CardContent>
        </Card>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Polls"
          value={stats?.total ?? (isLoadingStats ? '…' : 0)}
          icon={Vote}
          description="All your polls"
        />

        <StatCard
          title="Active Polls"
          value={stats?.totalActive ?? (isLoadingStats ? '…' : 0)}
          icon={CheckCircle2}
          description="Currently accepting votes"
        />

        <StatCard
          title="Upcoming Polls"
          value={stats?.totalUpcoming ?? (isLoadingStats ? '…' : 0)}
          icon={Clock}
          description="Scheduled to start"
        />

        <StatCard
          title="Ended Polls"
          value={stats?.totalEnded ?? (isLoadingStats ? '…' : 0)}
          icon={Archive}
          description="Completed polls"
        />
      </div>

      {/* Polls section */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <H2 className="border-0 pb-0 text-xl">All your polls</H2>
          </div>
        </div>

        {isPollsError ? (
          <Card role="alert">
            <CardContent className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
              <p className="text-sm">
                {getErrorMsg(pollsError, 'Failed to load polls.')}
              </p>
              <button
                className={buttonVariants({ variant: 'outline' })}
                onClick={() => refetchPolls()}
              >
                Retry loading polls
              </button>
            </CardContent>
          </Card>
        ) : isLoadingPolls ? (
          <Card>
            <CardContent className="flex min-h-64 items-center justify-center">
              <Spinner label="Loading your polls…" />
            </CardContent>
          </Card>
        ) : polls.length > 0 ? (
          <div aria-busy={isFetchingPolls}>
            <PollsTable polls={polls} pagination={tablePagination} />
            {isFetchingPolls && <Spinner size="sm" label="Updating polls…" className="mt-3" />}
          </div>
        ) : (
          <Card>
            <CardContent className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
              <div className="bg-muted rounded-full p-4">
                <Vote className="text-muted-foreground size-7" />
              </div>

              <div className="space-y-1">
                <H2 className="border-0 pb-0 text-lg">No polls found</H2>
              </div>

              <Link
                href="/app/create-poll"
                className={buttonVariants({ variant: 'default' })}
              >
                <Plus className="mr-2 size-4" />
                Create your first poll
              </Link>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}
