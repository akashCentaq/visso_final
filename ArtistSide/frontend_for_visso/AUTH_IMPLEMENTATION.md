# Authentication & Route Protection Implementation

## Overview
This application now has comprehensive route protection with automatic redirection for unauthorized users.

## Components

### 1. **Next.js Middleware** (`middleware.ts`)
- **Server-side protection** at the edge
- Checks for authentication token in cookies
- Redirects unauthenticated users to `/pages/login`
- Prevents authenticated users from accessing login page
- Stores original destination for post-login redirect

### 2. **withAuth HOC** (`components/withAuth.tsx`)
- **Client-side protection** for React components
- Wraps page components to ensure authentication
- Shows loading state while checking auth
- Redirects to login if not authenticated
- Can be extended for role-based access control

### 3. **Enhanced Auth Middleware** (`redux/authMiddleware.ts`)
- Handles **401 Unauthorized** responses from API
- Automatically logs out user
- Clears all authentication data
- Redirects to login page
- Stores current path for post-login redirect

### 4. **Updated Auth Slice** (`redux/slices/authSlice.ts`)
- Manages authentication state in Redux
- Stores token in:
  - Redux state (for app-wide access)
  - localStorage (for persistence)
  - Cookies (for middleware access)
- Clears all auth data on logout

## Authentication Flow

### Login Flow
1. User submits credentials via `/pages/login`
2. API returns user data and JWT token
3. `setCredentials` action stores:
   - User data in Redux state
   - Token in localStorage
   - Token in cookie (for middleware)
   - User object in localStorage (for dropdown menu)
4. User redirected to original destination or dashboard

### Protected Route Access
1. **Server-side (Middleware)**:
   - Checks cookie for token
   - Redirects to login if no token
   - Stores requested URL in query param

2. **Client-side (withAuth HOC)**:
   - Checks Redux state and localStorage
   - Shows loading spinner during check
   - Redirects to login if not authenticated

### Logout Flow
1. User clicks "Sign Out" in dropdown menu
2. `logout` action dispatches:
   - Clears Redux state
   - Removes token from localStorage
   - Removes user from localStorage
   - Deletes auth cookie
3. User redirected to login page

### 401 Error Handling
1. API returns 401 (Unauthorized)
2. `baseQueryWithReauth` intercepts response
3. Dispatches logout action
4. Stores current path in sessionStorage
5. Redirects to login page

## Usage

### Protecting a Page
Wrap your page component with the `withAuth` HOC:

```typescript
import withAuth from '@/components/withAuth';

function MyProtectedPage() {
  // Your component code
}

export default withAuth(MyProtectedPage);
```

### Custom Redirect Path
```typescript
export default withAuth(MyProtectedPage, {
  redirectTo: '/pages/custom-login'
});
```

### Role-Based Protection (Future Enhancement)
```typescript
export default withAuth(MyProtectedPage, {
  requireRole: ['ADMIN', 'MANAGER']
});
```

## Protected Routes
Currently protected:
- `/pages/StageMovement` (wrapped with withAuth)
- All `/pages/*` routes (via middleware)

## Public Routes
- `/pages/login`
- `/pages/register` (if implemented)
- `/` (root)

## Post-Login Redirect
The system remembers where users were trying to go:
- Stored in `sessionStorage` as `redirectAfterLogin`
- Checked on successful login
- Falls back to `/pages/StageMovement` if no redirect set

## Security Features
✅ Server-side route protection (middleware)
✅ Client-side route protection (HOC)
✅ Automatic 401 handling
✅ Token stored in httpOnly-capable cookie
✅ Comprehensive logout (clears all auth data)
✅ Post-login redirect to original destination
✅ Prevents authenticated users from seeing login page

## Testing

### Test Unauthorized Access
1. Clear all cookies and localStorage
2. Navigate to `/pages/StageMovement`
3. Should redirect to `/pages/login?redirect=/pages/StageMovement`

### Test Login Redirect
1. Try accessing protected route while logged out
2. Login with valid credentials
3. Should redirect back to the original route

### Test 401 Handling
1. Login successfully
2. Manually expire or corrupt the token
3. Make an API request
4. Should auto-logout and redirect to login

### Test Logout
1. Login successfully
2. Click "Sign Out" in dropdown menu
3. Should clear all data and redirect to login
4. Attempting to access protected routes should redirect to login

## Files Modified/Created

### Created
- `middleware.ts` - Next.js middleware for server-side protection
- `components/withAuth.tsx` - HOC for client-side protection

### Modified
- `redux/slices/authSlice.ts` - Added cookie management
- `redux/authMiddleware.ts` - Enhanced 401 handling
- `app/pages/login/page.tsx` - Added post-login redirect logic
- `app/pages/StageMovement/page.tsx` - Wrapped with withAuth
- `components/DropDownMenu.tsx` - Uses Redux logout action

## Notes
- Cookies are set with 7-day expiration
- sessionStorage is used for temporary redirect paths
- localStorage is used for persistent user data
- All three storage methods are cleared on logout
