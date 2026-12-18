'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Link from 'next/link';
import { Plus, Vote } from 'lucide-react';

import { PageHeader } from '@/components/layout';
import { H2, Muted } from '@/components/typography';
import { Card, CardContent, buttonVariants } from '@/components/ui';
import { PollCard } from '@/features/polls/components';
import { fetchPolls } from '@/features/polls';
import { type AppDispatch, type RootState } from '@/redux';
import { getPollStatus } from '@/features/polls/utils';

export default function HomePage() {
  const polls = useSelector((state: RootState) => state.poll.polls);
  const dispatch = useDispatch<AppDispatch>();
  const activePolls = polls.filter((poll) => getPollStatus(poll) === 'active');

  useEffect(() => {
    dispatch(fetchPolls());
  }, [dispatch]);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Active Polls"
        description="Browse polls that are currently accepting votes."
        actionNode={
          <Link href="/create-poll" className={buttonVariants()}>
            <Plus className="mr-2 size-4" />
            Create Poll
          </Link>
        }
      />

      <section className="space-y-5">
        <div className="space-y-1">
          <H2 className="border-0 pb-0 text-xl">All active polls</H2>
          <Muted>{activePolls.length} polls accepting votes</Muted>
        </div>

        {activePolls.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {activePolls.map((poll) => (
              <PollCard key={poll.id} poll={poll} viewMode="grid" />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
              <div className="bg-muted rounded-full p-4">
                <Vote className="text-muted-foreground size-7" />
              </div>
              <div className="space-y-1">
                <H2 className="border-0 pb-0 text-lg">No active polls</H2>
                <Muted>Check back later for polls accepting votes.</Muted>
              </div>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}
