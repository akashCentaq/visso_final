import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store';

export interface CoverImage {
  id: string;
  imageUrl: string;
  imageName: string;
  fileSize?: string | null;
  mimeType?: string | null;
  createdAt: string;
}

export interface Order {
  id: string;
  title: string;
  description: string;
  status: string;
  isVerified?: boolean;
  stageStatus: 'NOT_YET_STARTED' | 'STARTED' | 'COMPLETED' | 'PAUSE' | 'RESUME';
  clientId: string;
  artistId?: string | null;
  listId?: string | null;
  organisationId: string;
  workflowId?: string | null;
  currentStageId?: string | null;
  tag?: string;
  startTime?: string | null;
  endTime?: string | null;
  scheduledStartTime?: string | null;
  scheduledEndTime?: string | null;
  scheduled: boolean;
  inList: boolean;
  createdAt: string;
  updatedAt: string;
  coverImage?: CoverImage | null;
  client?: {
    id: string;
    name: string;
    email: string;
    role?: string;
  };
  artist?: {
    id: string;
    name: string;
    email: string;
    role?: string;
  } | null;
  list?: {
    id: string;
    name: string;
    userId?: string;
  } | null;
  organisation?: {
    id: string;
    name: string;
  };
}

export interface ExternalOrderFile {
  id: string;
  externalFileId: number;
  fileName: string;
  fileType: string | null;
  fileSize: string | null;
  storageUrl: string;
  fileCategory: 'INPUT' | 'OUTPUT';
  uploadedBy: number;
  createdAt: string;
}

export interface ExternalReferenceLink {
  id: string;
  externalLinkId: number;
  url: string;
  description: string | null;
  createdAt: string;
}

