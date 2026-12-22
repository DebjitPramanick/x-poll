import { createSlice } from '@reduxjs/toolkit';
import type { PollState } from '../../types';
import {
  createPoll,
  deletePollAsync,
  fetchActivePolls,
  fetchMyPolls,
  fetchPollDetails,
  fetchPolls,
} from '../thunks';
import {
  CURSOR_PAGE_DEFAULT_STATE,
  OFFSET_PAGE_DEFAULT_STATE,
} from '@/constants';

const initialState: PollState = {
  polls: [],
  currentPoll: null,
  activePolls: CURSOR_PAGE_DEFAULT_STATE,
  myPolls: OFFSET_PAGE_DEFAULT_STATE,

  pollsLoading: false,
  currentPollLoading: false,
  activePollsLoading: false,
  myPollsLoading: false,

  pollsError: null,
  currentPollError: null,
  activePollsError: null,
  myPollsError: null,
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
      .addCase(fetchActivePolls.pending, (state) => {
        state.activePollsLoading = true;
        state.activePollsError = null;
      })
      .addCase(fetchActivePolls.fulfilled, (state, action) => {
        state.activePollsLoading = false;
        state.activePolls = action.payload;
      })
      .addCase(fetchActivePolls.rejected, (state, action) => {
        state.activePollsLoading = false;
        state.activePollsError = action.error.message ?? 'Failed to load polls';
      })
      .addCase(fetchMyPolls.pending, (state) => {
        state.myPollsLoading = true;
        state.myPollsError = null;
      })
      .addCase(fetchMyPolls.fulfilled, (state, action) => {
        state.myPollsLoading = false;
        state.myPolls = action.payload;
      })
      .addCase(fetchMyPolls.rejected, (state, action) => {
        state.myPollsLoading = false;
        state.myPollsError = action.error.message ?? 'Failed to load polls';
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
