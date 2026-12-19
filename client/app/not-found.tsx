import Link from 'next/link';
import { Home, ArrowLeft } from 'lucide-react';
import { buttonVariants } from './components/ui';

export default function NotFound() {
  return (
    <main className="flex h-full flex-col items-center justify-center px-6 text-center">
      <span className="text-primary text-8xl font-bold tracking-tight">
        404
      </span>

      <h1 className="text-foreground mt-6 text-2xl font-semibold">
        Page not found
      </h1>

      <p className="text-muted-foreground mt-3 max-w-md">
        Sorry, we {`couldn't`} find the page {`you're`} looking for. It may have
        been moved or {`doesn't`} exist.
      </p>

      <div className="mt-8 flex items-center gap-3">
        <Link href="/app" className={buttonVariants()}>
          <Home size={16} />
          Back to Polls
        </Link>
      </div>
    </main>
  );
}
