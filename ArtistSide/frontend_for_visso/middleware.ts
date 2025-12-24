import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Define public routes that don't require authentication
const publicRoutes = ['/pages/login', '/pages/register'];

// Define the root route
const rootRoute = '/';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Get token from cookies or header
  const token = request.cookies.get('token')?.value;
  
  // Check if the current route is public
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route));
  
  // Check if it's the root route
  const isRootRoute = pathname === rootRoute;
  
  // If user is authenticated and on root route, redirect to dashboard
  if (token && isRootRoute) {
    return NextResponse.redirect(new URL('/pages/StageMovement', request.url));
  }
  
  // If user is authenticated and trying to access login page, redirect to dashboard
  if (token && pathname === '/pages/login') {
    return NextResponse.redirect(new URL('/pages/StageMovement', request.url));
  }
  
  // If user is not authenticated and trying to access a protected route
  if (!token && !isPublicRoute && !isRootRoute) {
    const loginUrl = new URL('/pages/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }
  
  return NextResponse.next();
}

// Configure which routes use this middleware
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public folder)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*|public).*)',
  ],
};
