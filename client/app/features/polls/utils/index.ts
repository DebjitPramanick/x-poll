import type { CreatePollFormValues } from '../schemas/poll.schema';
import { Poll, PollStatus } from '../types';

export const getDefaultPollSettings = () => ({
  allowMultipleSelections: false,
  maxSelections: 1,
  allowVoteChange: false,
  showResultsBeforeEnd: false,
  showVoterIdentity: false,
  requireAuthentication: false,
});

export const getCreatePollDefaultValues = (): CreatePollFormValues => ({
  title: '',
  description: '',
  type: 'single_choice',
  options: [
    { text: '', position: 0 },
    { text: '', position: 1 },
  ],
  visibility: 'public',
  publicationStatus: 'draft',
  startDate: '',
  endDate: '',
  settings: getDefaultPollSettings(),
});

export const getPollTypeLabel = (type: CreatePollFormValues['type']) => {
  return type === 'single_choice' ? 'Single choice' : 'Multiple choice';
};

export const getVisibilityDescription = (
  visibility: CreatePollFormValues['visibility'],
) => {
  const descriptions = {
    public: 'Anyone can discover and view this poll.',
    unlisted: 'Only people with the poll link can access it.',
    private: 'Restrict access to authorized users.',
  };

  return descriptions[visibility];
};

export const getPollStatus = (poll: Poll): PollStatus => {
  if (poll.publicationStatus === 'draft') return 'draft';

  const now = new Date();
  const startDate = new Date(poll.startDate);
  const endDate = new Date(poll.endDate);

  if (now < startDate) return 'upcoming';
  if (now >= endDate) return 'ended';

  return 'active';
};

export const getPollStatusBadgeConfig = (status: PollStatus) => {
  const variants = {
    active: {
      label: 'Active',
      className: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    },
    upcoming: {
      label: 'Upcoming',
      className: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    },
    ended: {
      label: 'Ended',
      className: 'bg-muted text-muted-foreground',
    },
    draft: {
      label: 'Draft',
      className: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    },
  };

  const config = variants[status];

  return config;
};

function getAnonymousVoterKey(): string {
  const STORAGE_KEY = 'x-poll-voter-key';

  let voterKey = localStorage.getItem(STORAGE_KEY);

  if (!voterKey) {
    voterKey = `guest:${crypto.randomUUID()}`;
    localStorage.setItem(STORAGE_KEY, voterKey);
  }

  return voterKey;
}

export const getVoterKey = (pollId: string, voterId?: string) => {
  const voterKey = voterId ? `user:${voterId}` : getAnonymousVoterKey();
  return `poll:${pollId}::${voterKey}`;
};
