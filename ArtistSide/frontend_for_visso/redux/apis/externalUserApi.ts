import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export interface User {
  id: number;
  email: string;
  full_name?: string | null;
  role: 'admin' | 'artist' | 'client';
  phone?: string | null;
  address?: string | null;
  profile_image?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at?: string | null;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  role: 'admin' | 'artist' | 'client';
  full_name?: string;
  phone?: string;
  address?: string;
  profile_image?: string;
  organization_id?: number;
}

export interface UpdateUserRequest {
  email?: string;
  full_name?: string;
  phone?: string;
  address?: string;
  profile_image?: string;
}

export interface UsersResponse {
  success: boolean;
  users: User[];
}

export interface UserResponse {
  success: boolean;
  user: User;
}

export interface CreateUserResponse {
  success: boolean;
  message: string;
  user: User;
}

export interface UpdateUserResponse {
  success: boolean;
  message: string;
  user: User;
}

export interface DeleteUserResponse {
  success: boolean;
  message: string;
}

export interface ActivateUserResponse {
  success: boolean;
  message: string;
  user: User;
}

export interface DeactivateUserResponse {
  success: boolean;
  message: string;
  user: User;
}

export const externalUserApi = createApi({
  reducerPath: 'externalUserApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: process.env.NEXT_PUBLIC_EXTERNAL_API_URL || 'http://192.168.18.92:5050',
    prepareHeaders: (headers) => {
      const apiKey = process.env.NEXT_PUBLIC_EXTERNAL_API_KEY;
      if (apiKey) {
        headers.set('X-API-Key', apiKey);
      }
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  tagTypes: ['User'],
  endpoints: (builder) => ({
    getUsers: builder.query<UsersResponse, void>({
      query: () => '/users/',
      providesTags: (result) =>
        result?.users
          ? [
              ...result.users.map(({ id }) => ({ type: 'User' as const, id })),
              { type: 'User', id: 'LIST' },
            ]
          : [{ type: 'User', id: 'LIST' }],
    }),

    getUserById: builder.query<UserResponse, number>({
      query: (id) => `/users/${id}`,
      providesTags: (result, error, id) => [
        { type: 'User', id },
      ],
    }),

    getUsersByRole: builder.query<UsersResponse, 'admin' | 'artist' | 'client'>({
      query: (role) => `/users/role/${role}`,
      providesTags: (result, error, role) =>
        result?.users
          ? [
              ...result.users.map(({ id }) => ({ type: 'User' as const, id })),
              { type: 'User', id: `ROLE_${role.toUpperCase()}` },
            ]
          : [{ type: 'User', id: `ROLE_${role.toUpperCase()}` }],
    }),

    createUser: builder.mutation<CreateUserResponse, CreateUserRequest>({
      query: (newUser) => ({
        url: '/users/',
        method: 'POST',
        body: newUser,
      }),
      invalidatesTags: (result, error, { role }) => [
        { type: 'User', id: 'LIST' },
        { type: 'User', id: `ROLE_${role.toUpperCase()}` },
      ],
    }),

    updateUser: builder.mutation<UpdateUserResponse, { id: number; data: UpdateUserRequest }>({
      query: ({ id, data }) => ({
        url: `/users/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'User', id },
        { type: 'User', id: 'LIST' },
        // Invalidate all role caches as we don't know which role this user has
        { type: 'User', id: 'ROLE_ADMIN' },
        { type: 'User', id: 'ROLE_ARTIST' },
        { type: 'User', id: 'ROLE_CLIENT' },
      ],
    }),

    deleteUser: builder.mutation<DeleteUserResponse, number>({
      query: (id) => ({
        url: `/users/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'User', id },
        { type: 'User', id: 'LIST' },
        { type: 'User', id: 'ROLE_ADMIN' },
        { type: 'User', id: 'ROLE_ARTIST' },
        { type: 'User', id: 'ROLE_CLIENT' },
      ],
    }),

    activateUser: builder.mutation<ActivateUserResponse, number>({
      query: (id) => ({
        url: `/users/${id}/activate`,
        method: 'PATCH',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'User', id },
        { type: 'User', id: 'LIST' },
        { type: 'User', id: 'ROLE_ADMIN' },
        { type: 'User', id: 'ROLE_ARTIST' },
        { type: 'User', id: 'ROLE_CLIENT' },
      ],
    }),

    deactivateUser: builder.mutation<DeactivateUserResponse, number>({
      query: (id) => ({
        url: `/users/${id}/deactivate`,
        method: 'PATCH',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'User', id },
        { type: 'User', id: 'LIST' },
        { type: 'User', id: 'ROLE_ADMIN' },
        { type: 'User', id: 'ROLE_ARTIST' },
        { type: 'User', id: 'ROLE_CLIENT' },
      ],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useGetUsersByRoleQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useActivateUserMutation,
  useDeactivateUserMutation,
} = externalUserApi;