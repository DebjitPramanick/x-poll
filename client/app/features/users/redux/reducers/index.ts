import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { User, UserState } from '../../types';
import { fetchUser, logIn, logOut, signUp } from '../thunks';
import { CURRENT_USER_STORAGE_KEY } from '../../constants';

const initialState: UserState = {
  currentUser: null,
  isAuthenticated: false,
  isLoading: true,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.currentUser = action.payload;
      state.isAuthenticated = true;
    },
    clearUser: (state) => {
      state.currentUser = null;
      state.isAuthenticated = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchUser.fulfilled, (state, action) => {
        const loggedInUser = action.payload;
        if (loggedInUser) {
          state.currentUser = loggedInUser;
          state.isAuthenticated = action.payload !== null;
          state.isLoading = false;
        }
      })
      .addCase(fetchUser.rejected, (state) => {
        state.currentUser = null;
        state.isAuthenticated = false;
        state.isLoading = false;
      })
      .addCase(signUp.fulfilled, (state, action) => {
        state.currentUser = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(logIn.fulfilled, (state, action) => {
        state.currentUser = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(logOut.fulfilled, (state) => {
        state.currentUser = null;
        state.isAuthenticated = false;
        localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
      });
  },
});

export const { setUser, clearUser } = userSlice.actions;
const userReducer = userSlice.reducer;

export default userReducer;
