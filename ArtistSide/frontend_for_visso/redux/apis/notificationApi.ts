import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store';

export interface Notification {
  id: string;
  userId: string;
  type: 'REMINDER' | 'ORDER_ASSIGNED' | 'ORDER_STATUS_CHANGE' | 'STAGE_CHANGE' | 
        'COMMENT_ADDED' | 'DEADLINE_APPROACHING' | 'EXTERNAL_ORDER_RECEIVED' | 
        'WORKFLOW_ASSIGNED' | 'SYSTEM_ALERT' | 'MENTION';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  title: string;
  message: string;
  isRead: boolean;
  readAt?: string | null;
  orderId?: string | null;
  externalOrderId?: string | null;
  workflowId?: string | null;
  stageId?: string | null;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationsResponse {
  success: boolean;
  count: number;
  notifications: Notification[];
}

export interface NotificationResponse {
  success: boolean;
  notification: Notification;
}

export interface UnreadCountResponse {
  success: boolean;
  unreadCount: number;
}

export interface CreateNotificationRequest {
  userId: string;
  type?: 'REMINDER' | 'ORDER_ASSIGNED' | 'ORDER_STATUS_CHANGE' | 'STAGE_CHANGE' | 
        'COMMENT_ADDED' | 'DEADLINE_APPROACHING' | 'EXTERNAL_ORDER_RECEIVED' | 
        'WORKFLOW_ASSIGNED' | 'SYSTEM_ALERT' | 'MENTION';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  title: string;
  message: string;
  orderId?: string;
  externalOrderId?: string;
  workflowId?: string;
  stageId?: string;
  metadata?: any;
}

export interface CreateReminderRequest {
  title: string;
  message: string;
  metadata?: any;
}

export interface MarkAsReadResponse {
  success: boolean;
  msg: string;
  notification: Notification;
}

export interface MarkAllAsReadResponse {
  success: boolean;
  msg: string;
  count: number;
}

export interface DeleteNotificationResponse {
  success: boolean;
  msg: string;
}

export interface DeleteAllNotificationsResponse {
  success: boolean;
  msg: string;
  count: number;
}

export interface CleanupResponse {
  success: boolean;
  msg: string;
  count: number;
}

export interface NotificationFilters {
  isRead?: boolean;
  type?: string;
  priority?: string;
}

export const notificationApi = createApi({
  reducerPath: 'notificationApi',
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
  tagTypes: ['Notification', 'UnreadCount'],
  endpoints: (builder) => ({
    getUserNotifications: builder.query<NotificationsResponse, NotificationFilters | void>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters) {
          if (filters.isRead !== undefined) {
            params.append('isRead', String(filters.isRead));
          }
          if (filters.type) {
            params.append('type', filters.type);
          }
          if (filters.priority) {
            params.append('priority', filters.priority);
          }
        }
        return `/notifications${params.toString() ? `?${params.toString()}` : ''}`;
      },
      providesTags: (result) =>
        result?.notifications
          ? [
              ...result.notifications.map(({ id }) => ({ type: 'Notification' as const, id })),
              { type: 'Notification', id: 'LIST' },
            ]
          : [{ type: 'Notification', id: 'LIST' }],
    }),

    getUnreadCount: builder.query<UnreadCountResponse, void>({
      query: () => '/notifications/unread/count',
      providesTags: [{ type: 'UnreadCount', id: 'COUNT' }],
    }),

    getNotification: builder.query<NotificationResponse, string>({
      query: (id) => `/notifications/${id}`,
      providesTags: (result, error, id) => [{ type: 'Notification', id }],
    }),

    markAsRead: builder.mutation<MarkAsReadResponse, string>({
      query: (id) => ({
        url: `/notifications/${id}/read`,
        method: 'PATCH',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Notification', id },
        { type: 'Notification', id: 'LIST' },
        { type: 'UnreadCount', id: 'COUNT' },
      ],
    }),

    markAllAsRead: builder.mutation<MarkAllAsReadResponse, void>({
      query: () => ({
        url: '/notifications/read-all',
        method: 'PATCH',
      }),
      invalidatesTags: [
        { type: 'Notification', id: 'LIST' },
        { type: 'UnreadCount', id: 'COUNT' },
      ],
    }),

    deleteNotification: builder.mutation<DeleteNotificationResponse, string>({
      query: (id) => ({
        url: `/notifications/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Notification', id },
        { type: 'Notification', id: 'LIST' },
        { type: 'UnreadCount', id: 'COUNT' },
      ],
    }),

    deleteAllNotifications: builder.mutation<DeleteAllNotificationsResponse, void>({
      query: () => ({
        url: '/notifications',
        method: 'DELETE',
      }),
      invalidatesTags: [
        { type: 'Notification', id: 'LIST' },
        { type: 'UnreadCount', id: 'COUNT' },
      ],
    }),

    createNotification: builder.mutation<NotificationResponse, CreateNotificationRequest>({
      query: (data) => ({
        url: '/notifications',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: [
        { type: 'Notification', id: 'LIST' },
        { type: 'UnreadCount', id: 'COUNT' },
      ],
    }),

    createReminder: builder.mutation<NotificationResponse, CreateReminderRequest>({
      query: (data) => ({
        url: '/notifications/reminder',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: [
        { type: 'Notification', id: 'LIST' },
        { type: 'UnreadCount', id: 'COUNT' },
      ],
    }),

    cleanupOldNotifications: builder.mutation<CleanupResponse, number | void>({
      query: (daysOld = 30) => ({
        url: `/notifications/cleanup/old?daysOld=${daysOld}`,
        method: 'DELETE',
      }),
      invalidatesTags: [
        { type: 'Notification', id: 'LIST' },
        { type: 'UnreadCount', id: 'COUNT' },
      ],
    }),
  }),
});

export const {
  useGetUserNotificationsQuery,
  useGetUnreadCountQuery,
  useGetNotificationQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
  useDeleteNotificationMutation,
  useDeleteAllNotificationsMutation,
  useCreateNotificationMutation,
  useCreateReminderMutation,
  useCleanupOldNotificationsMutation,
} = notificationApi;