import { createAsyncThunk } from '@reduxjs/toolkit';

import { pollService } from '../../services';
import type { PollCreate } from '../../types';

export const fetchPolls = createAsyncThunk('poll/fetchPolls', async () => {
  return pollService.getAllPolls();
});

export const createPollAsync = createAsyncThunk(
  'poll/createPoll',
  async (poll: PollCreate) => {
    return pollService.createPoll(poll);
  },
);

export const createPollOptions = createAsyncThunk(
  'poll/createPoll',
  async (poll: PollCreate) => {
    return pollService.createPoll(poll);
  },
);

export const deletePollAsync = createAsyncThunk(
  'poll/deletePoll',
  async (id: string) => {
    await pollService.deletePoll(id);
    return id;
  },
);
