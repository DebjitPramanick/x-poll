import { combineReducers } from '@reduxjs/toolkit';

import { pollReducer } from '@/features/polls/redux/reducers';
import { userReducer } from '@/features/users/redux/reducers';

const rootReducer = combineReducers({
  poll: pollReducer,
  user: userReducer,
});

export default rootReducer;
