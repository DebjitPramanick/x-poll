import { CheckCircle2, LoaderCircle, XCircle } from 'lucide-react';

import type { SeedProgress } from '../types';

interface GenerationProgressProps {
  progress: SeedProgress;
  running: boolean;
  error?: string | null;
}

export function GenerationProgress({
  progress,
  running,
  error,
}: GenerationProgressProps) {
  const percentage =
    progress.total > 0
      ? Math.round((progress.completed / progress.total) * 100)
      : 0;

  if (!running && progress.step === 'idle' && !error) {
    return (
      <div className="rounded-xl border border-dashed p-5">
        <p className="text-muted-foreground text-sm">
          Generation progress will appear here after you start.
        </p>
      </div>
    );
  }

  return (
    <div
      className="bg-muted/20 space-y-3 rounded-xl border p-4"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-2">
        {error ? (
          <XCircle className="text-destructive size-5" />
        ) : running ? (
          <LoaderCircle className="text-primary size-5 animate-spin" />
        ) : (
          <CheckCircle2 className="size-5 text-green-600" />
        )}

        <p className="text-sm font-medium">
          {error ? 'Generation failed' : progress.message}
        </p>
      </div>

      <div
        className="bg-muted h-2 overflow-hidden rounded-full"
        role="progressbar"
        aria-label="Data generation progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
      >
        <div
          className="bg-primary h-full rounded-full transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="text-muted-foreground flex justify-between text-xs">
        <span>{error ?? progress.message}</span>
        <span className="tabular-nums">{percentage}%</span>
      </div>
    </div>
  );
}
