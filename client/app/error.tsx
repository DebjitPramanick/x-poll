'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import { H1, Muted, P } from './components/typography';
import { Button, buttonVariants } from './components/ui';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="bg-background relative flex h-[calc(100dvh-var(--header-height)-36px)] items-center justify-center overflow-hidden px-6 py-16">
      <div className="relative mx-auto w-full max-w-lg text-center">
        {/* Error icon */}
        <div className="border-destructive/10 bg-destructive/5 mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl border shadow-sm">
          <AlertTriangle
            className="text-destructive h-9 w-9"
            strokeWidth={1.6}
          />
        </div>

        {/* Error code */}
        <Muted className="mb-3 font-semibold tracking-[0.25em] uppercase">
          Something went wrong
        </Muted>

        {/* Heading */}
        <H1 className="tracking-tight sm:text-5xl">
          Oops! An unexpected error occurred.
        </H1>

        {/* Error digest */}
        {error.digest && (
          <div className="bg-muted/50 mx-auto mt-6 w-fit rounded-lg border px-4 py-2">
            <Muted>
              Error reference:{' '}
              <span className="text-foreground font-mono">{error.digest}</span>
            </Muted>
          </div>
        )}

        {/* Actions */}
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button onClick={reset} size="lg">
            <RefreshCw className="h-4 w-4" />
            Try again
          </Button>

          <Link
            href="/"
            className={buttonVariants({
              variant: 'outline',
              size: 'lg',
            })}
          >
            <Home className="h-4 w-4" />
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
