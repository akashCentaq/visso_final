'use client';

import { useEffect, ComponentType, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/redux/hooks';
import { selectIsAuthenticated, selectCurrentToken } from '@/redux/slices/authSlice';

/**
 * Higher-Order Component for protecting routes
 * Wraps a component and ensures user is authenticated before rendering
 */
export function withAuth<P extends object>(
  Component: ComponentType<P>,
  options?: {
    redirectTo?: string;
    requireRole?: string[];
  }
) {
  return function AuthenticatedComponent(props: P) {
    const router = useRouter();
    const isAuthenticated = useAppSelector(selectIsAuthenticated);
    const token = useAppSelector(selectCurrentToken);
    const redirectTo = options?.redirectTo || '/pages/login';
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
      // Check both Redux state and localStorage for token
      const localToken = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      
      if (!isAuthenticated && !token && !localToken) {
        // Store the current path to redirect back after login
        const currentPath = window.location.pathname;
        if (currentPath !== redirectTo) {
          sessionStorage.setItem('redirectAfterLogin', currentPath);
        }
        router.push(redirectTo);
      } else {
        // User is authenticated, stop showing loading
        setIsChecking(false);
      }
    }, [isAuthenticated, token, router, redirectTo]);

    // Show loading or nothing while checking authentication
    // This prevents hydration mismatch by showing same content on server and initial client render
    if (isChecking) {
      return null;
    }

    // User is authenticated, render the component
    return <Component {...props} />;
  };
}

export default withAuth;
