import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store';

export interface WorkflowStageAssignment {
  id: string;
  orderId: string;
  workflowStageId: string;
  artistId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  order: {
    id: string;
    title: string;
    status: string;
  };
  workflowStage: {
    id: string;
    order: number;
    workflow: {
      id: string;
      name: string;
      description?: string | null;
      organisationId: string;
      isActive: boolean;
    };
    stage: {
      id: string;
      name: string;
      description?: string | null;
      color?: string | null;
    };
  };
  artist: {
    id: string;
    name: string;
    email: string;
    role: string;
    organisationId: string;
  };
}

export interface CreateAssignmentRequest {
  orderId: string;
  workflowStageId: string;
  artistId: string;
  isActive?: boolean;
}

export interface UpdateAssignmentRequest {
  artistId?: string;
  isActive?: boolean;
}

export interface DeleteAssignmentRequest {
  id: string;
  orderId?: string;
  workflowStageId?: string;
  artistId?: string;
}

export interface AssignmentsResponse {
  success: boolean;
  assignments: WorkflowStageAssignment[];
}

export interface AssignmentResponse {
  success: boolean;
  assignment: WorkflowStageAssignment;
}

export interface CreateAssignmentResponse {
  success: boolean;
  msg: string;
  assignment: WorkflowStageAssignment;
}

export interface UpdateAssignmentResponse {
  success: boolean;
  msg: string;
  assignment: WorkflowStageAssignment;
}

export interface DeleteAssignmentResponse {
  success: boolean;
  msg: string;
}

