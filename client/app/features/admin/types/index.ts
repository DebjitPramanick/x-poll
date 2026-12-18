export type SeedStep =
  | 'idle'
  | 'users'
  | 'polls'
  | 'options'
  | 'votes'
  | 'selections'
  | 'complete'
  | 'error';

export interface SeedProgress {
  step: SeedStep;
  message: string;
  completed: number;
  total: number;
}

export interface DatabaseStats {
  users: number;
  polls: number;
  options: number;
  votes: number;
  selections: number;
  hasDemoData: boolean;
}
