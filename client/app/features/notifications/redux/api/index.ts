import { baseApi } from '@/lib/api/rtk/base-api';
import { transformKeysToCamelCase } from '@/lib/api/fetch-wrapper';
import type { APIResponse } from '@/types';
import type { RootState } from '@/redux/store';
import type { Notification, NotificationCount, NotificationPage } from '../../types';

function unwrapResponse<T>(response: unknown): T {
  const normalized = transformKeysToCamelCase(response) as APIResponse<T>;

  if (normalized.error) {
    throw new Error(normalized.error.message);
  }

  return normalized.data;
}

function notificationMutationTags(
  _result: unknown,
  error: unknown,
): Array<{ type: 'Notification' | 'NotificationCount'; id?: string }> {
  return error
    ? []
    : [
        { type: 'Notification', id: 'LIST' },
        { type: 'NotificationCount' },
      ];
}

export const notificationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.infiniteQuery<
      NotificationPage,
      void,
      string | null
    >({
      infiniteQueryOptions: {
        initialPageParam: null,
        getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
      },
      query: ({ pageParam }) => {
        const params = new URLSearchParams({ limit: '20' });
        if (pageParam) params.set('cursor', pageParam);
        return `/notifications?${params.toString()}`;
      },
      transformResponse: (response: unknown) =>
        unwrapResponse<NotificationPage>(response),
      providesTags: (result) => [
        { type: 'Notification', id: 'LIST' },
        ...(result?.pages.flatMap(({ items }) =>
          items.map(({ id }) => ({ type: 'Notification' as const, id })),
        ) ?? []),
      ],
    }),

    getUnreadNotificationCount: builder.query<NotificationCount, void>({
      query: () => '/notifications/unread-count',
      transformResponse: (response: unknown) =>
        unwrapResponse<NotificationCount>(response),
      providesTags: [{ type: 'NotificationCount' }],
      onQueryStarted: async (_arg, { dispatch, getState, queryFulfilled }) => {
        const previousCount = notificationsApi.endpoints.getUnreadNotificationCount
          .select()(getState() as RootState).data;

        try {
          const { data: nextCount } = await queryFulfilled;
          if (previousCount !== undefined && nextCount > previousCount) {
            dispatch(
              baseApi.util.invalidateTags([
                { type: 'Notification', id: 'LIST' },
              ]),
            );
          }
        } catch {
          // RTK Query retains the last successful cached count on polling errors.
        }
      },
    }),

    markNotificationAsRead: builder.mutation<boolean, string>({
      query: (notificationId) => ({
        url: `/notifications/${encodeURIComponent(notificationId)}/read`,
        method: 'PATCH',
      }),
      transformResponse: (response: unknown) => unwrapResponse<boolean>(response),
      invalidatesTags: notificationMutationTags,
    }),

    markAllNotificationsAsRead: builder.mutation<{ updatedCount: number }, void>({
      query: () => ({
        url: '/notifications/read-all',
        method: 'PATCH',
      }),
      transformResponse: (response: unknown) =>
        unwrapResponse<{ updatedCount: number }>(response),
      invalidatesTags: notificationMutationTags,
    }),

    deleteNotification: builder.mutation<boolean, string>({
      query: (notificationId) => ({
        url: `/notifications/${encodeURIComponent(notificationId)}`,
        method: 'DELETE',
      }),
      transformResponse: (response: unknown) => unwrapResponse<boolean>(response),
      invalidatesTags: notificationMutationTags,
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetNotificationsInfiniteQuery,
  useGetUnreadNotificationCountQuery,
  useMarkNotificationAsReadMutation,
  useMarkAllNotificationsAsReadMutation,
  useDeleteNotificationMutation,
} = notificationsApi;

export type { Notification };
