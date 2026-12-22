import { createAsyncThunk } from '@reduxjs/toolkit';

import { pollService } from '../../services';
import type { PollCreate } from '../../types';

export const fetchPolls = createAsyncThunk('poll/fetchPolls', async () => {
  return pollService.getAllPolls();
});

export const fetchActivePolls = createAsyncThunk(
  'poll/fetchActivePolls',
  async () => {
    return pollService.getActivePolls();
  },
);

export const fetchMyPolls = createAsyncThunk('poll/fetchMyPolls', async () => {
  return pollService.getMyPolls();
});

export const createPoll = createAsyncThunk(
  'poll/createPoll',
  async (poll: PollCreate) => {
    return pollService.createPoll(poll);
  },
);

export const fetchPollDetails = createAsyncThunk(
  'poll/fetchPollDetails',
  async (pollId: string) => {
    return pollService.getPollById(pollId);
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
