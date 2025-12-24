import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store';

export interface List {
  id: string;
  name: string;
  userId: string;
  organisationId: string;
  createdAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
    role?: string;
  };
  organisation?: {
    id: string;
    name: string;
  };
  _count?: {
    orders: number;
  };
  orders?: Array<{
    id: string;
    title: string;
    description: string;
    status: string;
    tag?: string;
    scheduledStartTime?: string | null;
    scheduledEndTime?: string | null;
    scheduled: boolean;
    inList: boolean;
    startTime?: string | null;
    endTime?: string | null;
    client?: {
      id: string;
      name: string;
      email: string;
    };
    artist?: {
      id: string;
      name: string;
      email: string;
    } | null;
  }>;
}

export interface CreateListRequest {
  name: string;
}

export interface UpdateListRequest {
  name?: string;
}

export interface ListsResponse {
  success: boolean;
  lists: List[];
}

export interface ListResponse {
  success: boolean;
  list: List;
}

export interface CreateListResponse {
  success: boolean;
  msg: string;
  list: List;
}

export interface UpdateListResponse {
  success: boolean;
  msg: string;
  list: List;
}

export interface DeleteListResponse {
  success: boolean;
  msg: string;
}

export const listApi = createApi({
  reducerPath: 'listApi',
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
  tagTypes: ['List'],
  endpoints: (builder) => ({
    getLists: builder.query<ListsResponse, void>({
      query: () => '/lists',
      providesTags: (result) =>
        result?.lists
          ? [
              ...result.lists.map(({ id }) => ({ type: 'List' as const, id })),
              { type: 'List', id: 'LIST' },
            ]
          : [{ type: 'List', id: 'LIST' }],
    }),

    getListById: builder.query<ListResponse, string>({
      query: (id) => `/lists/${id}`,
      providesTags: (result, error, id) => [{ type: 'List', id }],
    }),

    getUserLists: builder.query<ListsResponse, string>({
      query: (userId) => `/lists/user/${userId}`,
      providesTags: (result) =>
        result?.lists
          ? [
              ...result.lists.map(({ id }) => ({ type: 'List' as const, id })),
              { type: 'List', id: 'USER_LIST' },
              { type: 'List', id: 'LIST' },
            ]
          : [{ type: 'List', id: 'USER_LIST' }, { type: 'List', id: 'LIST' }],
    }),

    createList: builder.mutation<CreateListResponse, CreateListRequest>({
      query: (newList) => ({
        url: '/lists',
        method: 'POST',
        body: newList,
      }),
      invalidatesTags: [
        { type: 'List', id: 'LIST' },
        { type: 'List', id: 'USER_LIST' },
      ],
    }),

    updateList: builder.mutation<UpdateListResponse, { id: string; data: UpdateListRequest }>({
      query: ({ id, data }) => ({
        url: `/lists/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'List', id },
        { type: 'List', id: 'LIST' },
        { type: 'List', id: 'USER_LIST' },
      ],
    }),

    deleteList: builder.mutation<DeleteListResponse, string>({
      query: (id) => ({
        url: `/lists/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'List', id },
        { type: 'List', id: 'LIST' },
        { type: 'List', id: 'USER_LIST' },
      ],
    }),
  }),
});

export const {
  useGetListsQuery,
  useGetListByIdQuery,
  useGetUserListsQuery,
  useCreateListMutation,
  useUpdateListMutation,
  useDeleteListMutation,
} = listApi;