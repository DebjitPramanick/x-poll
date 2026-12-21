import { Card, CardContent, Skeleton } from '@/components/ui';

export function ActivePollsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading active polls"
      className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <Card
          key={index}
          aria-hidden="true"
          className="min-h-56 justify-between"
        >
          <CardContent className="flex flex-1 flex-col gap-4 px-4">
            <div className="flex gap-2">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-24 rounded-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <div className="mt-auto flex items-center justify-between border-t pt-4">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-8 w-24 rounded-sm" />
            </div>
          </CardContent>
        </Card>
      ))}
      <span className="sr-only">Loading active polls…</span>
    </div>
  );
}
