// Middleware for protecting routes and adding auth headers

import { fetchBaseQuery } from '@reduxjs/toolkit/query';
import type { RootState } from './store';

/**
 * Base query with authentication
 * Automatically adds the JWT token to all requests
 */
export const baseQueryWithAuth = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_EXTERNAL_API_URL || 'http://localhost:5050/api',
  prepareHeaders: (headers, { getState }) => {
    // Get token from the auth state
    const token = (getState() as RootState).auth.token;
    
    // If we have a token, add it to the headers
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    
    return headers;
  },
});

/**
 * Base query with re-authentication
 * Handles token expiration and auto-logout
 */
export const baseQueryWithReauth = async (args: any, api: any, extraOptions: any) => {
  const result = await baseQueryWithAuth(args, api, extraOptions);
  
  // If we get a 401 (Unauthorized), the token might be expired
  if (result.error && result.error.status === 401) {
    // Clear auth state
    api.dispatch({ type: 'auth/logout' });
    
    // Redirect to login page
    if (typeof window !== 'undefined') {
      // Store current path for redirect after login
      const currentPath = window.location.pathname;
      if (currentPath !== '/pages/login') {
        sessionStorage.setItem('redirectAfterLogin', currentPath);
      }
      
      // Clear all auth data
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Redirect to login
      window.location.href = '/pages/login';
    }
  }
  
  return result;
};

/**
 * Higher-order function to create authenticated API instances
 */
export const createAuthenticatedApi = (reducerPath: string) => {
  return {
    reducerPath,
    baseQuery: baseQueryWithReauth,
    endpoints: () => ({}),
  };
};