import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store';

export interface Stage {
  id: string;
  name: string;
  description?: string | null;
  color?: string | null;
  organisationId: string;
  createdAt: string;
  updatedAt: string;
  organisation?: {
    id: string;
    name: string;
  };
  workflowStages?: Array<{
    id: string;
    workflowId: string;
    order: number;
    workflow: {
      id: string;
      name: string;
      description?: string | null;
      isActive: boolean;
    };
  }>;
  currentOrders?: Array<{
    id: string;
    title: string;
    status: string;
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
  _count?: {
    workflowStages: number;
    currentOrders: number;
  };
}

export interface CreateStageRequest {
  name: string;
  description?: string;
  color?: string;
}

export interface UpdateStageRequest {
  name?: string;
  description?: string;
  color?: string;
}

export interface StagesResponse {
  success: boolean;
  stages: Stage[];
}

export interface StageResponse {
  success: boolean;
  stage: Stage;
}

export interface CreateStageResponse {
  success: boolean;
  msg: string;
  stage: Stage;
}

export interface UpdateStageResponse {
  success: boolean;
  msg: string;
  stage: Stage;
}

export interface DeleteStageResponse {
  success: boolean;
  msg: string;
}

export const stageApi = createApi({
  reducerPath: 'stageApi',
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
  tagTypes: ['Stage'],
  endpoints: (builder) => ({
    getStages: builder.query<StagesResponse, void>({
      query: () => '/stages',
      providesTags: (result) =>
        result?.stages
          ? [
              ...result.stages.map(({ id }) => ({ type: 'Stage' as const, id })),
              { type: 'Stage', id: 'LIST' },
            ]
          : [{ type: 'Stage', id: 'LIST' }],
    }),

    getStageById: builder.query<StageResponse, string>({
      query: (id) => `/stages/${id}`,
      providesTags: (result, error, id) => [{ type: 'Stage', id }],
    }),

    getStagesByWorkflow: builder.query<StagesResponse, string>({
      query: (workflowId) => `/stages/workflow/${workflowId}`,
      providesTags: (result, error, workflowId) =>
        result?.stages
          ? [
              ...result.stages.map(({ id }) => ({ type: 'Stage' as const, id })),
              { type: 'Stage', id: `WORKFLOW_${workflowId}` },
            ]
          : [{ type: 'Stage', id: `WORKFLOW_${workflowId}` }],
    }),

    createStage: builder.mutation<CreateStageResponse, CreateStageRequest>({
      query: (newStage) => ({
        url: '/stages',
        method: 'POST',
        body: newStage,
      }),
      invalidatesTags: [{ type: 'Stage', id: 'LIST' }],
    }),

    updateStage: builder.mutation<UpdateStageResponse, { id: string; data: UpdateStageRequest }>({
      query: ({ id, data }) => ({
        url: `/stages/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Stage', id },
        { type: 'Stage', id: 'LIST' },
      ],
    }),

    deleteStage: builder.mutation<DeleteStageResponse, string>({
      query: (id) => ({
        url: `/stages/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Stage', id },
        { type: 'Stage', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetStagesQuery,
  useGetStageByIdQuery,
  useGetStagesByWorkflowQuery,
  useCreateStageMutation,
  useUpdateStageMutation,
  useDeleteStageMutation,
} = stageApi;