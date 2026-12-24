'use client';

import { formatDistanceToNow } from 'date-fns';
import { Bell, CheckCheck } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Button,
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  Spinner,
} from '@/components/ui';

type Notification = {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  href?: string;
};

type NotificationPage = {
  items: Notification[];
  nextCursor: string | null;
};

// Replace this placeholder with the notification service when it is available.
async function fetchNotifications(cursor: string | null): Promise<NotificationPage> {
  void cursor;
  return { items: [], nextCursor: null };
}

const NotificationPopup = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);

  const loadNextPage = useCallback(async () => {
    if (loadingRef.current || !hasMore) return;

    loadingRef.current = true;
    setLoading(true);
    setError(false);

    try {
      const page = await fetchNotifications(cursor);
      setNotifications((current) => {
        const knownIds = new Set(current.map(({ id }) => id));
        return [...current, ...page.items.filter(({ id }) => !knownIds.has(id))];
      });
      setCursor(page.nextCursor);
      setHasMore(page.nextCursor !== null && page.items.length > 0);
      setHasLoaded(true);
    } catch {
      setError(true);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [cursor, hasMore]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    const root = scrollRef.current;
    if (!open || !sentinel || !root || !hasMore || error) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void loadNextPage();
      },
      { root, rootMargin: '80px' },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [error, hasMore, loadNextPage, notifications.length, open]);

  const unreadCount = notifications.filter(({ read }) => !read).length;
  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen && !hasLoaded) void loadNextPage();
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={
              unreadCount > 0
                ? `Notifications, ${unreadCount} unread`
                : 'Notifications'
            }
            className="relative"
          />
        }
      >
        <Bell className="size-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </PopoverTrigger>

      <PopoverContent
        align="end"
        side="bottom"
        className="w-[min(24rem,calc(100vw-2rem))] gap-0 overflow-hidden p-0"
      >
        <PopoverHeader className="flex-row items-center justify-between border-b px-4 py-3">
          <PopoverTitle className="text-base">Notifications</PopoverTitle>
          {unreadCount > 0 && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <CheckCheck className="size-3.5" />
              {unreadCount} unread
            </span>
          )}
        </PopoverHeader>

        <div
          ref={scrollRef}
          aria-label="Notifications list"
          className="max-h-[min(28rem,calc(100vh-8rem))] overflow-y-auto overscroll-contain"
        >
          {notifications.map((notification) => {
            const content = (
              <div className="flex gap-3 px-4 py-3 transition-colors hover:bg-muted/60">
                <span
                  aria-hidden="true"
                  className={`mt-1.5 size-2 shrink-0 rounded-full ${notification.read ? 'bg-transparent' : 'bg-primary'}`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-medium">{notification.title}</p>
                    <time
                      dateTime={notification.createdAt}
                      className="shrink-0 text-xs text-muted-foreground"
                    >
                      {formatDistanceToNow(new Date(notification.createdAt), {
                        addSuffix: true,
                      })}
                    </time>
                  </div>
                  <p className="mt-1 text-sm leading-5 text-muted-foreground">
                    {notification.message}
                  </p>
                </div>
              </div>
            );

            return (
              <div key={notification.id} className="border-b last:border-b-0">
                {notification.href ? (
                  <Link
                    href={notification.href}
                    onClick={() => setOpen(false)}
                    className="block outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  >
                    {content}
                  </Link>
                ) : (
                  content
                )}
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center justify-center gap-2 px-4 py-6 text-sm text-muted-foreground">
              <Spinner className="size-4" />
              Loading notifications…
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center gap-2 px-4 py-6 text-center">
              <p className="text-sm text-muted-foreground">
                Notifications couldn’t be loaded.
              </p>
              <Button variant="outline" size="sm" onClick={() => void loadNextPage()}>
                Try again
              </Button>
            </div>
          )}

          {!loading && !error && hasLoaded && notifications.length === 0 && (
            <div className="px-4 py-10 text-center">
              <Bell className="mx-auto size-5 text-muted-foreground" />
              <p className="mt-2 text-sm font-medium">You’re all caught up</p>
              <p className="mt-1 text-xs text-muted-foreground">
                New notifications will show up here.
              </p>
            </div>
          )}

          {hasMore && !error && <div ref={sentinelRef} aria-hidden="true" className="h-px" />}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationPopup;
