import { PollState, Poll } from '@/types';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

const initialState: PollState = {
  polls: [],
  loading: false,
  error: null,
};

const pollSlice = createSlice({
  name: 'poll',
  initialState,
  reducers: {
    setPolls: (state, action: PayloadAction<Poll[]>) => {},
    createPoll: (state, action: PayloadAction<Poll>) => {},
    deletePoll: (state, action: PayloadAction<Poll>) => {},
    clearPolls: (state) => {
      state.polls = [];
      state.error = null;
    },
  },
});

export const { setPolls, createPoll, deletePoll, clearPolls } =
  pollSlice.actions;

export default pollSlice.reducer;
