'use client';

import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, RefreshCw, Vote } from 'lucide-react';
import { H2, Large, Muted, P } from '@/components/typography';
import {
  Button,
  Card,
  CardContent,
  Spinner,
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui';
import { useInfiniteScroll } from '@/hooks';
import { pollService } from '../../services';
import type { FeedPoll } from '../../types';
import { PollCard } from './components/poll-card';

const PollsFeed = () => {
  const [polls, setPolls] = useState<FeedPoll[]>([]);
  const [cursor, setCursor] = useState<string | undefined>();
  const [hasNext, setHasNext] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPage = useCallback(async (nextCursor?: string) => {
    const isInitialPage = !nextCursor;
    if (isInitialPage) setIsInitialLoading(true);
    else setIsLoadingMore(true);
    setError(null);

    try {
      const page = await pollService.getActivePolls(nextCursor);
      setPolls((current) =>
        isInitialPage ? page.items : [...current, ...page.items],
      );
      setCursor(page.nextCursor ?? undefined);
      setHasNext(page.hasNext);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Failed to load polls.',
      );
    } finally {
      setIsInitialLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadPage());
  }, [loadPage]);

  const loadMore = useCallback(() => {
    if (hasNext && cursor && !isLoadingMore && !isInitialLoading && !error) {
      void loadPage(cursor);
    }
  }, [cursor, error, hasNext, isInitialLoading, isLoadingMore, loadPage]);
  const triggerRef = useInfiniteScroll(loadMore);

  const tabItems = [
    {
      id: 'for-you',
      label: 'For You',
    },
    {
      id: 'popular-polls',
      label: 'Popular Polls',
    },
  ];

  if (isInitialLoading) {
    return (
      <div
        className="flex min-h-64 items-center justify-center"
        aria-live="polite"
      >
        <Spinner />
        <span className="sr-only">Loading active polls</span>
      </div>
    );
  }

  if (error && polls.length === 0) {
    return (
      <Card role="alert" className="border-destructive/20">
        <CardContent className="flex min-h-72 flex-col items-center justify-center gap-5 px-6 py-10 text-center">
          <AlertCircle aria-hidden="true" className="text-destructive size-7" />
          <div className="space-y-2">
            <H2 className="border-0 pb-0 text-xl">Polls didn’t load</H2>
            <Muted>We couldn’t retrieve the active polls. Try again.</Muted>
            <Muted className="text-destructive text-sm">{error}</Muted>
          </div>
          <Button onClick={() => void loadPage()}>
            <RefreshCw aria-hidden="true" />
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (polls.length === 0) {
    return (
      <Card>
        <CardContent className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
          <div className="bg-muted rounded-full p-4">
            <Vote aria-hidden="true" className="text-muted-foreground size-7" />
          </div>
          <div className="space-y-1">
            <H2 className="border-0 pb-0 text-lg">No active polls</H2>
            <Muted>Check back later for polls accepting votes.</Muted>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-[800px] space-y-4" aria-busy={isLoadingMore}>
      <Card className="pt-4 pb-0">
        <CardContent className="px-2">
          <Tabs defaultValue="overview">
            <TabsList variant="line">
              {tabItems.map((tabItem) => (
                <TabsTrigger
                  key={tabItem.id}
                  value={tabItem.id}
                  className="cursor-pointer pb-4"
                >
                  <Large>{tabItem.label}</Large>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>
      {polls.map((poll, idx) => (
        <PollCard key={poll.id} poll={poll} pollIdx={idx} />
      ))}
      {error && (
        <Card role="alert" className="border-destructive/20">
          <CardContent className="flex flex-col items-center gap-3 p-5 text-center">
            <Muted className="text-destructive">
              Couldn’t load more polls: {error}
            </Muted>
            <Button onClick={() => cursor && void loadPage(cursor)}>
              <RefreshCw aria-hidden="true" />
              Retry
            </Button>
          </CardContent>
        </Card>
      )}
      {hasNext && !error && (
        <div
          ref={triggerRef}
          className="flex min-h-12 items-center justify-center"
          aria-live="polite"
        >
          {isLoadingMore && <Spinner />}
        </div>
      )}
    </div>
  );
};

export default PollsFeed;
