import { combineReducers } from '@reduxjs/toolkit';

import pollReducer from '@/features/polls/redux/reducers';
import userReducer from '@/features/users/redux/reducers';
import { baseApi } from '@/lib/api/rtk/base-api';

const rootReducer = combineReducers({
  poll: pollReducer,
  user: userReducer,
  [baseApi.reducerPath]: baseApi.reducer,
});

export default rootReducer;
