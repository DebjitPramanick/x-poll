import Link from 'next/link';
import { Vote } from 'lucide-react';
import type { User } from '@/features/users';
import { getUserNameInitials } from '@/lib/generic';
import { P } from '../../typography';
import { Avatar, AvatarFallback, AvatarImage, Separator } from '../../ui';
import NotificationPopup from './components/notifications-popup';

export function Header({ currentUser }: { currentUser: User }) {
  return (
    <header className="bg-background-white sticky top-0 z-50 flex h-16 items-center justify-between border-b px-4">
      {/* Logo */}
      <Link href="/app" className="flex items-center gap-2">
        <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-lg">
          <Vote className="size-5" />
        </div>

        <P className="text-lg leading-none font-bold tracking-tight">X-Poll</P>
      </Link>

      {/* Actions */}
      <div className="bg-brand/20 flex items-center gap-4 rounded-[40px] px-2 py-1">
        <NotificationPopup />
        <Separator orientation="vertical" className="bg-foreground" />
        {/* User Avatar Placeholder */}
        {currentUser && (
          <>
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
          </>
        )}
      </div>
    </header>
  );
}
