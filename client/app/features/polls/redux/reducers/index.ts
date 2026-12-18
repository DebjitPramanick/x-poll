import { createSlice } from '@reduxjs/toolkit';
import type { PollState } from '../../types';
import { createPollAsync, deletePollAsync, fetchPolls } from '../thunks';

const initialState: PollState = {
  polls: [],
  loading: false,
  error: null,
};

const pollSlice = createSlice({
  name: 'poll',
  initialState,
  reducers: {
    clearPolls: (state) => {
      state.polls = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPolls.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPolls.fulfilled, (state, action) => {
        state.loading = false;
        state.polls = action.payload;
      })
      .addCase(fetchPolls.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Failed to load polls';
      })
      .addCase(createPollAsync.fulfilled, (state, action) => {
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
