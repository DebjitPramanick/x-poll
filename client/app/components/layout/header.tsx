import Link from 'next/link';
import { Vote } from 'lucide-react';

export function Header() {
  return (
    <header className="bg-background sticky top-0 z-50 flex h-16 items-center justify-between border-b px-4">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2">
        <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-lg">
          <Vote className="size-5" />
        </div>

        <span className="text-lg font-bold tracking-tight">X-Poll</span>
      </Link>

      {/* Actions */}
      <div className="flex items-center gap-4">
        {/* User Avatar Placeholder */}
        <div className="bg-muted flex size-9 items-center justify-center rounded-full text-sm font-semibold">
          U
        </div>
      </div>
    </header>
  );
}
