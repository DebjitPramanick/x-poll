import { baseApi } from '@/lib/api/rtk/base-api';
import type { User, UserSignUp } from '@/features/users';
import type { APIResponse, OffsetPage } from '@/types';
import type { UserRoleUpdate } from '../../types';
import { transformKeysToCamelCase, transformRequestBody } from '@/lib/api/fetch-wrapper';

function unwrapResponse<T>(response: unknown): T {
  const normalized = transformKeysToCamelCase(response) as APIResponse<T>;

  if (normalized.error) {
    throw new Error(normalized.error.message);
  }

  return normalized.data;
}

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query<OffsetPage<User>, number>({
      query: (page) => `/admin/users?page=${page}`,
      transformResponse: (response: unknown) =>
        unwrapResponse<OffsetPage<User>>(response),
      providesTags: (result) =>
        result
          ? [
              ...result.items.map(({ id }) => ({ type: 'AdminUsers' as const, id })),
              { type: 'AdminUsers' as const, id: 'LIST' },
            ]
          : [{ type: 'AdminUsers' as const, id: 'LIST' }],
    }),
    updateUserRole: builder.mutation<User, UserRoleUpdate>({
      query: ({ userId, role }) => ({
        url: `/users/${userId}/role`,
        method: 'PATCH',
        body: transformRequestBody(JSON.stringify({ role })),
        headers: { 'Content-Type': 'application/json' },
      }),
      transformResponse: (response: unknown) => unwrapResponse<User>(response),
      invalidatesTags: (_result, _error, { userId }) => [
        { type: 'AdminUsers', id: userId },
        { type: 'AdminUsers', id: 'LIST' },
      ],
    }),
    provisionUser: builder.mutation<User, UserSignUp>({
      query: (payload) => ({
        url: '/admin/users',
        method: 'POST',
        body: transformRequestBody(JSON.stringify(payload)),
        headers: { 'Content-Type': 'application/json' },
      }),
      transformResponse: (response: unknown) => unwrapResponse<User>(response),
      invalidatesTags: [{ type: 'AdminUsers', id: 'LIST' }],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetUsersQuery,
  useUpdateUserRoleMutation,
  useProvisionUserMutation,
} = adminApi;
