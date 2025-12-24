import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store';

export interface OrderCommentAttachment {
  id: string;
  commentId: string;
  fileName: string;
  fileUrl: string;
  fileSize: string | null;
  mimeType: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrderComment {
  id: string;
  orderId: string;
  userId: string;
  comment: string;
  mentions: string[];
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  order?: {
    id: string;
    title: string;
    clientId: string;
    artistId?: string;
    organisationId: string;
  };
  attachments?: OrderCommentAttachment[];
}

export interface CreateCommentRequest {
  orderId: string;
  comment: string;
  mentions?: string[];
  attachments?: File[];
}

export interface UpdateCommentRequest {
  comment: string;
  mentions?: string[];
}

export interface AddAttachmentRequest {
  commentId: string;
  attachment: File;
}

export interface OrderCommentsResponse {
  success: boolean;
  comments: OrderComment[];
}

export interface OrderCommentResponse {
  success: boolean;
  comment: OrderComment;
}

export interface CreateCommentResponse {
  success: boolean;
  msg: string;
  comment: OrderComment;
}

export interface UpdateCommentResponse {
  success: boolean;
  msg: string;
  comment: OrderComment;
}

export interface DeleteCommentResponse {
  success: boolean;
  msg: string;
}

export interface AttachmentResponse {
  success: boolean;
  attachment: OrderCommentAttachment;
}

export interface AddAttachmentResponse {
  success: boolean;
  msg: string;
  attachment: OrderCommentAttachment;
}

export interface DeleteAttachmentResponse {
  success: boolean;
  msg: string;
}

export const orderCommentApi = createApi({
  reducerPath: 'orderCommentApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://192.168.18.92:8000/api',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token || localStorage.getItem('token');
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      // Don't set Content-Type here - let browser set it for FormData
      return headers;
    },
  }),
  tagTypes: ['OrderComment', 'Order', 'Attachment'],
  endpoints: (builder) => ({
    getOrderComments: builder.query<OrderCommentsResponse, string>({
      query: (orderId) => `/order-comments/order/${orderId}`,
      providesTags: (result, error, orderId) =>
        result?.comments
          ? [
              ...result.comments.map(({ id }) => ({ type: 'OrderComment' as const, id })),
              { type: 'OrderComment', id: `ORDER-${orderId}` },
            ]
          : [{ type: 'OrderComment', id: `ORDER-${orderId}` }],
    }),

    getCommentById: builder.query<OrderCommentResponse, string>({
      query: (id) => `/order-comments/${id}`,
      providesTags: (result, error, id) => [{ type: 'OrderComment', id }],
    }),

    createComment: builder.mutation<CreateCommentResponse, CreateCommentRequest>({
      query: (newComment) => {
        const formData = new FormData();
        formData.append('orderId', newComment.orderId);
        formData.append('comment', newComment.comment);
        
        // Add mentions as JSON string
        if (newComment.mentions && newComment.mentions.length > 0) {
          formData.append('mentions', JSON.stringify(newComment.mentions));
        }
        
        // Add attachments
        if (newComment.attachments && newComment.attachments.length > 0) {
          newComment.attachments.forEach((file) => {
            formData.append('attachments', file);
          });
        }

        return {
          url: '/order-comments',
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: (result, error, { orderId }) => [
        { type: 'OrderComment', id: `ORDER-${orderId}` },
        { type: 'Order', id: orderId },
      ],
    }),

    updateComment: builder.mutation<UpdateCommentResponse, { id: string; data: UpdateCommentRequest }>({
      query: ({ id, data }) => {
        const body: any = { comment: data.comment };
        
        // Add mentions if provided
        if (data.mentions !== undefined) {
          body.mentions = data.mentions;
        }

        return {
          url: `/order-comments/${id}`,
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body,
        };
      },
      invalidatesTags: (result, error, { id }) => [
        { type: 'OrderComment', id },
        { type: 'OrderComment', id: `ORDER-${result?.comment?.orderId}` },
      ],
    }),

    deleteComment: builder.mutation<DeleteCommentResponse, { id: string; orderId?: string }>({
      query: ({ id }) => ({
        url: `/order-comments/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { id, orderId }) => {
        const tags: any[] = [{ type: 'OrderComment', id }];
        if (orderId) {
          tags.push({ type: 'OrderComment', id: `ORDER-${orderId}` });
        }
        return tags;
      },
    }),

    addAttachment: builder.mutation<AddAttachmentResponse, AddAttachmentRequest>({
      query: ({ commentId, attachment }) => {
        const formData = new FormData();
        formData.append('attachment', attachment);

        return {
          url: `/order-comments/${commentId}/attachments`,
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: (result, error, { commentId }) => [
        { type: 'OrderComment', id: commentId },
        { type: 'Attachment', id: 'LIST' },
      ],
    }),

    getAttachment: builder.query<AttachmentResponse, string>({
      query: (id) => `/order-comments/attachments/${id}`,
      providesTags: (result, error, id) => [{ type: 'Attachment', id }],
    }),

    deleteAttachment: builder.mutation<DeleteAttachmentResponse, { id: string; commentId?: string }>({
      query: ({ id }) => ({
        url: `/order-comments/attachments/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { id, commentId }) => {
        const tags: any[] = [{ type: 'Attachment', id }];
        if (commentId) {
          tags.push({ type: 'OrderComment', id: commentId });
        }
        return tags;
      },
    }),
  }),
});

export const {
  useGetOrderCommentsQuery,
  useGetCommentByIdQuery,
  useCreateCommentMutation,
  useUpdateCommentMutation,
  useDeleteCommentMutation,
  useAddAttachmentMutation,
  useGetAttachmentQuery,
  useDeleteAttachmentMutation,
} = orderCommentApi;