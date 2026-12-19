import { Suspense } from 'react';
import PollDetailsPage from './components/poll-details-page';
import { PageLoader } from '@/components/layout';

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

  return <PollDetailsPage pollId={pollId} />;
}
