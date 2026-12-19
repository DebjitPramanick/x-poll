'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Ellipsis,
  HomeIcon,
  LoaderCircle,
  LogOut,
  ListChecks,
  DatabaseCog,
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
import { P } from '@/components/typography';
import { cn, getErrorMsg, getUserNameInitials } from '@/lib/utils';
import type { AppDispatch, RootState } from '@/redux';
import { logOut, UserRole } from '@/features/users';

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const currentUser = useSelector((state: RootState) => state.user.currentUser);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const userInitials = getUserNameInitials(currentUser?.name);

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
    const userRole = currentUser?.role;
    const isAdmin = userRole === UserRole.ADMIN;

    return [
      {
        label: 'Home',
        href: '/',
        icon: HomeIcon,
      },
      {
        label: 'My Polls',
        href: '/my-polls',
        icon: ListChecks,
      },
      ...(isAdmin
        ? [
            {
              label: 'Data Seed',
              href: '/admin/seed',
              icon: DatabaseCog,
            },
          ]
        : []),
    ];
  }, [currentUser]);

  return (
    <aside className="bg-background sticky top-16 flex h-[calc(100vh-4rem)] w-64 shrink-0 flex-col border-r p-4">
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

      {currentUser && (
        <div className="bg-background-white mt-auto flex items-center gap-3 rounded-lg p-3">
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
            <P className="truncate text-sm font-medium">{currentUser.name}</P>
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
