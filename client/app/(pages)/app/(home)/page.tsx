'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AlertCircle, RefreshCw, Vote } from 'lucide-react';
import { PageHeader } from '@/components/layout';
import { H2, Muted } from '@/components/typography';
import { Button, Card, CardContent } from '@/components/ui';
import { PollCard } from '@/features/polls/components';
import { fetchActivePolls } from '@/features/polls';
import { type AppDispatch, type RootState } from '@/redux';
import { ActivePollsSkeleton } from './components/page-skeleton';

export default function HomePage() {
  const { activePolls, activePollsError, activePollsLoading } = useSelector(
    (state: RootState) => state.poll,
  );

  const polls = activePolls.items;

  const dispatch = useDispatch<AppDispatch>();

  const getActivePolls = () => {
    dispatch(fetchActivePolls());
  };

  useEffect(() => {
    getActivePolls();
  }, []);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Active Polls"
        description="Browse polls that are currently accepting votes."
      />

      <section aria-busy={activePollsLoading} className="space-y-5">
        {activePollsLoading ? (
          <ActivePollsSkeleton />
        ) : activePollsError ? (
          <Card role="alert" className="border-destructive/20">
            <CardContent className="flex min-h-72 flex-col items-center justify-center gap-5 px-6 py-10 text-center">
              <div className="bg-destructive/10 text-destructive flex size-14 items-center justify-center rounded-full">
                <AlertCircle aria-hidden="true" className="size-7" />
              </div>
              <div className="max-w-lg space-y-2">
                <H2 className="border-0 pb-0 text-xl">Polls didn’t load</H2>
                <Muted>
                  We couldn’t retrieve the active polls. Try again in a moment.
                </Muted>
                <Muted className="text-destructive text-sm">
                  {activePollsError}
                </Muted>
              </div>
              <Button onClick={getActivePolls} loading={activePollsLoading}>
                <RefreshCw aria-hidden="true" className="size-4" />
                Try again
              </Button>
            </CardContent>
          </Card>
        ) : !polls.length ? (
          <Card>
            <CardContent className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
              <div className="bg-muted rounded-full p-4">
                <Vote
                  aria-hidden="true"
                  className="text-muted-foreground size-7"
                />
              </div>
              <div className="space-y-1">
                <H2 className="border-0 pb-0 text-lg">No active polls</H2>
                <Muted>Check back later for polls accepting votes.</Muted>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {polls.map((poll) => (
              <PollCard key={poll.id} poll={poll} viewMode="grid" />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
