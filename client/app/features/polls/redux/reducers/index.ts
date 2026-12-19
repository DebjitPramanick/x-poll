import { createSlice } from '@reduxjs/toolkit';
import type { PollState } from '../../types';
import {
  createPoll,
  deletePollAsync,
  fetchPollDetails,
  fetchPolls,
} from '../thunks';

const initialState: PollState = {
  polls: [],
  currentPoll: null,

  pollsLoading: false,
  currentPollLoading: false,

  pollsError: null,
  currentPollError: null,
};

const pollSlice = createSlice({
  name: 'poll',
  initialState,
  reducers: {
    clearPolls: (state) => {
      state.polls = [];
      state.pollsError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPolls.pending, (state) => {
        state.pollsLoading = true;
        state.pollsError = null;
      })
      .addCase(fetchPolls.fulfilled, (state, action) => {
        state.pollsLoading = false;
        state.polls = action.payload;
      })
      .addCase(fetchPolls.rejected, (state, action) => {
        state.pollsLoading = false;
        state.pollsError = action.error.message ?? 'Failed to load polls';
      })
      .addCase(fetchPollDetails.pending, (state) => {
        state.currentPollLoading = true;
        state.currentPollError = null;
      })
      .addCase(fetchPollDetails.fulfilled, (state, action) => {
        state.currentPollLoading = false;
        state.currentPoll = action.payload;
      })
      .addCase(fetchPollDetails.rejected, (state, action) => {
        state.currentPollLoading = false;
        state.currentPollError =
          action.error.message ?? 'Failed to load current poll details.';
      })
      .addCase(createPoll.fulfilled, (state, action) => {
        state.polls.push(action.payload);
      })
      .addCase(deletePollAsync.fulfilled, (state, action) => {
        state.polls = state.polls.filter((poll) => poll.id !== action.payload);
      });
  },
});

export const { clearPolls } = pollSlice.actions;
const pollReducer = pollSlice.reducer;

export default pollReducer;
