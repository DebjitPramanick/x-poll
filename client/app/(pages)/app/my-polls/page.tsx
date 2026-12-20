'use client';

import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search,
  LayoutGrid,
  List,
  Plus,
  Vote,
  Clock,
  CheckCircle2,
  Archive,
  SlidersHorizontal,
} from 'lucide-react';
import Link from 'next/link';

import { H2, Muted } from '@/components/typography';

import {
  Button,
  Input,
  Card,
  CardContent,
  Separator,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  buttonVariants,
} from '@/components/ui';
import { type AppDispatch, type RootState } from '@/redux';
import { PollCard, type ViewMode } from '@/features/polls/components';
import { PageHeader } from '@/components/layout';
import { fetchPolls } from '@/features/polls';
import { StatCard } from './components/stat-card';
import { getPollStatus } from '@/features/polls/utils';

type DateFilter = 'all' | 'last_7_days' | 'last_30_days' | 'this_year';

const dateFilterOptions: {
  label: string;
  value: DateFilter;
}[] = [
  { label: 'All time', value: 'all' },
  { label: 'Last 7 days', value: 'last_7_days' },
  { label: 'Last 30 days', value: 'last_30_days' },
  { label: 'This year', value: 'this_year' },
];

function isWithinDateFilter(date: string, filter: DateFilter): boolean {
  const createdAt = new Date(date);
  const now = new Date();

  switch (filter) {
    case 'last_7_days': {
      const from = new Date(now);
      from.setDate(now.getDate() - 7);
      return createdAt >= from && createdAt <= now;
    }

    case 'last_30_days': {
      const from = new Date(now);
      from.setDate(now.getDate() - 30);
      return createdAt >= from && createdAt <= now;
    }

    case 'this_year':
      return createdAt.getFullYear() === now.getFullYear();

    default:
      return true;
  }
}

export default function MyPollsPage() {
  const polls = useSelector((state: RootState) => state.poll.polls);
  const currentUser = useSelector((state: RootState) => state.user.currentUser);
  const dispatch = useDispatch<AppDispatch>();
  const ownerId = currentUser?.id ?? 'ABC';
  const myPolls = useMemo(
    () => polls.filter((poll) => poll.ownerId === ownerId),
    [polls, ownerId],
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');

  // Dashboard statistics
  const stats = useMemo(() => {
    return {
      total: myPolls.length,
      active: myPolls.filter((poll) => getPollStatus(poll) === 'active').length,
      upcoming: myPolls.filter((poll) => getPollStatus(poll) === 'upcoming')
        .length,
      ended: myPolls.filter((poll) => getPollStatus(poll) === 'ended').length,
    };
  }, [myPolls]);

  // Search and date filtering
  const filteredPolls = useMemo(() => {
    return myPolls
      .filter((poll) => {
        const query = searchQuery.toLowerCase().trim();

        const matchesSearch =
          poll.title.toLowerCase().includes(query) ||
          (poll.description || '').toLowerCase().includes(query);

        const matchesDate = isWithinDateFilter(poll.createdAt, dateFilter);

        return matchesSearch && matchesDate;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [myPolls, searchQuery, dateFilter]);

  useEffect(() => {
    dispatch(fetchPolls());
  }, [dispatch]);

  const selectedDateLabel =
    dateFilterOptions.find((option) => option.value === dateFilter)?.label ??
    'All time';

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
            <Muted>{filteredPolls.length} polls found</Muted>
          </div>
        </div>

        <Separator />

        {/* Search and filters */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />

            <Input
              placeholder="Search polls by title or description..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="bg-white pl-9"
            />
          </div>

          <div className="flex items-center gap-2">
            {/* Date filter */}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="outline" className="gap-2" />}
              >
                <SlidersHorizontal className="size-4" />
                <span>{selectedDateLabel}</span>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end">
                {dateFilterOptions.map((option) => (
                  <DropdownMenuItem
                    key={option.value}
                    onSelect={() => setDateFilter(option.value)}
                  >
                    {option.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* View toggle */}
            <div className="flex items-center rounded-lg border p-1">
              <Button
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                size="icon"
                aria-label="Grid view"
                onClick={() => setViewMode('grid')}
              >
                <LayoutGrid className="size-4" />
              </Button>

              <Button
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                size="icon"
                aria-label="List view"
                onClick={() => setViewMode('list')}
              >
                <List className="size-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Poll collection */}
        {filteredPolls.length > 0 ? (
          <div
            className={
              viewMode === 'grid'
                ? 'grid gap-4 md:grid-cols-2 xl:grid-cols-3'
                : 'flex flex-col gap-3'
            }
          >
            {filteredPolls.map((poll) => (
              <PollCard key={poll.id} poll={poll} viewMode={viewMode} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
              <div className="bg-muted rounded-full p-4">
                <Vote className="text-muted-foreground size-7" />
              </div>

              <div className="space-y-1">
                <H2 className="border-0 pb-0 text-lg">No polls found</H2>

                <Muted>
                  {searchQuery || dateFilter !== 'all'
                    ? 'Try changing your search or date filter.'
                    : "You haven't created any polls yet."}
                </Muted>
              </div>

              {!searchQuery && dateFilter === 'all' && (
                <Link
                  href="/app/create-poll"
                  className={buttonVariants({ variant: 'default' })}
                >
                  <Plus className="mr-2 size-4" />
                  Create your first poll
                </Link>
              )}
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}
