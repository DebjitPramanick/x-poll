import { Suspense } from 'react';
import PollDetailsPage from './components/poll-details-page';
import { PageLoader } from '@/components/layout';
import { pollService } from '@/features/polls';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';

type PollPageProps = {
  params: Promise<{ pollId: string }>;
};

export default function PollPage({ params }: PollPageProps) {
  return (
    <Suspense fallback={<PageLoader />}>
      <PollPageContent params={params} />
    </Suspense>
  );
}

async function PollPageContent({ params }: PollPageProps) {
  const { pollId } = await params;
  const cookieStore = await cookies();

  const pollDetails = await pollService.getById(pollId, {
    cache: 'force-cache',
    headers: { Cookie: cookieStore.toString() },
  });

  if (!pollDetails) {
    notFound();
  }

  return <PollDetailsPage poll={pollDetails} />;
}
