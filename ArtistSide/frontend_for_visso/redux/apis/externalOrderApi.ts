import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store';

export interface ExternalOrder {
  id: string;
  externalOrderId: string;
  externalOrderNumber: string;
  title: string;
  description: string;
  originalStatus: string;
  status: 'PENDING_REVIEW' | 'REVIEWED' | 'APPROVED' | 'REJECTED' | 'CONVERTED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  currentVersion: number;
  revisionCount: number;
  deadline?: string | null;
  completedAt?: string | null;
  externalCreatedAt: string;
  externalUpdatedAt?: string | null;
  receivedAt: string;
  reviewedAt?: string | null;
  convertedAt?: string | null;
  organisationId: string;
  clientExternalId: string;
  clientFullName: string;
  clientEmail: string;
  clientRole: string;
  artistExternalId?: string | null;
  artistFullName?: string | null;
  artistEmail?: string | null;
  artistRole?: string | null;
  organisation?: {
    id: string;
    name: string;
    email?: string;
  };
  reviewedBy?: {
    id: string;
    name: string;
    email: string;
    role: string;
  } | null;
  convertedOrder?: {
    id: string;
    title: string;
    status: string;
    createdAt: string;
  } | null;
  referenceLinks?: ReferenceLink[];
  files?: ExternalFile[];
  comments?: ExternalOrderComment[];
  _count?: {
    referenceLinks: number;
    files: number;
    comments: number;
  };
}

export interface ReferenceLink {
  id: string;
  externalLinkId: string;
  url: string;
  description: string;
  createdAt: string;
}

export interface ExternalFile {
  id: string;
  externalFileId: string;
  fileName: string;
  fileType: string;
  fileSize: bigint | null;
  storageUrl: string;
  fileCategory: 'REFERENCE' | 'SOURCE' | 'OUTPUT' | 'REVISION' | 'OTHER';
  uploadedBy: string;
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

export interface ExternalOrdersResponse {
  success: boolean;
  orders: ExternalOrder[];
}

export interface ExternalOrderResponse {
  success: boolean;
  order: ExternalOrder;
}

export interface AddCommentRequest {
  comment: string;
}

export interface AddCommentResponse {
  success: boolean;
  msg: string;
  comment: ExternalOrderComment;
}

export interface UpdateStatusRequest {
  status: 'PENDING_REVIEW' | 'REVIEWED' | 'APPROVED' | 'REJECTED';
}

export interface UpdateStatusResponse {
  success: boolean;
  msg: string;
  order: ExternalOrder;
}

export interface ConvertToOrderRequest {
  clientId?: string;
  artistId?: string;
  workflowId?: string;
  listId?: string;
  tag?: string;
  organisationId?: string;
}

export interface ConvertToOrderResponse {
  success: boolean;
  msg: string;
  order: any;
}

export interface OrderVersionMapping {
  externalOrderId: string;
  externalOrderNumber: string;
  versions: {
    version: number;
    orderId: string;
    orderTitle: string;
    orderStatus: string;
    createdAt: string;
    revisionRequestId?: string;
    revisionNotes?: string;
  }[];
}

export interface OrderVersionMappingResponse {
  success: boolean;
  data: OrderVersionMapping;
}

export const externalOrderApi = createApi({
  reducerPath: 'externalOrderApi',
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
  tagTypes: ['ExternalOrder'],
  endpoints: (builder) => ({
    getExternalOrders: builder.query<ExternalOrdersResponse, { status?: string } | void>({
      query: (params) => ({
        url: '/externalOrder',
        params: params || {},
      }),
      providesTags: (result) =>
        result?.orders
          ? [
              ...result.orders.map(({ id }) => ({ type: 'ExternalOrder' as const, id })),
              { type: 'ExternalOrder', id: 'LIST' },
            ]
          : [{ type: 'ExternalOrder', id: 'LIST' }],
    }),

    getExternalOrderById: builder.query<ExternalOrderResponse, string>({
      query: (id) => `/externalOrder/${id}`,
      providesTags: (result, error, id) => [{ type: 'ExternalOrder', id }],
    }),

    addComment: builder.mutation<AddCommentResponse, { id: string; data: AddCommentRequest }>({
      query: ({ id, data }) => ({
        url: `/externalOrder/${id}/comments`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'ExternalOrder', id },
        { type: 'ExternalOrder', id: 'LIST' },
      ],
    }),

    updateStatus: builder.mutation<UpdateStatusResponse, { id: string; data: UpdateStatusRequest }>({
      query: ({ id, data }) => ({
        url: `/externalOrder/${id}/status`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'ExternalOrder', id },
        { type: 'ExternalOrder', id: 'LIST' },
      ],
    }),

    convertToOrder: builder.mutation<ConvertToOrderResponse, { id: string; data?: ConvertToOrderRequest }>({
      query: ({ id, data }) => ({
        url: `/externalOrder/${id}/convert`,
        method: 'POST',
        body: data || {},
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'ExternalOrder', id },
        { type: 'ExternalOrder', id: 'LIST' },
      ],
    }),

    getOrderVersionMapping: builder.query<OrderVersionMappingResponse, string>({
      query: (id) => `/externalOrder/${id}/versions`,
      providesTags: (result, error, id) => [{ type: 'ExternalOrder', id }],
    }),
  }),
});

export const {
  useGetExternalOrdersQuery,
  useGetExternalOrderByIdQuery,
  useAddCommentMutation,
  useUpdateStatusMutation,
  useConvertToOrderMutation,
  useGetOrderVersionMappingQuery,
} = externalOrderApi;