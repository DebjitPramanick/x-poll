'use client';

import { PollSeedCard } from './poll-seed-card';

// Replace this with users fetched through your existing user service.
export function DataSeedPage() {
  return (
    <main className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Data Seed</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Generate test data for your X-Poll application.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <PollSeedCard
          onValidated={(data) => {
            // Connect your seed mutation/API here.
            console.log(data);
          }}
        />

        {/* <SeedCard
          title="Future seed operation"
          description="Additional data generation tools can be added here."
        >
          <div className="text-muted-foreground flex min-h-40 items-center justify-center text-sm">
            Coming soon
          </div>
        </SeedCard> */}
      </div>
    </main>
  );
}
