'use client';

import { useCallback, useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

import { generateDemoData, getDatabaseStats, resetDatabase } from '../services';

import { DatabaseStatsCard } from './database-stats';
import { GenerationProgress } from './generation-progress';
import { ResetDatabaseCard } from './reset-database';

import type { DatabaseStats, SeedProgress } from '../types';
import { PageHeader } from '@/components/layout';

const INITIAL_STATS: DatabaseStats = {
  users: 0,
  polls: 0,
  options: 0,
  votes: 0,
  selections: 0,
  hasDemoData: false,
};

const INITIAL_PROGRESS: SeedProgress = {
  step: 'idle',
  message: 'Waiting to start',
  completed: 0,
  total: 5,
};

export function DataSeedPage() {
  const [stats, setStats] = useState(INITIAL_STATS);
  const [progress, setProgress] = useState(INITIAL_PROGRESS);
  const [loadingStats, setLoadingStats] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshStats = useCallback(async () => {
    setLoadingStats(true);

    try {
      const nextStats = await getDatabaseStats();
      setStats(nextStats);
    } catch (err) {
      console.error('Failed to fetch database stats:', err);
      setError('Unable to read database statistics.');
    } finally {
      setLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    void refreshStats();
  }, [refreshStats]);

  const handleGenerate = async () => {
    if (running) return;

    setRunning(true);
    setError(null);
    setProgress(INITIAL_PROGRESS);

    try {
      await generateDemoData(setProgress);
      await refreshStats();
    } catch (err) {
      console.error('Demo data generation failed:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while generating demo data.',
      );
    } finally {
      setRunning(false);
    }
  };

  const handleReset = async () => {
    if (running) return;

    setRunning(true);
    setError(null);

    setProgress({
      step: 'users',
      message: 'Preparing database reset...',
      completed: 0,
      total: 1,
    });

    try {
      await resetDatabase(setProgress);
      await refreshStats();
    } catch (err) {
      console.error('Database reset failed:', err);

      setError(
        err instanceof Error ? err.message : 'Unable to reset the database.',
      );
    } finally {
      setRunning(false);
    }
  };

  const hasData = stats.hasDemoData;

  return (
    <div className="w-ful mx-auto space-y-8 pb-12">
      <PageHeader
        title="Data Seed"
        description="Generate sample users, polls and voting activity to test different
          X-Poll scenarios."
      />

      <section className="space-y-4">
        <div>
          <h2 className="font-semibold">Database overview</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Current records stored in your local IndexedDB database.
          </p>
        </div>

        <DatabaseStatsCard stats={stats} loading={loadingStats} />
      </section>

      <section className="space-y-4 rounded-xl border p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-lg">
            <Sparkles className="size-5" />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="font-semibold">Generate demo data</h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Populate the database with preset users, polls, options, votes and
              vote selections.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ['9', 'Preset users'],
            ['30', 'Polls'],
            ['Varied', 'Voting activity'],
          ].map(([value, label]) => (
            <div key={label} className="bg-muted/50 rounded-lg p-3">
              <p className="text-lg font-semibold">{value}</p>
              <p className="text-muted-foreground text-xs">{label}</p>
            </div>
          ))}
        </div>

        <GenerationProgress
          progress={progress}
          running={running}
          error={error}
        />

        <button
          type="button"
          onClick={handleGenerate}
          disabled={running || loadingStats || hasData}
          className="bg-primary text-primary-foreground inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <Sparkles className="size-4" />
          {running
            ? 'Please wait...'
            : hasData
              ? 'Reset database to generate again'
              : 'Generate demo data'}
        </button>

        {hasData && (
          <p className="text-muted-foreground text-xs">
            This demo generator requires an empty database. Use Reset Database
            before generating another dataset.
          </p>
        )}
      </section>

      <ResetDatabaseCard
        onReset={handleReset}
        disabled={running || loadingStats || !hasData}
      />
    </div>
  );
}
