import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Construction, Sparkles } from 'lucide-react';
import { H1, P } from '@/components/typography';

export const metadata: Metadata = {
  title: 'X-Poll — Coming together',
  description:
    'The X-Poll landing page is under construction. Explore the app while we finish building.',
};

export default function HomePage() {
  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden px-5 py-16 sm:px-8">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(ellipse_at_top,var(--brand-subtle),transparent_68%)] opacity-70"
      />
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -z-10 size-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand/10"
      />

      <section className="w-full max-w-3xl rounded-md border border-border/80 bg-card/80 px-6 py-10 text-center shadow-2xl shadow-brand/5 backdrop-blur-sm sm:px-12 sm:py-14">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full border border-brand/20 bg-brand-subtle text-brand">
          <Construction aria-hidden="true" className="size-7" />
        </div>

        <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-subtle/70 px-3 py-1.5 text-xs font-semibold tracking-wide text-brand">
          <Sparkles aria-hidden="true" className="size-3.5" />
          WORK IN PROGRESS
        </div>

        <H1 className="mx-auto mt-5 max-w-2xl text-4xl leading-tight font-bold tracking-tight sm:text-6xl">
          Our landing page is still choosing its winning option.
        </H1>

        <P className="mx-auto mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
          We’re putting the finishing touches on this front page. The polls are
          already live, though—so while we debate the design, you can explore the
          app and cast a vote of your own.
        </P>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/app"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Explore the app
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <Link
            href="/login"
            className="inline-flex h-11 items-center justify-center rounded-md border border-border bg-background/70 px-5 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Log in
          </Link>
        </div>

        <div className="mx-auto mt-10 flex max-w-md items-center justify-center gap-3 border-t border-border/70 pt-6 text-sm text-muted-foreground">
          <span className="size-2 rounded-full bg-success" />
          The polls are open. The homepage is thinking.
        </div>
      </section>
    </main>
  );
}
