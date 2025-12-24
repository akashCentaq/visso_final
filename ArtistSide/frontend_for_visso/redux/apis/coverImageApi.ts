import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store';

export interface CoverImage {
  id: string;
  orderId: string;
  imageUrl: string;
  imageName: string;
  fileSize?: string | null;
  mimeType?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CoverImageResponse {
  success: boolean;
  coverImage: CoverImage;
}

export interface AddCoverImageRequest {
  imageUrl: string;
  imageName: string;
  fileSize?: number | string;
  mimeType?: string;
}

export interface UpdateCoverImageRequest {
  imageUrl: string;
  imageName: string;
  fileSize?: number | string;
  mimeType?: string;
}

export interface AddCoverImageResponse {
  success: boolean;
  msg: string;
  coverImage: CoverImage;
}

export interface UpdateCoverImageResponse {
  success: boolean;
  msg: string;
  coverImage: CoverImage;
}

export interface DeleteCoverImageResponse {
  success: boolean;
  msg: string;
}

export const coverImageApi = createApi({
  reducerPath: 'coverImageApi',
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
  tagTypes: ['CoverImage', 'Order'],
  endpoints: (builder) => ({
    getCoverImage: builder.query<CoverImageResponse, string>({
      query: (orderId) => `/cover-images/${orderId}`,
      providesTags: (result, error, orderId) => [
        { type: 'CoverImage', id: orderId },
      ],
    }),

    addCoverImage: builder.mutation<AddCoverImageResponse, { orderId: string; data: AddCoverImageRequest }>({
      query: ({ orderId, data }) => ({
        url: `/cover-images/${orderId}`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (result, error, { orderId }) => [
        { type: 'CoverImage', id: orderId },
        { type: 'Order', id: orderId },
        { type: 'Order', id: 'LIST' },
      ],
    }),

    uploadAndAddCoverImage: builder.mutation<AddCoverImageResponse, { orderId: string; image: File }>({
      query: ({ orderId, image }) => {
        const formData = new FormData();
        formData.append('image', image);
        return {
          url: `/cover-images/${orderId}/upload`,
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: (result, error, { orderId }) => [
        { type: 'CoverImage', id: orderId },
        { type: 'Order', id: orderId },
        { type: 'Order', id: 'LIST' },
      ],
    }),

    updateCoverImage: builder.mutation<UpdateCoverImageResponse, { orderId: string; data: UpdateCoverImageRequest }>({
      query: ({ orderId, data }) => ({
        url: `/cover-images/${orderId}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { orderId }) => [
        { type: 'CoverImage', id: orderId },
        { type: 'Order', id: orderId },
        { type: 'Order', id: 'LIST' },
      ],
    }),

    uploadAndUpdateCoverImage: builder.mutation<UpdateCoverImageResponse, { orderId: string; image: File }>({
      query: ({ orderId, image }) => {
        const formData = new FormData();
        formData.append('image', image);
        return {
          url: `/cover-images/${orderId}/upload`,
          method: 'PUT',
          body: formData,
        };
      },
      invalidatesTags: (result, error, { orderId }) => [
        { type: 'CoverImage', id: orderId },
        { type: 'Order', id: orderId },
        { type: 'Order', id: 'LIST' },
      ],
    }),

    deleteCoverImage: builder.mutation<DeleteCoverImageResponse, string>({
      query: (orderId) => ({
        url: `/cover-images/${orderId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, orderId) => [
        { type: 'CoverImage', id: orderId },
        { type: 'Order', id: orderId },
        { type: 'Order', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetCoverImageQuery,
  useAddCoverImageMutation,
  useUploadAndAddCoverImageMutation,
  useUpdateCoverImageMutation,
  useUploadAndUpdateCoverImageMutation,
  useDeleteCoverImageMutation,
} = coverImageApi;