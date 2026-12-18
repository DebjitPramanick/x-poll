import { createAsyncThunk } from '@reduxjs/toolkit';
import { userService } from '../../services';
import { UserLogIn, UserSignUp } from '../../types';

export const fetchUser = createAsyncThunk('user/fetchUser', async () => {
  return userService.getCurrentUser();
});

export const logIn = createAsyncThunk('user/logIn', async (user: UserLogIn) =>
  userService.logIn(user),
);

export const signUp = createAsyncThunk(
  'user/signUp',
  async (user: UserSignUp) => userService.signUp(user),
);

export const logOut = createAsyncThunk('user/logOut', async () => {
  await userService.logOut();
});
