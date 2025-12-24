import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store';

export interface WorkflowStage {
  id: string;
  workflowId: string;
  stageId: string;
  order: number;
  createdAt: string;
  updatedAt: string;
  stage: {
    id: string;
    name: string;
    description?: string | null;
    color?: string | null;
  };
}

export interface Workflow {
  id: string;
  name: string;
  description?: string | null;
  organisationId: string;
  createdById: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  organisation?: {
    id: string;
    name: string;
  };
  createdBy?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  workflowStages?: WorkflowStage[];
  orders?: Array<{
    id: string;
    title: string;
    status: string;
    currentStageId?: string | null;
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
    currentStage?: {
      id: string;
      name: string;
      color?: string | null;
    } | null;
  }>;
  _count?: {
    orders: number;
    workflowStages: number;
  };
}

export interface CreateWorkflowRequest {
  name: string;
  description?: string;
  isActive?: boolean;
}

export interface UpdateWorkflowRequest {
  name?: string;
  description?: string;
  isActive?: boolean;
}

export interface AddStageToWorkflowRequest {
  stageId: string;
  order: number;
}

export interface UpdateWorkflowStageOrderRequest {
  order: number;
}

export interface ReorderWorkflowStagesRequest {
  stageOrders: Array<{
    workflowStageId: string;
    order: number;
  }>;
}

export interface WorkflowsResponse {
  success: boolean;
  workflows: Workflow[];
}

export interface WorkflowResponse {
  success: boolean;
  workflow: Workflow;
}

export interface CreateWorkflowResponse {
  success: boolean;
  msg: string;
  workflow: Workflow;
}

export interface UpdateWorkflowResponse {
  success: boolean;
  msg: string;
  workflow: Workflow;
}

export interface DeleteWorkflowResponse {
  success: boolean;
  msg: string;
}

export interface WorkflowStagesResponse {
  success: boolean;
  stages: WorkflowStage[];
}

export interface AddStageToWorkflowResponse {
  success: boolean;
  msg: string;
  workflowStage: WorkflowStage;
}

export interface UpdateWorkflowStageOrderResponse {
  success: boolean;
  msg: string;
  workflowStage: WorkflowStage;
}

export interface ReorderWorkflowStagesResponse {
  success: boolean;
  msg: string;
  stages: WorkflowStage[];
}

export interface RemoveStageFromWorkflowResponse {
  success: boolean;
  msg: string;
}

