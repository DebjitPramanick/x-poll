import { combineReducers } from '@reduxjs/toolkit';

import pollReducer from './pollReducer';
import userReducer from './userReducer';

const rootReducer = combineReducers({
  poll: pollReducer,
  user: userReducer,
});

export default rootReducer;
export * from './pollReducer';
export * from './userReducer';
