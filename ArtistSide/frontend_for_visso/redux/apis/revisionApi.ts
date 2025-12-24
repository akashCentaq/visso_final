import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store';

// User interfaces
export interface User {
  id: string;
  name: string;
  email: string;
  role?: string;
}

// Service interface
export interface Service {
  id: string;
  serviceUniqueId: string;
  serviceName: string;
}

// Order interfaces
export interface OrderBasic {
  id: string;
  title: string;
  description?: string;
  status: string;
  clientId?: string;
  artistId?: string;
  organisationId?: string;
  client?: User;
  artist?: User;
}

export interface ExternalOrderBasic {
  id: string;
  title: string;
  description?: string;
  externalOrderNumber: string;
  status: string;
  organisationId?: string;
}

// Revision File interface
export interface RevisionFile {
  id: string;
  revisionRequestId?: string;
  fileName: string;
  fileType: string | null;
  fileSize: string | null;
  storageUrl: string;
  storageKey: string;
  description: string | null;
  uploadedBy: string;
  createdAt: string;
  updatedAt?: string;
  uploader?: User;
}

// Revision Reference Link interface
export interface RevisionReferenceLink {
  id: string;
  revisionRequestId?: string;
  url: string;
  description: string | null;
  createdAt: string;
  updatedAt?: string;
}

// Converted Order interface (for converted revision requests)
export interface ConvertedOrder {
  id: string;
  title: string;
  status: string;
  createdAt: string;
}

// Main Revision Request interface
export interface RevisionRequest {
  id: string;
  orderId: string | null;
  externalOrderId: string | null;
  serviceId: string | null;
  requestedBy: string;
  revisionNotes: string;
  forVersion: number;
  nextVersion: number;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'UPLOADED';
  converted: boolean;
  convertedOrderId: string | null;
  createdAt: string;
  completedAt: string | null;
  updatedAt: string;
  requester: User;
  order?: OrderBasic | null;
  externalOrder?: ExternalOrderBasic | null;
  service?: Service | null;
  convertedOrder?: ConvertedOrder | null;
  revisionFiles?: RevisionFile[];
  revisionReferenceLinks?: RevisionReferenceLink[];
  _count?: {
    revisionFiles: number;
    revisionReferenceLinks: number;
  };
}

// API Response interfaces
export interface RevisionRequestsResponse {
  success: boolean;
  revisionRequests: RevisionRequest[];
}

export interface RevisionRequestResponse {
  success: boolean;
  revisionRequest: RevisionRequest;
}

export interface CreateRevisionRequestData {
  orderId?: string;
  externalOrderId?: string;
  serviceId?: string;
  revisionNotes: string;
  forVersion: number;
  nextVersion: number;
}

export interface CreateRevisionRequestResponse {
  success: boolean;
  msg: string;
  revisionRequest: RevisionRequest;
}

export interface UpdateRevisionRequestData {
  revisionNotes?: string;
  status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'UPLOADED';
  nextVersion?: number;
}

export interface UpdateRevisionRequestResponse {
  success: boolean;
  msg: string;
  revisionRequest: RevisionRequest;
}

export interface DeleteRevisionRequestResponse {
  success: boolean;
  msg: string;
}

export interface CreateRevisionFileData {
  fileName: string;
  fileType?: string | null;
  fileSize?: number | null;
  storageUrl: string;
  storageKey: string;
  description?: string | null;
}

export interface CreateRevisionFileResponse {
  success: boolean;
  msg: string;
  revisionFile: RevisionFile;
}

export interface DeleteRevisionFileResponse {
  success: boolean;
  msg: string;
}

export interface CreateRevisionReferenceLinkData {
  url: string;
  description?: string | null;
}

export interface CreateRevisionReferenceLinkResponse {
  success: boolean;
  msg: string;
  revisionReferenceLink: RevisionReferenceLink;
}

export interface DeleteRevisionReferenceLinkResponse {
  success: boolean;
  msg: string;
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
  order: any; // You can create a more specific type based on your Order model
}

export interface UnconvertedExternalOrdersAndRevisionsResponse {
  success: boolean;
  externalOrders: any[];
  revisionRequests: RevisionRequest[];
}

export interface ReceiveRevisionWebhookData {
  organization?: {
    id?: string;
    name?: string;
    contact_email?: string;
    contact_phone?: string;
    address?: string;
  };
  requester?: {
    email: string;
    full_name?: string;
    role?: string;
  };
  external_order_id?: string;
  order_title?: string;
  order_description?: string;
  service?: {
    service_unique_id: string;
    service_name: string;
  };
  revision_notes?: string;
  for_version?: number;
  next_version?: number;
  reference_links?: Array<{
    url: string;
    description?: string;
  }>;
  files?: Array<{
    file_name: string;
    file_type?: string;
    file_size?: number;
    storage_url: string;
    storage_key?: string;
    description?: string;
  }>;
}

