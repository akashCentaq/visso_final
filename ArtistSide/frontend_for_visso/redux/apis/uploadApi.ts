import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store';

export interface UploadFileResult {
  success: boolean;
  imageUrl: string;
  imageName: string;
  fileSize: number;
  mimeType: string;
  key: string;
}

export interface UploadFileResponse {
  success: boolean;
  msg: string;
  file: UploadFileResult;
}

export interface UploadMultipleFilesResponse {
  success: boolean;
  msg: string;
  count: number;
  files: UploadFileResult[];
}

export interface UploadImageResponse {
  success: boolean;
  msg: string;
  image: UploadFileResult;
}

export interface DeleteFileResponse {
  success: boolean;
  msg: string;
}

export interface DeleteMultipleFilesResponse {
  success: boolean;
  msg: string;
  deleted: number;
  errors: any[];
}

export interface FileMetadata {
  contentType: string;
  contentLength: number;
  lastModified: string;
  etag: string;
}

export interface FileMetadataResponse {
  success: boolean;
  metadata: FileMetadata;
}

export interface FileInfo {
  key: string;
  size: number;
  lastModified: string;
  url: string;
}

export interface ListFilesResponse {
  success: boolean;
  count: number;
  files: FileInfo[];
}

export interface StorageStats {
  fileCount: number;
  totalSize: number;
  totalSizeMB: string;
  totalSizeGB: string;
}

export interface StorageStatsResponse {
  success: boolean;
  stats: StorageStats;
}

export interface PresignedUrlResponse {
  success: boolean;
  url: string;
  expiresIn: number;
}

export interface FileExistsResponse {
  success: boolean;
  exists: boolean;
}

export const uploadApi = createApi({
  reducerPath: 'uploadApi',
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
  tagTypes: ['File', 'Storage'],
  endpoints: (builder) => ({
    uploadFile: builder.mutation<UploadFileResponse, { file: File; folder?: string }>({
      query: ({ file, folder }) => {
        const formData = new FormData();
        formData.append('file', file);
        if (folder) {
          formData.append('folder', folder);
        }
        return {
          url: '/upload/file',
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: ['File', 'Storage'],
    }),

    uploadImage: builder.mutation<UploadImageResponse, { image: File; folder?: string }>({
      query: ({ image, folder }) => {
        const formData = new FormData();
        formData.append('image', image);
        if (folder) {
          formData.append('folder', folder);
        }
        return {
          url: '/upload/image',
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: ['File', 'Storage'],
    }),

    uploadMultipleFiles: builder.mutation<UploadMultipleFilesResponse, { files: File[]; folder?: string }>({
      query: ({ files, folder }) => {
        const formData = new FormData();
        files.forEach((file) => {
          formData.append('files', file);
        });
        if (folder) {
          formData.append('folder', folder);
        }
        return {
          url: '/upload/files',
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: ['File', 'Storage'],
    }),

    deleteFile: builder.mutation<DeleteFileResponse, string>({
      query: (fileUrl) => ({
        url: '/upload/file',
        method: 'DELETE',
        body: { fileUrl },
      }),
      invalidatesTags: ['File', 'Storage'],
    }),

    deleteMultipleFiles: builder.mutation<DeleteMultipleFilesResponse, string[]>({
      query: (fileUrls) => ({
        url: '/upload/files',
        method: 'DELETE',
        body: { fileUrls },
      }),
      invalidatesTags: ['File', 'Storage'],
    }),

    getFileMetadata: builder.query<FileMetadataResponse, string>({
      query: (fileUrl) => `/upload/metadata?fileUrl=${encodeURIComponent(fileUrl)}`,
      providesTags: ['File'],
    }),

    listFiles: builder.query<ListFilesResponse, { folder: string; maxKeys?: number }>({
      query: ({ folder, maxKeys = 1000 }) => 
        `/upload/list?folder=${encodeURIComponent(folder)}&maxKeys=${maxKeys}`,
      providesTags: ['File'],
    }),

    getStorageStats: builder.query<StorageStatsResponse, string | void>({
      query: (folder) => 
        folder ? `/upload/stats?folder=${encodeURIComponent(folder)}` : '/upload/stats',
      providesTags: ['Storage'],
    }),

    generatePresignedUrl: builder.mutation<PresignedUrlResponse, { key: string; expiresIn?: number }>({
      query: (data) => ({
        url: '/upload/presigned-url',
        method: 'POST',
        body: data,
      }),
    }),

    checkFileExists: builder.query<FileExistsResponse, string>({
      query: (fileUrl) => `/upload/exists?fileUrl=${encodeURIComponent(fileUrl)}`,
      providesTags: ['File'],
    }),
  }),
});

export const {
  useUploadFileMutation,
  useUploadImageMutation,
  useUploadMultipleFilesMutation,
  useDeleteFileMutation,
  useDeleteMultipleFilesMutation,
  useGetFileMetadataQuery,
  useListFilesQuery,
  useGetStorageStatsQuery,
  useGeneratePresignedUrlMutation,
  useCheckFileExistsQuery,
} = uploadApi;