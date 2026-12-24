'use client';

import { formatDistanceToNow } from 'date-fns';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Button,
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  Spinner,
} from '@/components/ui';
import {
  useDeleteNotificationMutation,
  useGetNotificationsInfiniteQuery,
  useGetUnreadNotificationCountQuery,
  useMarkAllNotificationsAsReadMutation,
  useMarkNotificationAsReadMutation,
} from '@/features/notifications/redux';
import type { Notification } from '@/features/notifications/types';

function getPollHref(notification: Notification): string | undefined {
  const pollId = notification.metadata?.pollId;
  return typeof pollId === 'string' ? `/app/polls/${pollId}` : undefined;
}

function getNotificationTitle(type: Notification['type']): string {
  switch (type) {
    case 'poll_created':
      return 'Poll published';
    case 'vote_received':
      return 'New vote';
  }
}

const NotificationPopup = () => {
  const [open, setOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const {
    data,
    isError,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useGetNotificationsInfiniteQuery(undefined, {
    skip: !open,
    refetchOnMountOrArgChange: true,
  });
  const { data: unreadCount = 0 } = useGetUnreadNotificationCountQuery(
    undefined,
    {
      pollingInterval: 10_000,
      skipPollingIfUnfocused: true,
    },
  );
  const [markNotificationAsRead] = useMarkNotificationAsReadMutation();
  const [markAllNotificationsAsRead, { isLoading: isMarkingAllRead }] =
    useMarkAllNotificationsAsReadMutation();
  const [deleteNotification] = useDeleteNotificationMutation();

  const notifications = useMemo(
    () =>
      (data?.pages.flatMap(({ items }) => items) ?? []).toSorted(
        (left, right) =>
          new Date(right.createdAt).getTime() -
          new Date(left.createdAt).getTime(),
      ),
    [data],
  );

  useEffect(() => {
    const sentinel = sentinelRef.current;
    const root = scrollRef.current;
    if (!open || !sentinel || !root || !hasNextPage || isFetchingNextPage)
      return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void fetchNextPage();
      },
      { root, rootMargin: '80px' },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    notifications.length,
    open,
  ]);

  const markReadAndClose = (notification: Notification) => {
    if (!notification.readAt) void markNotificationAsRead(notification.id);
    setOpen(false);
  };

  const unreadLabel = unreadCount > 99 ? '99+' : unreadCount.toString();
  const initialLoadFailed = isError && notifications.length === 0;

  return (
    <Popover open={open} onOpenChange={setOpen}>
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
        <Bell className="size-7" />
        {unreadCount > 0 && (
          <span className="bg-destructive text-primary-foreground absolute top-[-2px] right-[-2px] flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold">
            {unreadLabel}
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
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <span className="text-muted-foreground flex items-center gap-1 text-xs">
                <CheckCheck className="size-3.5" />
                {unreadCount} unread
              </span>
            )}
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="xs"
                disabled={isMarkingAllRead}
                onClick={() => void markAllNotificationsAsRead()}
              >
                Mark all read
              </Button>
            )}
          </div>
        </PopoverHeader>

        <div
          ref={scrollRef}
          aria-label="Notifications list"
          className="max-h-[min(28rem,calc(100vh-8rem))] overflow-y-auto overscroll-contain py-2"
        >
          {notifications.map((notification) => {
            const href = getPollHref(notification);
            const content = (
              <>
                <span
                  aria-hidden="true"
                  className={`mt-1.5 size-2 shrink-0 rounded-full ${notification.readAt ? 'bg-transparent' : 'bg-primary'}`}
                />
                <span className="min-w-0 flex-1 text-left">
                  <span className="flex items-start justify-between gap-3">
                    <span className="text-sm font-medium">
                      {getNotificationTitle(notification.type)}
                    </span>
                    <time
                      dateTime={notification.createdAt}
                      className="text-muted-foreground shrink-0 text-xs"
                    >
                      {formatDistanceToNow(new Date(notification.createdAt), {
                        addSuffix: true,
                      })}
                    </time>
                  </span>
                  <span className="text-muted-foreground mt-1 block text-sm leading-5">
                    {notification.content}
                  </span>
                </span>
              </>
            );

            return (
              <div
                key={notification.id}
                className="flex items-stretch gap-1 border-b px-2 last:border-b-0"
              >
                {href ? (
                  <Link
                    href={href}
                    onClick={() => markReadAndClose(notification)}
                    className="hover:bg-muted/60 focus-visible:ring-ring flex min-w-0 flex-1 gap-3 rounded-sm px-2 py-3 transition-colors focus-visible:ring-2 focus-visible:outline-none"
                  >
                    {content}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => markReadAndClose(notification)}
                    className="hover:bg-muted/60 focus-visible:ring-ring flex min-w-0 flex-1 gap-3 rounded-sm px-2 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
                  >
                    {content}
                  </button>
                )}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Delete ${getNotificationTitle(notification.type).toLowerCase()} notification`}
                  className="my-auto"
                  onClick={() => void deleteNotification(notification.id)}
                >
                  <Trash2 />
                </Button>
              </div>
            );
          })}

          {isLoading && (
            <Spinner
              size="sm"
              label="Loading notifications"
              className="justify-center px-4 py-6 text-sm"
              labelClassName="text-sm"
            />
          )}

          {initialLoadFailed && (
            <div className="flex flex-col items-center gap-2 px-4 py-6 text-center">
              <p className="text-muted-foreground text-sm">
                Notifications couldn’t be loaded.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void refetch()}
              >
                Try again
              </Button>
            </div>
          )}

          {!isLoading && !isError && notifications.length === 0 && (
            <div className="px-4 py-10 text-center">
              <Bell className="text-muted-foreground mx-auto size-5" />
              <p className="mt-2 text-sm font-medium">You’re all caught up</p>
              <p className="text-muted-foreground mt-1 text-xs">
                New notifications will show up here.
              </p>
            </div>
          )}

          {isFetchingNextPage && (
            <Spinner
              size="sm"
              label="Loading more notifications"
              className="justify-center px-4 py-4 text-sm"
              labelClassName="text-sm"
            />
          )}

          {isError && notifications.length > 0 && (
            <div className="flex items-center justify-center gap-2 px-4 py-4 text-center">
              <p className="text-muted-foreground text-xs">
                Couldn’t load more notifications.
              </p>
              <Button
                variant="outline"
                size="xs"
                onClick={() => void (hasNextPage ? fetchNextPage() : refetch())}
              >
                Retry
              </Button>
            </div>
          )}

          {hasNextPage && !isError && (
            <div ref={sentinelRef} aria-hidden="true" className="h-px" />
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationPopup;
