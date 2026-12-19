'use client';

import Link from 'next/link';
import { ArrowLeft, CalendarClock, CircleHelp, Share2 } from 'lucide-react';
import { PollVotingCard } from './poll-voting-card';
import { PollMeta } from './poll-meta';
import { Badge, Button, Card } from '@/components/ui';
import type { CombinedPollDetails, SubmitVotePayload } from '../../types';
import { useMemo } from 'react';
import { H3, Muted, P } from '@/components/typography';
import { getPollStatus, getPollStatusBadgeConfig } from '../../utils';
import { PageHeader } from '@/components/layout';

type PollDetailsProps = {
  pollDetails: CombinedPollDetails;
  onSubmitVote: (payload: SubmitVotePayload) => Promise<void>;
};

export function PollDetails({ pollDetails, onSubmitVote }: PollDetailsProps) {
  const { poll, options, votes } = pollDetails;

  const handleShare = async () => {
    const url = window.location.href;

    if (navigator.share) {
      await navigator.share({
        title: poll.title,
        url,
      });
    } else {
      await navigator.clipboard.writeText(url);
    }
  };

  const { pollStatus, statusBadgeConfig } = useMemo(() => {
    const status = getPollStatus(poll);
    return {
      pollStatus: status,
      statusBadgeConfig: getPollStatusBadgeConfig(status),
    };
  }, [poll]);

  return (
    <>
      <PageHeader title={poll.title} />
      <main className="w-full space-y-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/app"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to polls
          </Link>

          <Button onClick={handleShare}>
            <Share2 className="size-4" />
            Share poll
          </Button>
        </div>

        <section className="space-y-4">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className={statusBadgeConfig.className}>
                {statusBadgeConfig.label}
              </Badge>

              <Badge variant="secondary">
                {poll.type === 'single_choice'
                  ? 'Single choice'
                  : 'Multiple choice'}
              </Badge>
            </div>

            {poll.description && (
              <Muted className="leading-7">{poll.description}</Muted>
            )}
          </div>

          <div className="flex items-center gap-3 pt-1">
            {/* <div className="bg-primary/10 text-primary flex size-9 items-center justify-center overflow-hidden rounded-full text-sm font-semibold">
            {poll.creator.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={poll.creator.avatarUrl}
                alt=""
                className="size-full object-cover"
              />
            ) : (
              poll.creator.name.charAt(0).toUpperCase()
            )}
          </div> */}

            <div>
              <P className="text-sm font-medium">{'Debjit Pramanick'}</P>
              {/** TODO: Replace with dynamic data*/}
              <Muted className="text-xs">Poll creator</Muted>
            </div>
          </div>
        </section>

        <PollMeta
          createdAt={poll.createdAt}
          endsAt={poll.endDate}
          totalVotes={votes.length}
        />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <PollVotingCard
              pollDetails={pollDetails}
              onSubmitVote={onSubmitVote}
            />
          </div>

          <aside className="space-y-4">
            <Card className="rounded-2xl p-5">
              <div className="mb-3 flex items-center gap-2">
                <CircleHelp className="text-muted-foreground size-4" />
                <H3 className="text-sm">About this poll</H3>
              </div>

              <Muted className="leading-6">
                {poll.type === 'single_choice'
                  ? 'Select one option that best represents your opinion.'
                  : `Choose up to ${poll.settings.maxSelections ?? options} options that best represent your opinion.`}{' '}
              </Muted>
            </Card>

            <Card className="rounded-2xl p-5">
              <div className="mb-3 flex items-center gap-2">
                <CalendarClock className="text-muted-foreground size-4" />
                <H3 className="text-sm">Voting period</H3>
              </div>

              <Muted>
                {pollStatus === 'active'
                  ? 'Voting is currently open.'
                  : pollStatus === 'upcoming'
                    ? 'Voting will open soon.'
                    : 'Voting for this poll is closed.'}
              </Muted>
            </Card>
          </aside>
        </div>
      </main>
    </>
  );
}
