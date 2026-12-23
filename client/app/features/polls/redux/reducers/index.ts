import { createSlice } from '@reduxjs/toolkit';

const initialState = {};

const pollSlice = createSlice({
  name: 'poll',
  initialState,
  reducers: {
    clearPolls: () => {},
  },
  extraReducers: () => {},
});

export const { clearPolls } = pollSlice.actions;
const pollReducer = pollSlice.reducer;

export default pollReducer;
