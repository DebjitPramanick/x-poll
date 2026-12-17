import type { Poll } from './data';

export interface PollState {
  polls: Poll[];
  loading: boolean;
  error: string | null;
}
