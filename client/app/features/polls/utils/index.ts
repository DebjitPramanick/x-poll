import type { CreatePollFormValues } from '../schemas/poll.schema';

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
  options: [{ text: '' }, { text: '' }],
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
