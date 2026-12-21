import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { User, UserState } from '../../types';
import { logIn, logOut, signUp } from '../thunks';

const initialState: UserState = {
  currentUser: null,
  isLoadingUser: false,
  currentUserError: null,
  isActionInProgress: false,
  actionError: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.currentUser = action.payload;
    },
    clearUser: (state) => {
      state.currentUser = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(signUp.pending, (state) => {
        state.isActionInProgress = true;
        state.currentUserError = null;
      })
      .addCase(signUp.fulfilled, (state, action) => {
        state.currentUser = action.payload;
        state.isActionInProgress = false;
      })
      .addCase(signUp.rejected, (state, action) => {
        state.currentUserError =
          action.error.message ||
          'Failed to sign up user. Try again after sometime.';
        state.isActionInProgress = false;
      })
      .addCase(logIn.pending, (state) => {
        state.isActionInProgress = true;
        state.currentUserError = null;
      })
      .addCase(logIn.fulfilled, (state, action) => {
        state.currentUser = action.payload;
        state.isActionInProgress = false;
      })
      .addCase(logIn.rejected, (state, action) => {
        state.currentUserError =
          action.error.message ||
          'Failed to log in user. Try again after sometime.';
        state.isActionInProgress = false;
      })
      .addCase(logOut.pending, (state) => {
        state.isActionInProgress = true;
      })
      .addCase(logOut.fulfilled, (state) => {
        state.currentUser = null;
        state.isActionInProgress = false;
      })
      .addCase(logOut.rejected, (state, action) => {
        state.currentUserError =
          action.error.message ||
          'Failed to log out user. Try again after sometime.';
        state.isActionInProgress = false;
      });
  },
});

export const { setUser, clearUser } = userSlice.actions;
const userReducer = userSlice.reducer;

export default userReducer;
