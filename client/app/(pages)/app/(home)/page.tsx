import { PageHeader } from '@/components/layout';
import PollsFeed from '@/features/polls/components/polls-feed';

export default function HomePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Feed"
        description="Browse polls that are currently accepting votes."
      />

      <section className="space-y-5">
        <PollsFeed />
      </section>
    </div>
  );
}
