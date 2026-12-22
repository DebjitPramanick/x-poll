'use client';

import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Vote, Clock, CheckCircle2, Archive } from 'lucide-react';
import Link from 'next/link';

import { H2 } from '@/components/typography';

import {
  Card,
  CardContent,
  buttonVariants,
  DataTablePagination,
} from '@/components/ui';
import { type AppDispatch, type RootState } from '@/redux';
import { PageHeader } from '@/components/layout';
import { fetchMyPolls } from '@/features/polls';
import { StatCard } from './components/stat-card';
import { getPollStatus } from '@/features/polls/utils';
import { PollsTable } from './components/poll-table';

// TODO: Revisit this page to implement proper loading and error states

export default function MyPollsPage() {
  const paginatedPolls = useSelector((state: RootState) => state.poll.myPolls);
  const dispatch = useDispatch<AppDispatch>();

  const { items, total } = paginatedPolls;

  // Dashboard statistics
  const stats = useMemo(() => {
    return {
      total: total,
      active: items.filter((poll) => getPollStatus(poll) === 'active').length,
      upcoming: items.filter((poll) => getPollStatus(poll) === 'upcoming')
        .length,
      ended: items.filter((poll) => getPollStatus(poll) === 'ended').length,
    };
  }, [items, total]);

  const pagination: DataTablePagination = {
    page: paginatedPolls.page,
    pageSize: paginatedPolls.limit,
    total: paginatedPolls.total,
    onPageChange: (page: number) => {
      //TODO: Fetch next page
      console.log(page);
    },
  };

  useEffect(() => {
    dispatch(fetchMyPolls());
  }, [dispatch]);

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
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Polls"
          value={stats.total}
          icon={Vote}
          description="All your polls"
        />

        <StatCard
          title="Active Polls"
          value={stats.active}
          icon={CheckCircle2}
          description="Currently accepting votes"
        />

        <StatCard
          title="Upcoming Polls"
          value={stats.upcoming}
          icon={Clock}
          description="Scheduled to start"
        />

        <StatCard
          title="Ended Polls"
          value={stats.ended}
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

        {/* Poll collection */}
        {items.length > 0 ? (
          <PollsTable polls={items} pagination={pagination} />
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
