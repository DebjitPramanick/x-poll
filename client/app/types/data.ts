export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;

  createdAt: string;
  updatedAt: string;
}

export type PollType = 'single_choice' | 'multiple_choice';

export type PollVisibility = 'public' | 'unlisted' | 'private';

export type PollPublicationStatus = 'draft' | 'published' | 'archived';

export interface Poll {
  id: string;

  title: string;
  description?: string;

  ownerId: string;

  type: PollType;
  visibility: PollVisibility;
  publicationStatus: PollPublicationStatus;

  startDate: string;
  endDate: string;

  settings: PollSettings;

  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface PollSettings {
  allowMultipleSelections: boolean;
  maxSelections?: number;

  allowVoteChange: boolean;
  showResultsBeforeEnd: boolean;
  showVoterIdentity: boolean;

  requireAuthentication: boolean;
}

export type PollLifecycleStatus = 'upcoming' | 'active' | 'ended';

export interface PollOption {
  id: string;

  pollId: string;

  text: string;
  position: number;

  createdAt: string;
  updatedAt: string;
}

export interface Vote {
  id: string;

  pollId: string;
  voterId?: string;

  // Opaque identifier used to enforce one submission per voter.
  voterKey: string;

  createdAt: string;
  updatedAt: string;
}

export interface VoteSelection {
  id: string;

  voteId: string;
  optionId: string;

  createdAt: string;
}