export interface ReceiveRevisionWebhookResponse {
  success: boolean;
  msg: string;
  data: {
    revisionRequest: RevisionRequest;
    createdOrganisation: boolean;
    createdRequester: boolean;
    createdService: boolean;
  };
}

export const revisionApi = createApi({
  reducerPath: 'revisionApi',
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
  tagTypes: ['RevisionRequest', 'RevisionFile', 'RevisionReferenceLink', 'Order', 'ExternalOrder'],
  endpoints: (builder) => ({
    // Get unconverted external orders and revisions
    getUnconvertedExternalOrdersAndRevisions: builder.query<UnconvertedExternalOrdersAndRevisionsResponse, void>({
      query: () => '/revisions/externalAndRevision',
      providesTags: [
        { type: 'RevisionRequest', id: 'UNCONVERTED' },
        { type: 'ExternalOrder', id: 'UNCONVERTED' },
      ],
    }),

    // Get all revision requests
    getRevisionRequests: builder.query<RevisionRequestsResponse, void>({
      query: () => '/revisions',
      providesTags: (result) =>
        result?.revisionRequests
          ? [
              ...result.revisionRequests.map(({ id }) => ({ type: 'RevisionRequest' as const, id })),
              { type: 'RevisionRequest', id: 'LIST' },
            ]
          : [{ type: 'RevisionRequest', id: 'LIST' }],
    }),

    // Get a single revision request by ID
    getRevisionRequestById: builder.query<RevisionRequestResponse, string>({
      query: (id) => `/revisions/${id}`,
      providesTags: (result, error, id) => [
        { type: 'RevisionRequest', id },
        { type: 'RevisionFile', id: `REVISION-${id}` },
        { type: 'RevisionReferenceLink', id: `REVISION-${id}` },
      ],
    }),

    // Get revision requests by order ID
    getRevisionRequestsByOrderId: builder.query<RevisionRequestsResponse, string>({
      query: (orderId) => `/revisions/order/${orderId}`,
      providesTags: (result, error, orderId) => [
        { type: 'RevisionRequest', id: `ORDER-${orderId}` },
        { type: 'RevisionRequest', id: 'LIST' },
      ],
    }),

    // Get revision requests by external order ID
    getRevisionRequestsByExternalOrderId: builder.query<RevisionRequestsResponse, string>({
      query: (externalOrderId) => `/revisions/external-order/${externalOrderId}`,
      providesTags: (result, error, externalOrderId) => [
        { type: 'RevisionRequest', id: `EXTERNAL-${externalOrderId}` },
        { type: 'RevisionRequest', id: 'LIST' },
      ],
    }),

    // Get revision requests by service ID
    getRevisionRequestsByServiceId: builder.query<RevisionRequestsResponse, string>({
      query: (serviceId) => `/revisions/service/${serviceId}`,
      providesTags: (result, error, serviceId) => [
        { type: 'RevisionRequest', id: `SERVICE-${serviceId}` },
        { type: 'RevisionRequest', id: 'LIST' },
      ],
    }),

    // Create a new revision request
    createRevisionRequest: builder.mutation<CreateRevisionRequestResponse, CreateRevisionRequestData>({
      query: (data) => ({
        url: '/revisions',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (result, error, { orderId, externalOrderId }) => {
        const tags: any[] = [
          { type: 'RevisionRequest', id: 'LIST' },
          { type: 'RevisionRequest', id: 'UNCONVERTED' },
        ];
        
        if (orderId) {
          tags.push(
            { type: 'RevisionRequest', id: `ORDER-${orderId}` },
            { type: 'Order', id: orderId }
          );
        }
        
        if (externalOrderId) {
          tags.push(
            { type: 'RevisionRequest', id: `EXTERNAL-${externalOrderId}` },
            { type: 'ExternalOrder', id: externalOrderId }
          );
        }
        
        return tags;
      },
    }),

    // Update a revision request
    updateRevisionRequest: builder.mutation<
      UpdateRevisionRequestResponse,
      { id: string; data: UpdateRevisionRequestData }
    >({
      query: ({ id, data }) => ({
        url: `/revisions/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'RevisionRequest', id },
        { type: 'RevisionRequest', id: 'LIST' },
      ],
    }),

    // Delete a revision request
    deleteRevisionRequest: builder.mutation<DeleteRevisionRequestResponse, string>({
      query: (id) => ({
        url: `/revisions/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'RevisionRequest', id },
        { type: 'RevisionRequest', id: 'LIST' },
        { type: 'RevisionFile', id: `REVISION-${id}` },
        { type: 'RevisionReferenceLink', id: `REVISION-${id}` },
      ],
    }),

    // Create a revision file
    createRevisionFile: builder.mutation<
      CreateRevisionFileResponse,
      { revisionRequestId: string; data: CreateRevisionFileData }
    >({
      query: ({ revisionRequestId, data }) => ({
        url: `/revisions/${revisionRequestId}/files`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (result, error, { revisionRequestId }) => [
        { type: 'RevisionRequest', id: revisionRequestId },
        { type: 'RevisionFile', id: `REVISION-${revisionRequestId}` },
        { type: 'RevisionFile', id: 'LIST' },
      ],
    }),

    // Delete a revision file
    deleteRevisionFile: builder.mutation<
      DeleteRevisionFileResponse, 
      { id: string; revisionRequestId?: string }
    >({
      query: ({ id }) => ({
        url: `/revisions/files/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { id, revisionRequestId }) => {
        const tags: any[] = [{ type: 'RevisionFile', id: 'LIST' }];
        
        if (revisionRequestId) {
          tags.push(
            { type: 'RevisionRequest', id: revisionRequestId },
            { type: 'RevisionFile', id: `REVISION-${revisionRequestId}` }
          );
        }
        
        return tags;
      },
    }),

    // Create a revision reference link
    createRevisionReferenceLink: builder.mutation<
      CreateRevisionReferenceLinkResponse,
      { revisionRequestId: string; data: CreateRevisionReferenceLinkData }
    >({
      query: ({ revisionRequestId, data }) => ({
        url: `/revisions/${revisionRequestId}/reference-links`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (result, error, { revisionRequestId }) => [
        { type: 'RevisionRequest', id: revisionRequestId },
        { type: 'RevisionReferenceLink', id: `REVISION-${revisionRequestId}` },
        { type: 'RevisionReferenceLink', id: 'LIST' },
      ],
    }),

    // Delete a revision reference link
    deleteRevisionReferenceLink: builder.mutation<
      DeleteRevisionReferenceLinkResponse,
      { id: string; revisionRequestId?: string }
    >({
      query: ({ id }) => ({
        url: `/revisions/reference-links/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { id, revisionRequestId }) => {
        const tags: any[] = [{ type: 'RevisionReferenceLink', id: 'LIST' }];
        
        if (revisionRequestId) {
          tags.push(
            { type: 'RevisionRequest', id: revisionRequestId },
            { type: 'RevisionReferenceLink', id: `REVISION-${revisionRequestId}` }
          );
        }
        
        return tags;
      },
    }),

    // Convert revision request to order
    convertToOrder: builder.mutation<
      ConvertToOrderResponse, 
      { id: string; data?: ConvertToOrderRequest }
    >({
      query: ({ id, data }) => ({
        url: `/revisions/${id}/convert`,
        method: 'POST',
        body: data || {},
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'RevisionRequest', id },
        { type: 'RevisionRequest', id: 'LIST' },
        { type: 'RevisionRequest', id: 'UNCONVERTED' },
        { type: 'Order', id: 'LIST' },
        { type: 'ExternalOrder', id: 'UNCONVERTED' },
      ],
    }),

    // Receive external revision request from webhook (no auth)
    receiveRevisionWebhook: builder.mutation<
      ReceiveRevisionWebhookResponse,
      ReceiveRevisionWebhookData
    >({
      query: (data) => ({
        url: '/revisions/webhook',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: [
        { type: 'RevisionRequest', id: 'LIST' },
        { type: 'RevisionRequest', id: 'UNCONVERTED' },
        { type: 'ExternalOrder', id: 'LIST' },
        { type: 'ExternalOrder', id: 'UNCONVERTED' },
      ],
    }),
  }),
});

export const {
  useGetUnconvertedExternalOrdersAndRevisionsQuery,
  useGetRevisionRequestsQuery,
  useGetRevisionRequestByIdQuery,
  useGetRevisionRequestsByOrderIdQuery,
  useGetRevisionRequestsByExternalOrderIdQuery,
  useGetRevisionRequestsByServiceIdQuery,
  useCreateRevisionRequestMutation,
  useUpdateRevisionRequestMutation,
  useDeleteRevisionRequestMutation,
  useCreateRevisionFileMutation,
  useDeleteRevisionFileMutation,
  useCreateRevisionReferenceLinkMutation,
  useDeleteRevisionReferenceLinkMutation,
  useConvertToOrderMutation,
  useReceiveRevisionWebhookMutation,
} = revisionApi;