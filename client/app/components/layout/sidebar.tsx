'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ListChecks, PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const navigationItems = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'My Polls',
    href: '/my-polls',
    icon: ListChecks,
  },
  {
    label: 'Create Poll',
    href: '/create-poll',
    icon: PlusCircle,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="bg-background flex h-[calc(100vh-4rem)] w-64 shrink-0 flex-col border-r p-4">
      <div className="mb-4 px-3">
        <p className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
          Workspace
        </p>
      </div>

      <nav className="space-y-1">
        {navigationItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/polls' && pathname.startsWith(`${item.href}/`));

          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="bg-muted/50 mt-auto rounded-lg p-4">
        <p className="text-sm font-semibold">X-Poll</p>
        <p className="text-muted-foreground mt-1 text-xs">
          Create polls. Collect opinions. Make decisions.
        </p>
      </div>
    </aside>
  );
}
