import { Suspense } from 'react';
import PollDetailsPage from './components/poll-details-page';
import { PageLoader } from '@/components/layout';
import { pollService } from '@/features/polls';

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

  const pollDetails = await pollService.getById(pollId);

  console.log(pollDetails);

  return <PollDetailsPage poll={pollDetails} />;
}