export interface ExternalOrderComment {
  id: string;
  comment: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

export interface ExternalOrder {
  id: string;
  externalOrderId: string;
  externalOrderNumber: string;
  title: string;
  description: string;
  originalStatus: string;
  status: string;
  priority: string;
  currentVersion: number;
  revisionCount: number;
  deadline: string | null;
  completedAt: string | null;
  referenceLinks: ExternalReferenceLink[];
  files: ExternalOrderFile[];
  comments: ExternalOrderComment[];
  service?: {
    id: string;
    serviceUniqueId: string;
    serviceName: string;
  } | null;
}

export interface RevisionFile {
  id: string;
  fileName: string;
  fileType: string | null;
  fileSize: string | null;
  storageUrl: string;
  storageKey: string;
  description: string | null;
  uploadedBy: string;
  createdAt: string;
}

export interface RevisionReferenceLink {
  id: string;
  url: string;
  description: string | null;
  createdAt: string;
}

export interface RevisionRequest {
  id: string;
  revisionNotes: string;
  forVersion: number;
  nextVersion: number;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'UPLOADED';
  converted: boolean;
  convertedOrderId: string | null;
  createdAt: string;
  completedAt: string | null;
  requester: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  order?: {
    id: string;
    title: string;
    status: string;
  } | null;
  externalOrder?: {
    id: string;
    title: string;
    externalOrderNumber: string;
    status: string;
  } | null;
  service?: {
    id: string;
    serviceUniqueId: string;
    serviceName: string;
  } | null;
  revisionFiles: RevisionFile[];
  revisionReferenceLinks: RevisionReferenceLink[];
}

export interface CreateOrderRequest {
  title: string;
  description: string;
  status?: string;
  tag?: string;
  listId?: string;
}

export interface UpdateOrderRequest {
  title?: string;
  description?: string;
  status?: string;
  stageStatus?: 'NOT_YET_STARTED' | 'STARTED' | 'COMPLETED' | 'PAUSE' | 'RESUME';
  tag?: string;
  artistId?: string | null;
  currentStageId?: string | null;
  workflowId?: string | null;
}

export interface AssignArtistRequest {
  artistId: string;
}

export interface AssignWorkflowRequest {
  workflowId: string;
}

export interface ScheduleOrderRequest {
  scheduledStartTime: string;
  scheduledEndTime: string;
}

export interface AddToListRequest {
  listId: string;
}

export interface OrdersResponse {
  success: boolean;
  orders: Order[];
}

export interface OrderResponse {
  success: boolean;
  order: Order;
}

export interface CreateOrderResponse {
  success: boolean;
  msg: string;
  order: Order;
}

export interface UpdateOrderResponse {
  success: boolean;
  msg: string;
  order: Order;
}

export interface DeleteOrderResponse {
  success: boolean;
  msg: string;
}

export interface CompleteOrderResponse {
  success: boolean;
  order: Order & {
    externalOrder?: ExternalOrder | null;
    revisionRequest?: RevisionRequest | null;
  };
}

export interface UpdateCompleteOrderRequest {
  title?: string;
  description?: string;
  status?: string;
  stageStatus?: 'NOT_YET_STARTED' | 'STARTED' | 'COMPLETED' | 'PAUSE' | 'RESUME';
  tag?: string;
  artistId?: string | null;
  currentStageId?: string | null;
  workflowId?: string | null;
  scheduledStartTime?: string;
  scheduledEndTime?: string;
  externalOrderData?: {
    title?: string;
    description?: string;
    status?: string;
    priority?: string;
    deadline?: string;
  };
}

export const orderApi = createApi({
  reducerPath: 'orderApi',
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
  tagTypes: ['Order', 'List', 'StageLog', 'CoverImage', 'RevisionRequest'],
  endpoints: (builder) => ({
    getOrders: builder.query<OrdersResponse, void>({
      query: () => '/orders',
      providesTags: (result) =>
        result?.orders
          ? [
              ...result.orders.map(({ id }) => ({ type: 'Order' as const, id })),
              { type: 'Order', id: 'LIST' },
            ]
          : [{ type: 'Order', id: 'LIST' }],
    }),

    getOrderById: builder.query<OrderResponse, string>({
      query: (id) => `/orders/${id}`,
      providesTags: (result, error, id) => [
        { type: 'Order', id },
        { type: 'CoverImage', id },
      ],
    }),

    getClientOrders: builder.query<OrdersResponse, string>({
      query: (clientId) => `/orders/client/${clientId}`,
      providesTags: (result) =>
        result?.orders
          ? [
              ...result.orders.map(({ id }) => ({ type: 'Order' as const, id })),
              { type: 'Order', id: 'CLIENT_LIST' },
            ]
          : [{ type: 'Order', id: 'CLIENT_LIST' }],
    }),

    getArtistOrders: builder.query<OrdersResponse, string>({
      query: (artistId) => `/orders/artist/${artistId}`,
      providesTags: (result) =>
        result?.orders
          ? [
              ...result.orders.map(({ id }) => ({ type: 'Order' as const, id })),
              { type: 'Order', id: 'ARTIST_LIST' },
            ]
          : [{ type: 'Order', id: 'ARTIST_LIST' }],
    }),

    getListOrders: builder.query<OrdersResponse, string>({
      query: (listId) => `/orders/list/${listId}`,
      providesTags: (result) =>
        result?.orders
          ? [
              ...result.orders.map(({ id }) => ({ type: 'Order' as const, id })),
              { type: 'Order', id: 'LIST_ORDERS' },
            ]
          : [{ type: 'Order', id: 'LIST_ORDERS' }],
    }),

    getWorkflowOrders: builder.query<OrdersResponse, string>({
      query: (workflowId) => `/orders/workflow/${workflowId}`,
      providesTags: (result) =>
        result?.orders
          ? [
              ...result.orders.map(({ id }) => ({ type: 'Order' as const, id })),
              { type: 'Order', id: 'WORKFLOW_ORDERS' },
            ]
          : [{ type: 'Order', id: 'WORKFLOW_ORDERS' }],
    }),

    getStageOrders: builder.query<OrdersResponse, string>({
      query: (stageId) => `/orders/stage/${stageId}`,
      providesTags: (result) =>
        result?.orders
          ? [
              ...result.orders.map(({ id }) => ({ type: 'Order' as const, id })),
              { type: 'Order', id: 'STAGE_ORDERS' },
            ]
          : [{ type: 'Order', id: 'STAGE_ORDERS' }],
    }),

    getWorkflowStageOrders: builder.query<OrdersResponse, { workflowId: string; stageId: string }>({
      query: ({ workflowId, stageId }) => `/orders/workflow/${workflowId}/stage/${stageId}`,
      providesTags: (result) =>
        result?.orders
          ? [
              ...result.orders.map(({ id }) => ({ type: 'Order' as const, id })),
              { type: 'Order', id: 'WORKFLOW_STAGE_ORDERS' },
            ]
          : [{ type: 'Order', id: 'WORKFLOW_STAGE_ORDERS' }],
    }),

    createOrder: builder.mutation<CreateOrderResponse, CreateOrderRequest>({
      query: (newOrder) => ({
        url: '/orders',
        method: 'POST',
        body: newOrder,
      }),
      invalidatesTags: [
        { type: 'Order', id: 'LIST' },
        { type: 'Order', id: 'CLIENT_LIST' },
        { type: 'Order', id: 'ARTIST_LIST' },
      ],
    }),

    updateOrder: builder.mutation<UpdateOrderResponse, { id: string; data: UpdateOrderRequest }>({
      query: ({ id, data }) => ({
        url: `/orders/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Order', id },
        { type: 'Order', id: 'LIST' },
        { type: 'Order', id: 'CLIENT_LIST' },
        { type: 'Order', id: 'ARTIST_LIST' },
        { type: 'StageLog', id: `ORDER-${id}` },
        { type: 'CoverImage', id },
      ],
    }),

    deleteOrder: builder.mutation<DeleteOrderResponse, string>({
      query: (id) => ({
        url: `/orders/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Order', id },
        { type: 'Order', id: 'LIST' },
        { type: 'Order', id: 'CLIENT_LIST' },
        { type: 'Order', id: 'ARTIST_LIST' },
        { type: 'CoverImage', id },
      ],
    }),

    assignArtist: builder.mutation<UpdateOrderResponse, { id: string; data: AssignArtistRequest }>({
      query: ({ id, data }) => ({
        url: `/orders/${id}/assign`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Order', id },
        { type: 'Order', id: 'LIST' },
        { type: 'Order', id: 'ARTIST_LIST' },
        { type: 'Order', id: 'CLIENT_LIST' },
      ],
    }),

    assignWorkflow: builder.mutation<UpdateOrderResponse, { id: string; data: AssignWorkflowRequest }>({
      query: ({ id, data }) => ({
        url: `/orders/${id}/workflow`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Order', id },
        { type: 'Order', id: 'LIST' },
        { type: 'Order', id: 'ARTIST_LIST' },
        { type: 'Order', id: 'CLIENT_LIST' },
      ],
    }),

    scheduleOrder: builder.mutation<UpdateOrderResponse, { id: string; data: ScheduleOrderRequest }>({
      query: ({ id, data }) => ({
        url: `/orders/${id}/schedule`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Order', id },
        { type: 'Order', id: 'LIST' },
        { type: 'Order', id: 'CLIENT_LIST' },
        { type: 'Order', id: 'ARTIST_LIST' },
      ],
    }),

    addToList: builder.mutation<UpdateOrderResponse, { id: string; data: AddToListRequest }>({
      query: ({ id, data }) => ({
        url: `/orders/${id}/addToList`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id, data }) => [
        { type: 'Order', id },
        { type: 'Order', id: 'LIST' },
        { type: 'Order', id: 'LIST_ORDERS' },
        { type: 'Order', id: 'CLIENT_LIST' },
        { type: 'Order', id: 'ARTIST_LIST' },
        { type: 'List', id: data.listId },
        { type: 'List', id: 'LIST' },
        { type: 'List', id: 'USER_LIST' },
      ],
    }),

    removeFromList: builder.mutation<UpdateOrderResponse, string>({
      query: (id) => ({
        url: `/orders/${id}/removeFromList`,
        method: 'PATCH',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Order', id },
        { type: 'Order', id: 'LIST' },
        { type: 'Order', id: 'LIST_ORDERS' },
        { type: 'Order', id: 'CLIENT_LIST' },
        { type: 'Order', id: 'ARTIST_LIST' },
        { type: 'List', id: 'LIST' },
        { type: 'List', id: 'USER_LIST' },
      ],
    }),

    getCompleteOrderDetails: builder.query<CompleteOrderResponse, string>({
      query: (id) => `/orders/${id}/complete`,
      providesTags: (result, error, id) => [
        { type: 'Order', id },
        { type: 'CoverImage', id },
        { type: 'RevisionRequest', id },
      ],
    }),

    updateCompleteOrderDetails: builder.mutation<CompleteOrderResponse, { id: string; data: UpdateCompleteOrderRequest }>({
      query: ({ id, data }) => ({
        url: `/orders/${id}/complete`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Order', id },
        { type: 'Order', id: 'LIST' },
        { type: 'CoverImage', id },
        { type: 'RevisionRequest', id },
      ],
    }),
  }),
});

export const {
  useGetOrdersQuery,
  useGetOrderByIdQuery,
  useGetClientOrdersQuery,
  useGetArtistOrdersQuery,
  useGetListOrdersQuery,
  useGetWorkflowOrdersQuery,
  useGetStageOrdersQuery,
  useGetWorkflowStageOrdersQuery,
  useCreateOrderMutation,
  useUpdateOrderMutation,
  useDeleteOrderMutation,
  useAssignArtistMutation,
  useAssignWorkflowMutation,
  useScheduleOrderMutation,
  useAddToListMutation,
  useRemoveFromListMutation,
  useGetCompleteOrderDetailsQuery,
  useUpdateCompleteOrderDetailsMutation,
} = orderApi;