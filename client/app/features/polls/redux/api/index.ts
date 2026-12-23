import { baseApi } from '@/lib/api/rtk/base-api';
import type { APIResponse, OffsetPage } from '@/types';
import {
  transformKeysToCamelCase,
  transformRequestBody,
} from '@/lib/api/fetch-wrapper';
import type { MyPollsStats, Poll, PollCreate } from '../../types';

function unwrapResponse<T>(response: unknown): T {
  const normalized = transformKeysToCamelCase(response) as APIResponse<T>;

  if (normalized.error) {
    throw new Error(normalized.error.message);
  }

  return normalized.data;
}

export const pollApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyPolls: builder.query<OffsetPage<Poll>, number>({
      query: (page) => `/polls/my-polls?page=${page}`,
      transformResponse: (response: unknown) =>
        unwrapResponse<OffsetPage<Poll>>(response),
      providesTags: (result) =>
        result
          ? [
              ...result.items.map(({ id }) => ({ type: 'Poll' as const, id })),
              { type: 'Poll' as const, id: 'LIST' },
            ]
          : [{ type: 'Poll' as const, id: 'LIST' }],
    }),

    getMyPollsStats: builder.query<MyPollsStats, void>({
      query: () => '/polls/my-polls/stats',
      transformResponse: (response: unknown) =>
        unwrapResponse<MyPollsStats>(response),
      providesTags: [{ type: 'PollStats', id: 'MINE' }],
    }),

    createPoll: builder.mutation<Poll, PollCreate>({
      query: (payload) => ({
        url: '/polls',
        method: 'POST',
        body: transformRequestBody(JSON.stringify(payload)),
        headers: { 'Content-Type': 'application/json' },
      }),
      transformResponse: (response: unknown) => unwrapResponse<Poll>(response),
      invalidatesTags: ['Poll', 'PollStats'],
    }),
  }),
});

export const {
  useGetMyPollsQuery,
  useGetMyPollsStatsQuery,
  useCreatePollMutation,
} = pollApi;
