import Link from 'next/link';
import { Clock, Earth, Users, Vote } from 'lucide-react';

import { H2, H3, Muted, Small } from '@/components/typography';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  buttonVariants,
  Card,
  CardContent,
} from '@/components/ui';
import { formatDateTime } from '@/lib/date';
import { FeedPoll } from '@/features/polls/types';
import { getUserNameInitials } from '@/lib/generic';
import { PollResults } from '../../poll-viewer/poll-results';

interface PollCardProps {
  poll: FeedPoll;
  pollIdx: number;
}

export function PollCard({ poll, pollIdx }: PollCardProps) {
  const { owner } = poll;

  return (
    <Card className="flex flex-col">
      <CardContent className="flex flex-1 flex-col gap-4 px-4">
        <div className="min-w-0 flex-1 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Avatar size="lg">
              <AvatarImage
                src={owner.avatarUrl}
                alt="John Doe"
                loading={pollIdx > 5 ? 'lazy' : 'eager'}
                fetchPriority={pollIdx === 0 ? 'high' : 'auto'}
              />
              <AvatarFallback>{getUserNameInitials(owner.name)}</AvatarFallback>
            </Avatar>
            <div>
              <H3 className="text-md line-clamp-1">{owner.name}</H3>
              <Muted>{formatDateTime(poll.createdAt)}</Muted>
            </div>
          </div>

          <div className="space-y-1">
            <H2 className="line-clamp-1 border-0 pb-0 text-lg font-semibold">
              {poll.title}
            </H2>

            {poll.description && (
              <Muted className="line-clamp-2">{poll.description}</Muted>
            )}
          </div>

          <PollResults optionStats={poll.options} userVote={poll.userVote} />

          <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <Small className="flex items-center gap-1.5 text-xs font-normal">
              <Users className="size-3.5" />
              {poll.totalVotes}
            </Small>
            <Small className="flex items-center gap-1.5 text-xs font-normal">
              <Clock className="size-3.5" />
              {formatDateTime(poll.createdAt)}
            </Small>
            <Small className="flex items-center gap-1.5 text-xs font-normal capitalize">
              <Earth className="size-3.5" />
              {poll.visibility}
            </Small>
          </div>
        </div>

        <Link
          href={`/app/polls/${poll.id}`}
          className={buttonVariants({
            variant: 'default',
            size: 'lg',
            className: 'w-full',
          })}
        >
          <Vote className="size-4" />
          {poll.userVote && poll.settings.allowVoteChange
            ? 'Vote Again'
            : poll.userVote
              ? 'View Poll Progress'
              : 'Vote'}
        </Link>
      </CardContent>
    </Card>
  );
}