export const workflowApi = createApi({
  reducerPath: 'workflowApi',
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
  tagTypes: ['Workflow', 'WorkflowStage'],
  endpoints: (builder) => ({
    getWorkflows: builder.query<WorkflowsResponse, void>({
      query: () => '/workflows',
      providesTags: (result) =>
        result?.workflows
          ? [
              ...result.workflows.map(({ id }) => ({ type: 'Workflow' as const, id })),
              { type: 'Workflow', id: 'LIST' },
            ]
          : [{ type: 'Workflow', id: 'LIST' }],
    }),

    getActiveWorkflows: builder.query<WorkflowsResponse, string | void>({
      query: (organisationId) => 
        organisationId 
          ? `/workflows/active?organisationId=${organisationId}` 
          : '/workflows/active',
      providesTags: (result) =>
        result?.workflows
          ? [
              ...result.workflows.map(({ id }) => ({ type: 'Workflow' as const, id })),
              { type: 'Workflow', id: 'ACTIVE_LIST' },
            ]
          : [{ type: 'Workflow', id: 'ACTIVE_LIST' }],
    }),

    getWorkflowById: builder.query<WorkflowResponse, string>({
      query: (id) => `/workflows/${id}`,
      providesTags: (result, error, id) => [
        { type: 'Workflow', id },
        { type: 'WorkflowStage', id: `WORKFLOW_${id}` },
      ],
    }),

    getWorkflowsByCreator: builder.query<WorkflowsResponse, string>({
      query: (creatorId) => `/workflows/creator/${creatorId}`,
      providesTags: (result, error, creatorId) =>
        result?.workflows
          ? [
              ...result.workflows.map(({ id }) => ({ type: 'Workflow' as const, id })),
              { type: 'Workflow', id: `CREATOR_${creatorId}` },
              { type: 'Workflow', id: 'LIST' },
            ]
          : [
              { type: 'Workflow', id: `CREATOR_${creatorId}` }, 
              { type: 'Workflow', id: 'LIST' }
            ],
    }),

    getWorkflowStages: builder.query<WorkflowStagesResponse, string>({
      query: (workflowId) => `/workflows/${workflowId}/stages`,
      providesTags: (result, error, workflowId) => [
        { type: 'WorkflowStage', id: `WORKFLOW_${workflowId}` },
      ],
    }),

    createWorkflow: builder.mutation<CreateWorkflowResponse, CreateWorkflowRequest>({
      query: (newWorkflow) => ({
        url: '/workflows',
        method: 'POST',
        body: newWorkflow,
      }),
      invalidatesTags: [
        { type: 'Workflow', id: 'LIST' },
        { type: 'Workflow', id: 'ACTIVE_LIST' },
      ],
    }),

    updateWorkflow: builder.mutation<UpdateWorkflowResponse, { id: string; data: UpdateWorkflowRequest }>({
      query: ({ id, data }) => ({
        url: `/workflows/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Workflow', id },
        { type: 'Workflow', id: 'LIST' },
        { type: 'Workflow', id: 'ACTIVE_LIST' },
      ],
    }),

    deleteWorkflow: builder.mutation<DeleteWorkflowResponse, string>({
      query: (id) => ({
        url: `/workflows/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Workflow', id },
        { type: 'Workflow', id: 'LIST' },
        { type: 'Workflow', id: 'ACTIVE_LIST' },
        { type: 'WorkflowStage', id: `WORKFLOW_${id}` },
      ],
    }),

    addStageToWorkflow: builder.mutation<AddStageToWorkflowResponse, { workflowId: string; data: AddStageToWorkflowRequest }>({
      query: ({ workflowId, data }) => ({
        url: `/workflows/${workflowId}/stages`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (result, error, { workflowId }) => [
        { type: 'Workflow', id: workflowId },
        { type: 'WorkflowStage', id: `WORKFLOW_${workflowId}` },
      ],
    }),

    removeStageFromWorkflow: builder.mutation<RemoveStageFromWorkflowResponse, { workflowId: string; workflowStageId: string }>({
      query: ({ workflowId, workflowStageId }) => ({
        url: `/workflows/${workflowId}/stages/${workflowStageId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { workflowId }) => [
        { type: 'Workflow', id: workflowId },
        { type: 'WorkflowStage', id: `WORKFLOW_${workflowId}` },
      ],
    }),

    updateWorkflowStageOrder: builder.mutation<UpdateWorkflowStageOrderResponse, { workflowId: string; workflowStageId: string; data: UpdateWorkflowStageOrderRequest }>({
      query: ({ workflowId, workflowStageId, data }) => ({
        url: `/workflows/${workflowId}/stages/${workflowStageId}/order`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { workflowId }) => [
        { type: 'Workflow', id: workflowId },
        { type: 'WorkflowStage', id: `WORKFLOW_${workflowId}` },
      ],
    }),

    reorderWorkflowStages: builder.mutation<ReorderWorkflowStagesResponse, { workflowId: string; data: ReorderWorkflowStagesRequest }>({
      query: ({ workflowId, data }) => ({
        url: `/workflows/${workflowId}/stages/reorder`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { workflowId }) => [
        { type: 'Workflow', id: workflowId },
        { type: 'WorkflowStage', id: `WORKFLOW_${workflowId}` },
      ],
    }),
  }),
});

export const {
  useGetWorkflowsQuery,
  useGetActiveWorkflowsQuery,
  useGetWorkflowByIdQuery,
  useGetWorkflowsByCreatorQuery,
  useGetWorkflowStagesQuery,
  useCreateWorkflowMutation,
  useUpdateWorkflowMutation,
  useDeleteWorkflowMutation,
  useAddStageToWorkflowMutation,
  useRemoveStageFromWorkflowMutation,
  useUpdateWorkflowStageOrderMutation,
  useReorderWorkflowStagesMutation,
} = workflowApi;