import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store';

export interface Service {
  id: string;
  serviceUniqueId: string;
  serviceName: string;
  workflowId: string;
  createdAt: string;
  updatedAt: string;
  workflow?: {
    id: string;
    name: string;
    description?: string | null;
    organisationId: string;
    isActive: boolean;
    organisation?: {
      id: string;
      name: string;
    };
    _count?: {
      workflowStages: number;
    };
  };
  _count?: {
    orders: number;
    externalOrders: number;
  };
}

export interface ServiceWithDetails extends Service {
  workflow: {
    id: string;
    name: string;
    description?: string | null;
    organisationId: string;
    isActive: boolean;
    organisation: {
      id: string;
      name: string;
    };
    workflowStages: Array<{
      id: string;
      workflowId: string;
      stageId: string;
      order: number;
      stage: {
        id: string;
        name: string;
        description?: string | null;
        color?: string | null;
      };
    }>;
    _count: {
      orders: number;
      workflowStages: number;
    };
  };
}

export interface ServiceOrder {
  id: string;
  title: string;
  description?: string | null;
  status: string;
  isVerified: boolean;
  stageStatus: string;
  serviceId?: string | null;
  clientId: string;
  artistId?: string | null;
  workflowId?: string | null;
  currentStageId?: string | null;
  tag?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  scheduledStartTime?: string | null;
  scheduledEndTime?: string | null;
  scheduled: boolean;
  createdAt: string;
  updatedAt: string;
  client: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  artist?: {
    id: string;
    name: string;
    email: string;
    role: string;
  } | null;
  workflow?: {
    id: string;
    name: string;
  } | null;
  currentStage?: {
    id: string;
    name: string;
    color?: string | null;
  } | null;
}

export interface ServiceExternalOrder {
  id: string;
  externalOrderId: number;
  externalOrderNumber: string;
  title: string;
  description?: string | null;
  originalStatus: string;
  priority: string;
  status: string;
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
  serviceId?: string | null;
  clientFullName: string;
  clientEmail: string;
  artistFullName?: string | null;
  artistEmail?: string | null;
  reviewedBy?: {
    id: string;
    name: string;
    email: string;
  } | null;
  convertedOrder?: {
    id: string;
    title: string;
    status: string;
  } | null;
  _count?: {
    files: number;
    comments: number;
    referenceLinks: number;
  };
}

export interface ServiceStatistics {
  orders: {
    total: number;
    byStatus: Record<string, number>;
  };
  externalOrders: {
    total: number;
    byStatus: Record<string, number>;
    byPriority: Record<string, number>;
  };
}

export interface CreateServiceRequest {
  serviceUniqueId: string;
  serviceName: string;
  workflowId: string;
}

export interface UpdateServiceRequest {
  serviceUniqueId?: string;
  serviceName?: string;
  workflowId?: string;
}

export interface GetServiceOrdersParams {
  status?: string;
  limit?: number;
  offset?: number;
}

export interface GetServiceExternalOrdersParams {
  status?: string;
  priority?: string;
  limit?: number;
  offset?: number;
}

export interface ServicesResponse {
  success: boolean;
  services: Service[];
}

export interface ServiceResponse {
  success: boolean;
  service: ServiceWithDetails;
}

export interface CreateServiceResponse {
  success: boolean;
  msg: string;
  service: Service;
}

export interface UpdateServiceResponse {
  success: boolean;
  msg: string;
  service: Service;
}

export interface DeleteServiceResponse {
  success: boolean;
  msg: string;
}

export interface ServiceOrdersResponse {
  success: boolean;
  orders: ServiceOrder[];
}

export interface ServiceExternalOrdersResponse {
  success: boolean;
  externalOrders: ServiceExternalOrder[];
}

export interface ServiceStatisticsResponse {
  success: boolean;
  statistics: ServiceStatistics;
}

