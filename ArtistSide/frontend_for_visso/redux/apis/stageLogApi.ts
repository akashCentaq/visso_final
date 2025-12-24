import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store';

const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://192.168.18.92:8000/api',
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token || localStorage.getItem('token');
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

export interface StageBreakLog {
  id: string;
  stageLogId: string;
  userId: string;
  pauseTime: string;
  resumeTime: string | null;
  duration: number | null;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
  stageLog?: {
    id: string;
    orderId: string;
    stageId: string;
  };
}

export interface StageLog {
  id: string;
  orderId: string;
  stageId: string;
  userId: string;
  status: 'NOT_YET_STARTED' | 'STARTED' | 'PAUSE' | 'RESUME' | 'COMPLETED';
  startTime: string;
  endTime: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  order?: {
    id: string;
    title: string;
  };
  stage?: {
    id: string;
    name: string;
    color: string;
  };
  user?: {
    id: string;
    name: string;
    email: string;
  };
  stageBreakLogs?: StageBreakLog[];
}

export const stageLogApi = createApi({
  reducerPath: 'stageLogApi',
  baseQuery,
  tagTypes: ['StageLog', 'StageBreakLog'],
  endpoints: (builder) => ({
    // Get stage logs for an order
    getStageLogsByOrder: builder.query<{ success: boolean; stageLogs: StageLog[] }, string>({
      query: (orderId) => `/stage-logs/order/${orderId}`,
      providesTags: (result, error, orderId) => [
        { type: 'StageLog', id: `ORDER-${orderId}` },
      ],
    }),

    // Get stage logs for a stage
    getStageLogsByStage: builder.query<{ success: boolean; stageLogs: StageLog[] }, string>({
      query: (stageId) => `/stage-logs/stage/${stageId}`,
      providesTags: (result, error, stageId) => [
        { type: 'StageLog', id: `STAGE-${stageId}` },
      ],
    }),

    // Get stage logs for a user (artist)
    getStageLogsByUser: builder.query<{ success: boolean; stageLogs: StageLog[] }, string>({
      query: (userId) => `/stage-logs/user/${userId}`,
      providesTags: (result, error, userId) => [
        { type: 'StageLog', id: `USER-${userId}` },
      ],
    }),

    // Get specific stage log
    getStageLogById: builder.query<{ success: boolean; stageLog: StageLog }, string>({
      query: (id) => `/stage-logs/${id}`,
      providesTags: (result, error, id) => [{ type: 'StageLog', id }],
    }),

    // Get all break logs for a specific stage log
    getBreakLogsByStageLog: builder.query<StageBreakLog[], string>({
      query: (stageLogId) => `/stage-break-logs/stage-log/${stageLogId}`,
      providesTags: (result, error, stageLogId) => [
        { type: 'StageBreakLog', id: `STAGE-LOG-${stageLogId}` },
      ],
    }),

    // Get total break duration for a specific stage log
    getTotalBreakDuration: builder.query<{ stageLogId: string; totalDuration: number }, string>({
      query: (stageLogId) => `/stage-break-logs/stage-log/${stageLogId}/duration`,
      providesTags: (result, error, stageLogId) => [
        { type: 'StageBreakLog', id: `DURATION-${stageLogId}` },
      ],
    }),

    // Get active break log for a specific stage log
    getActiveBreakLog: builder.query<StageBreakLog, string>({
      query: (stageLogId) => `/stage-break-logs/stage-log/${stageLogId}/active`,
      providesTags: (result, error, stageLogId) => [
        { type: 'StageBreakLog', id: `ACTIVE-${stageLogId}` },
      ],
    }),

    // Get break log by ID
    getBreakLogById: builder.query<StageBreakLog, string>({
      query: (id) => `/stage-break-logs/${id}`,
      providesTags: (result, error, id) => [{ type: 'StageBreakLog', id }],
    }),
  }),
});

export const {
  useGetStageLogsByOrderQuery,
  useGetStageLogsByStageQuery,
  useGetStageLogsByUserQuery,
  useGetStageLogByIdQuery,
  useGetBreakLogsByStageLogQuery,
  useGetTotalBreakDurationQuery,
  useGetActiveBreakLogQuery,
  useGetBreakLogByIdQuery,
} = stageLogApi;