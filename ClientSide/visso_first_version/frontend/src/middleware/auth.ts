import type { NavigationGuardNext, RouteLocationNormalized } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

export function authGuard(
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext
) {
  const authStore = useAuthStore()

  // Check if route requires authentication
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    // Redirect to login page
    next({
      name: 'login',
      query: { redirect: to.fullPath }
    })
    return
  }

  // Check if user has required role
  if (to.meta.roles && authStore.user) {
    const hasRequiredRole = (to.meta.roles as string[]).includes(authStore.user.role)
    if (!hasRequiredRole) {
      // Redirect to unauthorized page or home
      next({ name: 'home' })
      return
    }
  }

  next()
}