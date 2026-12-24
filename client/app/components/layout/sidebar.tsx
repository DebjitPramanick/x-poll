'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import {
  Ellipsis,
  HomeIcon,
  LoaderCircle,
  LogOut,
  ListChecks,
  DatabaseCog,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui';
import { Large, Muted, P } from '@/components/typography';
import { cn, getErrorMsg, getUserNameInitials } from '@/lib/generic';
import { getMatchedRoute } from '@/lib/routes';
import type { AppDispatch } from '@/redux';
import { logOut, type User } from '@/features/users';

export function Sidebar({ currentUser }: { currentUser: User }) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      await dispatch(logOut()).unwrap();
      setIsAccountMenuOpen(false);
      router.replace('/login');
    } catch (error) {
      toast.error(getErrorMsg(error, 'Unable to log out. Please try again.'));
    } finally {
      setIsLoggingOut(false);
    }
  };

  const navigationItems = useMemo(() => {
    const items = [
      {
        label: 'Home',
        href: '/app',
        icon: HomeIcon,
        prefetch: true,
      },
      {
        label: 'My Polls',
        href: '/app/my-polls',
        icon: ListChecks,
        prefetch: false,
      },
      {
        label: 'Data Seed',
        href: '/app/admin/seed',
        icon: DatabaseCog,
        prefetch: false,
      },
      {
        label: 'Users',
        href: '/app/admin/users',
        icon: Users,
        prefetch: false,
      },
    ];

    return items.filter((item) =>
      getMatchedRoute(item.href)?.roles.includes(currentUser.role),
    );
  }, [currentUser.role]);

  return (
    <aside className="bg-background-white sticky top-16 flex h-[calc(100vh-4rem)] w-64 shrink-0 flex-col border-r p-4">
      <div className="mb-4 px-3">
        <Muted className="text-xs font-semibold tracking-wider uppercase">
          Workspace
        </Muted>
      </div>

      <nav className="space-y-1">
        {navigationItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/app' && pathname.startsWith(`${item.href}/`));

          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={item.prefetch}
              className={cn(
                'font-lg text-md flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors',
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

      {currentUser && (
        <div className="bg-background-grey mt-auto flex items-center gap-3 rounded-lg p-3">
          <Avatar>
            <AvatarImage
              src={currentUser.avatarUrl}
              alt="John Doe"
              loading="eager"
              fetchPriority="high"
            />
            <AvatarFallback>
              {getUserNameInitials(currentUser.name)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <Large className="text-md truncate font-medium">
              {currentUser.name}
            </Large>
          </div>

          <Popover open={isAccountMenuOpen} onOpenChange={setIsAccountMenuOpen}>
            <PopoverTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open account menu"
                  aria-expanded={isAccountMenuOpen}
                  className="cursor-pointer"
                />
              }
            >
              <Ellipsis className="size-4" />
            </PopoverTrigger>
            <PopoverContent align="end" side="top" className="w-44">
              <Button
                variant="ghost"
                className="text-destructive hover:text-destructive w-full justify-start"
                disabled={isLoggingOut}
                onClick={handleLogout}
              >
                {isLoggingOut ? (
                  <LoaderCircle className="animate-spin" />
                ) : (
                  <LogOut />
                )}
                {isLoggingOut ? 'Logging out…' : 'Logout'}
              </Button>
            </PopoverContent>
          </Popover>
        </div>
      )}
    </aside>
  );
}
