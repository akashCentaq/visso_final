import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store';

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  organisationId: string;
  createdAt: string;
  updatedAt: string;
  organisation?: {
    id: string;
    name: string;
    email?: string;
  };
}

export interface UserWithStats extends User {
  _count?: {
    clientOrders: number;
    artistOrders: number;
    lists: number;
  };
}

export interface UpdateUserRequest {
  email?: string;
  name?: string;
  role?: string;
}

export interface UsersResponse {
  success: boolean;
  users: User[];
}

export interface UserResponse {
  success: boolean;
  user: User;
}

export interface UpdateUserResponse {
  success: boolean;
  msg: string;
  user: User;
}

export interface DeleteUserResponse {
  success: boolean;
  msg: string;
}

export const userApi = createApi({
  reducerPath: 'userApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://192.168.18.92:8000/api',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token || localStorage.getItem('token');
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['User'],
  endpoints: (builder) => ({
    // Get all users (organization-scoped for admins)
    getUsers: builder.query<UsersResponse, void>({
      query: () => '/users',
      providesTags: (result) =>
        result?.users
          ? [
              ...result.users.map(({ id }) => ({ type: 'User' as const, id })),
              { type: 'User', id: 'LIST' },
            ]
          : [{ type: 'User', id: 'LIST' }],
    }),

    // Get all users with statistics
    getUsersWithStats: builder.query<UsersResponse, void>({
      query: () => '/users/stats',
      providesTags: [{ type: 'User', id: 'LIST' }],
    }),

    // Get a single user by ID
    getUserById: builder.query<UserResponse, string>({
      query: (id) => `/users/${id}`,
      providesTags: (result, error, id) => [{ type: 'User', id }],
    }),

    // Update a user
    updateUser: builder.mutation<UpdateUserResponse, { id: string; data: UpdateUserRequest }>({
      query: ({ id, data }) => ({
        url: `/users/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'User', id },
        { type: 'User', id: 'LIST' },
      ],
    }),

    // Delete a user
    deleteUser: builder.mutation<DeleteUserResponse, string>({
      query: (id) => ({
        url: `/users/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'User', id },
        { type: 'User', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUsersWithStatsQuery,
  useGetUserByIdQuery,
  useUpdateUserMutation,
  useDeleteUserMutation,
} = userApi;