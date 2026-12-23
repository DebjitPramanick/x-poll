import { User } from '@/features/users';
import {
  PollLifecycleStatus,
  PollPublicationStatus,
  PollStatus,
  PollChoices,
  PollVisibility,
} from '../constants';

export type ValueOf<T> = T[keyof T];

export type PollChoicesType = ValueOf<typeof PollChoices>;
export type PollVisibilityType = ValueOf<typeof PollVisibility>;
export type PollPublicationStatusType = ValueOf<typeof PollPublicationStatus>;
export type PollStatusType = ValueOf<typeof PollStatus>;
export type PollLifecycleStatusType = ValueOf<typeof PollLifecycleStatus>;

export interface Poll {
  id: string;
  title: string;
  description?: string;
  ownerId: string;
  type: PollChoicesType;
  visibility: PollVisibilityType;
  publicationStatus: PollPublicationStatusType;
  startDate: string;
  endDate: string;
  settings: PollSettings;
  owner: User;
  createdAt: string;
  updatedAt?: string;
}

export interface FeedPoll extends Poll {
  options: PollOptionsStats[];
  totalVotes: number;
  userVote: PollVote;
}

export interface PollWithOptions extends Poll {
  options: PollOption[];
}
export interface PollSettings {
  allowMultipleSelections: boolean;
  maxSelections?: number;
  allowVoteChange: boolean;
  showResultsBeforeEnd: boolean;
  showVoterIdentity: boolean;
  requireAuthentication: boolean;
}

export interface PollOption {
  id: string;
  pollId: string;
  text: string;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface PollVote {
  id: string;
  pollId: string;
  voterId: string;
  selections: PollVoteSelection[];
  createdAt: string;
  updatedAt: string;
}

export interface PollVoteSelection {
  id: string;
  voteId: string;
  optionId: string;
  createdAt: string;
}

export interface MyPollsStats {
  total: number;
  totalActive: number;
  totalUpcoming: number;
  totalEnded: number;
}

export interface PollOptionsStats {
  id: string;
  text: string;
  position: number;
  votes: number;
  percentage: number;
}
export interface PollVotesStats {
  pollId: string;
  pollType: PollChoicesType;
  totalVotes: number;
  totalSelections: number;
  leadingOptions: {
    optionId: string;
    text: string;
    votes: number;
  }[];
  options: PollOptionsStats[];
  userVote: PollVote | null;
}
