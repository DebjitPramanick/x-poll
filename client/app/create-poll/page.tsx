import PageHeader from '@/components/layout/page-header';
import CreatePollForm from '@/features/polls/components/create-poll-form';

export default function CreatePollPage() {
  return (
    <div>
      <PageHeader title="Create Poll" description="Create new polls." />

      <CreatePollForm />
    </div>
  );
}
