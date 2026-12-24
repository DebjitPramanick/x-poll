import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const baseApi = createApi({
  reducerPath: 'api',

  baseQuery: fetchBaseQuery({
    baseUrl: '/api',
    credentials: 'include',
  }),

  tagTypes: [
    'Poll',
    'PollStats',
    'Vote',
    'User',
    'AdminUsers',
    'Notification',
    'NotificationCount',
  ],

  endpoints: () => ({}),
});