export const workflowStageAssignmentApi = createApi({
  reducerPath: 'workflowStageAssignmentApi',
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
  tagTypes: ['WorkflowStageAssignment', 'Workflow', 'WorkflowStage', 'Order', 'Artist'],
  endpoints: (builder) => ({
    getAssignments: builder.query<AssignmentsResponse, void>({
      query: () => '/workflow-stage-assignments',
      providesTags: (result) =>
        result?.assignments
          ? [
              ...result.assignments.map(({ id }) => ({ type: 'WorkflowStageAssignment' as const, id })),
              { type: 'WorkflowStageAssignment', id: 'LIST' },
            ]
          : [{ type: 'WorkflowStageAssignment', id: 'LIST' }],
    }),

    getAssignmentById: builder.query<AssignmentResponse, string>({
      query: (id) => `/workflow-stage-assignments/${id}`,
      providesTags: (result, error, id) => [
        { type: 'WorkflowStageAssignment' as const, id },
        ...(result?.assignment ? [
          { type: 'WorkflowStageAssignment' as const, id: `ORDER_${result.assignment.orderId}` },
          { type: 'WorkflowStageAssignment' as const, id: `WORKFLOW_STAGE_${result.assignment.workflowStageId}` },
          { type: 'WorkflowStageAssignment' as const, id: `ARTIST_${result.assignment.artistId}` },
        ] : []),
      ],
    }),

    getAssignmentsByOrder: builder.query<AssignmentsResponse, string>({
      query: (orderId) => `/workflow-stage-assignments/order/${orderId}`,
      providesTags: (result, error, orderId) =>
        result?.assignments
          ? [
              ...result.assignments.map(({ id }) => ({ type: 'WorkflowStageAssignment' as const, id })),
              { type: 'WorkflowStageAssignment', id: `ORDER_${orderId}` },
            ]
          : [{ type: 'WorkflowStageAssignment', id: `ORDER_${orderId}` }],
    }),

    getAssignmentsByWorkflow: builder.query<AssignmentsResponse, string>({
      query: (workflowId) => `/workflow-stage-assignments/workflow/${workflowId}`,
      providesTags: (result, error, workflowId) =>
        result?.assignments
          ? [
              ...result.assignments.map(({ id }) => ({ type: 'WorkflowStageAssignment' as const, id })),
              { type: 'WorkflowStageAssignment', id: `WORKFLOW_${workflowId}` },
              { type: 'Workflow', id: workflowId },
            ]
          : [
              { type: 'WorkflowStageAssignment', id: `WORKFLOW_${workflowId}` },
              { type: 'Workflow', id: workflowId },
            ],
    }),

    getAssignmentsByWorkflowStage: builder.query<AssignmentsResponse, string>({
      query: (workflowStageId) => `/workflow-stage-assignments/workflow-stage/${workflowStageId}`,
      providesTags: (result, error, workflowStageId) =>
        result?.assignments
          ? [
              ...result.assignments.map(({ id }) => ({ type: 'WorkflowStageAssignment' as const, id })),
              { type: 'WorkflowStageAssignment', id: `WORKFLOW_STAGE_${workflowStageId}` },
              { type: 'WorkflowStage', id: workflowStageId },
            ]
          : [
              { type: 'WorkflowStageAssignment', id: `WORKFLOW_STAGE_${workflowStageId}` },
              { type: 'WorkflowStage', id: workflowStageId },
            ],
    }),

    getAssignmentsByArtist: builder.query<AssignmentsResponse, string>({
      query: (artistId) => `/workflow-stage-assignments/artist/${artistId}`,
      providesTags: (result, error, artistId) =>
        result?.assignments
          ? [
              ...result.assignments.map(({ id }) => ({ type: 'WorkflowStageAssignment' as const, id })),
              { type: 'WorkflowStageAssignment', id: `ARTIST_${artistId}` },
              { type: 'Artist', id: artistId },
            ]
          : [
              { type: 'WorkflowStageAssignment', id: `ARTIST_${artistId}` },
              { type: 'Artist', id: artistId },
            ],
    }),

    createAssignment: builder.mutation<CreateAssignmentResponse, CreateAssignmentRequest>({
      query: (newAssignment) => ({
        url: '/workflow-stage-assignments',
        method: 'POST',
        body: newAssignment,
      }),
      invalidatesTags: (result, error, { orderId, workflowStageId, artistId }) => [
        { type: 'WorkflowStageAssignment', id: 'LIST' },
        { type: 'WorkflowStageAssignment', id: `ORDER_${orderId}` },
        { type: 'WorkflowStageAssignment', id: `WORKFLOW_STAGE_${workflowStageId}` },
        { type: 'WorkflowStageAssignment', id: `ARTIST_${artistId}` },
        { type: 'Order', id: orderId },
        { type: 'WorkflowStage', id: workflowStageId },
        { type: 'Artist', id: artistId },
      ],
    }),

    updateAssignment: builder.mutation<UpdateAssignmentResponse, { id: string; data: UpdateAssignmentRequest }>({
      query: ({ id, data }) => ({
        url: `/workflow-stage-assignments/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => {
        const tags: any[] = [
          { type: 'WorkflowStageAssignment', id },
          { type: 'WorkflowStageAssignment', id: 'LIST' },
        ];

        // If we have the updated assignment data, invalidate all related entities
        if (result?.assignment) {
          tags.push(
            { type: 'WorkflowStageAssignment', id: `ORDER_${result.assignment.orderId}` },
            { type: 'WorkflowStageAssignment', id: `WORKFLOW_STAGE_${result.assignment.workflowStageId}` },
            { type: 'WorkflowStageAssignment', id: `ARTIST_${result.assignment.artistId}` },
            { type: 'Order', id: result.assignment.orderId },
            { type: 'WorkflowStage', id: result.assignment.workflowStageId },
            { type: 'Artist', id: result.assignment.artistId }
          );
        }

        return tags;
      },
    }),

    deleteAssignment: builder.mutation<DeleteAssignmentResponse, DeleteAssignmentRequest>({
      query: ({ id }) => ({
        url: `/workflow-stage-assignments/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { id, orderId, workflowStageId, artistId }) => {
        const tags: any[] = [
          { type: 'WorkflowStageAssignment', id },
          { type: 'WorkflowStageAssignment', id: 'LIST' },
        ];

        // Invalidate related entities if IDs are provided
        if (orderId) {
          tags.push(
            { type: 'WorkflowStageAssignment', id: `ORDER_${orderId}` },
            { type: 'Order', id: orderId }
          );
        }

        if (workflowStageId) {
          tags.push(
            { type: 'WorkflowStageAssignment', id: `WORKFLOW_STAGE_${workflowStageId}` },
            { type: 'WorkflowStage', id: workflowStageId }
          );
        }

        if (artistId) {
          tags.push(
            { type: 'WorkflowStageAssignment', id: `ARTIST_${artistId}` },
            { type: 'Artist', id: artistId }
          );
        }

        return tags;
      },
    }),
  }),
});

export const {
  useGetAssignmentsQuery,
  useGetAssignmentByIdQuery,
  useGetAssignmentsByOrderQuery,
  useLazyGetAssignmentsByOrderQuery,
  useGetAssignmentsByWorkflowQuery,
  useGetAssignmentsByWorkflowStageQuery,
  useLazyGetAssignmentsByWorkflowStageQuery,
  useGetAssignmentsByArtistQuery,
  useCreateAssignmentMutation,
  useUpdateAssignmentMutation,
  useDeleteAssignmentMutation,
} = workflowStageAssignmentApi;