export const serviceApi = createApi({
  reducerPath: 'serviceApi',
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
  tagTypes: ['Service', 'ServiceOrder', 'ServiceExternalOrder', 'ServiceStatistics'],
  endpoints: (builder) => ({
    getServices: builder.query<ServicesResponse, void>({
      query: () => '/services',
      providesTags: (result) =>
        result?.services
          ? [
              ...result.services.map(({ id }) => ({ type: 'Service' as const, id })),
              { type: 'Service', id: 'LIST' },
            ]
          : [{ type: 'Service', id: 'LIST' }],
    }),

    getServiceById: builder.query<ServiceResponse, string>({
      query: (id) => `/services/${id}`,
      providesTags: (result, error, id) => [
        { type: 'Service', id },
      ],
    }),

    getServiceByUniqueId: builder.query<ServiceResponse, string>({
      query: (serviceUniqueId) => `/services/unique/${serviceUniqueId}`,
      providesTags: (result) =>
        result?.service
          ? [
              { type: 'Service', id: result.service.id },
              { type: 'Service', id: `UNIQUE_${result.service.serviceUniqueId}` },
            ]
          : [],
    }),

    getServiceOrders: builder.query<ServiceOrdersResponse, { id: string; params?: GetServiceOrdersParams }>({
      query: ({ id, params }) => {
        const queryParams = new URLSearchParams();
        if (params?.status) queryParams.append('status', params.status);
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.offset) queryParams.append('offset', params.offset.toString());
        
        const queryString = queryParams.toString();
        return `/services/${id}/orders${queryString ? `?${queryString}` : ''}`;
      },
      providesTags: (result, error, { id }) => [
        { type: 'ServiceOrder', id: `SERVICE_${id}` },
      ],
    }),

    getServiceExternalOrders: builder.query<ServiceExternalOrdersResponse, { id: string; params?: GetServiceExternalOrdersParams }>({
      query: ({ id, params }) => {
        const queryParams = new URLSearchParams();
        if (params?.status) queryParams.append('status', params.status);
        if (params?.priority) queryParams.append('priority', params.priority);
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.offset) queryParams.append('offset', params.offset.toString());
        
        const queryString = queryParams.toString();
        return `/services/${id}/external-orders${queryString ? `?${queryString}` : ''}`;
      },
      providesTags: (result, error, { id }) => [
        { type: 'ServiceExternalOrder', id: `SERVICE_${id}` },
      ],
    }),

    getServiceStatistics: builder.query<ServiceStatisticsResponse, string>({
      query: (id) => `/services/${id}/statistics`,
      providesTags: (result, error, id) => [
        { type: 'ServiceStatistics', id: `SERVICE_${id}` },
      ],
    }),

    createService: builder.mutation<CreateServiceResponse, CreateServiceRequest>({
      query: (newService) => ({
        url: '/services',
        method: 'POST',
        body: newService,
      }),
      invalidatesTags: [
        { type: 'Service', id: 'LIST' },
      ],
    }),

    updateService: builder.mutation<UpdateServiceResponse, { id: string; data: UpdateServiceRequest }>({
      query: ({ id, data }) => ({
        url: `/services/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Service', id },
        { type: 'Service', id: 'LIST' },
      ],
    }),

    deleteService: builder.mutation<DeleteServiceResponse, string>({
      query: (id) => ({
        url: `/services/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Service', id },
        { type: 'Service', id: 'LIST' },
        { type: 'ServiceOrder', id: `SERVICE_${id}` },
        { type: 'ServiceExternalOrder', id: `SERVICE_${id}` },
        { type: 'ServiceStatistics', id: `SERVICE_${id}` },
      ],
    }),
  }),
});

export const {
  useGetServicesQuery,
  useGetServiceByIdQuery,
  useGetServiceByUniqueIdQuery,
  useGetServiceOrdersQuery,
  useGetServiceExternalOrdersQuery,
  useGetServiceStatisticsQuery,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
} = serviceApi;