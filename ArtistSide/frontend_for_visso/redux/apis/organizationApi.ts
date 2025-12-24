import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export interface Organization {
  id: number;
  name: string;
  description?: string | null;
  contact_email?: string | null;
  contact_phone?: string | null;
  address?: string | null;
  website?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateOrganizationRequest {
  name: string;
  description?: string;
  contact_email?: string;
  contact_phone?: string;
  address?: string;
  website?: string;
}

export interface UpdateOrganizationRequest {
  name?: string;
  description?: string;
  contact_email?: string;
  contact_phone?: string;
  address?: string;
  website?: string;
}

export interface OrganizationsResponse {
  success: boolean;
  organizations: Organization[];
}

export interface OrganizationResponse {
  success: boolean;
  organization: Organization;
}

export interface CreateOrganizationResponse {
  success: boolean;
  msg: string;
  organization: Organization;
}

export interface UpdateOrganizationResponse {
  success: boolean;
  msg: string;
  organization: Organization;
}

export interface DeleteOrganizationResponse {
  success: boolean;
  msg: string;
}

export interface ActivateOrganizationResponse {
  success: boolean;
  msg: string;
  organization: Organization;
}

export interface DeactivateOrganizationResponse {
  success: boolean;
  msg: string;
  organization: Organization;
}

export const organizationApi = createApi({
  reducerPath: 'organizationApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: process.env.NEXT_PUBLIC_EXTERNAL_API_URL || 'http://192.168.18.92:8000/api',
    prepareHeaders: (headers) => {
      const apiKey = process.env.NEXT_PUBLIC_EXTERNAL_API_KEY;
      if (apiKey) {
        headers.set('X-API-Key', apiKey);
      }
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  tagTypes: ['Organization'],
  endpoints: (builder) => ({
    getOrganizations: builder.query<OrganizationsResponse, void>({
      query: () => '/organizations/',
      providesTags: (result) =>
        result?.organizations
          ? [
              ...result.organizations.map(({ id }) => ({ type: 'Organization' as const, id })),
              { type: 'Organization', id: 'LIST' },
            ]
          : [{ type: 'Organization', id: 'LIST' }],
    }),

    getOrganizationById: builder.query<OrganizationResponse, number>({
      query: (id) => `/organizations/${id}`,
      providesTags: (result, error, id) => [
        { type: 'Organization', id },
      ],
    }),

    createOrganization: builder.mutation<CreateOrganizationResponse, CreateOrganizationRequest>({
      query: (newOrganization) => ({
        url: '/organizations/',
        method: 'POST',
        body: newOrganization,
      }),
      invalidatesTags: [
        { type: 'Organization', id: 'LIST' },
      ],
    }),

    updateOrganization: builder.mutation<UpdateOrganizationResponse, { id: number; data: UpdateOrganizationRequest }>({
      query: ({ id, data }) => ({
        url: `/organizations/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Organization', id },
        { type: 'Organization', id: 'LIST' },
      ],
    }),

    deleteOrganization: builder.mutation<DeleteOrganizationResponse, number>({
      query: (id) => ({
        url: `/organizations/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Organization', id },
        { type: 'Organization', id: 'LIST' },
      ],
    }),

    activateOrganization: builder.mutation<ActivateOrganizationResponse, number>({
      query: (id) => ({
        url: `/organizations/${id}/activate`,
        method: 'PATCH',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Organization', id },
        { type: 'Organization', id: 'LIST' },
      ],
    }),

    deactivateOrganization: builder.mutation<DeactivateOrganizationResponse, number>({
      query: (id) => ({
        url: `/organizations/${id}/deactivate`,
        method: 'PATCH',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Organization', id },
        { type: 'Organization', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetOrganizationsQuery,
  useGetOrganizationByIdQuery,
  useCreateOrganizationMutation,
  useUpdateOrganizationMutation,
  useDeleteOrganizationMutation,
  useActivateOrganizationMutation,
  useDeactivateOrganizationMutation,
} = organizationApi;