import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  organisationId: string;
  createdAt: string;
  organisation?: {
    id: string;
    name: string;
    email?: string;
  };
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  role?: string;
  organisationId: string;
}

export interface RegisterResponse {
  success: boolean;
  msg: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  msg: string;
  token: string;
  user: User;
}

export interface ProfileResponse {
  success: boolean;
  user: User;
}

export interface VerifyTokenResponse {
  success: boolean;
  valid: boolean;
  user?: User;
  msg?: string;
}

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://192.168.18.92:8000/api',
    prepareHeaders: (headers, { getState }) => {
      // Get token from localStorage or your auth slice
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Auth', 'User'],
  endpoints: (builder) => ({
    // Register a new user
    register: builder.mutation<RegisterResponse, RegisterRequest>({
      query: (credentials) => ({
        url: '/auth/register',
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: ['Auth'],
    }),

    // Login
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: ['Auth', 'User'],
      // Store token in localStorage after successful login
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data.success && data.token) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
          }
        } catch (error) {
          // Handle error
          console.error('Login failed:', error);
        }
      },
    }),

    // Get current user profile (protected)
    getProfile: builder.query<ProfileResponse, void>({
      query: () => '/auth/profile',
      providesTags: ['User'],
    }),

    // Verify token
    verifyToken: builder.query<VerifyTokenResponse, string | void>({
      query: (token) => ({
        url: '/auth/verify',
        headers: token ? {
          authorization: `Bearer ${token}`,
        } : {},
      }),
      providesTags: ['Auth'],
    }),

    // Logout (client-side only, clears token)
    logout: builder.mutation<void, void>({
      queryFn: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        return { data: undefined };
      },
      invalidatesTags: ['Auth', 'User'],
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useGetProfileQuery,
  useVerifyTokenQuery,
  useLogoutMutation,
} = authApi;