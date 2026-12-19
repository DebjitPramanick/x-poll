import Link from 'next/link';
import { Vote } from 'lucide-react';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux';
import { getUserNameInitials } from '@/lib/utils';
import { P } from '../typography';
import { Avatar, AvatarFallback, AvatarImage } from '../ui';

export function Header() {
  const currentUser = useSelector((state: RootState) => state.user.currentUser);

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
      <div className="flex items-center gap-4">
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
