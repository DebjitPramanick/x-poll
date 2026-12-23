'use client';

import { PageHeader } from '@/components/layout';
import { PollSeedCard } from './poll-seed-card';

// Replace this with users fetched through your existing user service.
export function DataSeedPage() {
  return (
    <>
      <PageHeader
        title="Data Seed"
        description="Generate test data for your X-Poll application."
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <PollSeedCard />

        {/* <SeedCard
          title="Future seed operation"
          description="Additional data generation tools can be added here."
        >
          <div className="text-muted-foreground flex min-h-40 items-center justify-center text-sm">
            Coming soon
          </div>
        </SeedCard> */}
      </div>
    </>
  );
}
