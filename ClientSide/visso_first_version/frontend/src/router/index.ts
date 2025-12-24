import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'root',
      redirect: () => {
        const authStore = useAuthStore()
        return authStore.isAuthenticated ? '/dashboard' : '/login'
      },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: {
        requiresAuth: false,
        title: 'Login',
      },
    },
    // {
    //   path: '/signup',
    //   name: 'signup',
    //   component: () => import('@/views/SignUpView.vue'),
    //   meta: {
    //     requiresAuth: false,
    //     title: 'Sign Up',
    //   },
    // },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('@/views/DashboardView.vue'),
      meta: {
        requiresAuth: true,
        title: 'Dashboard',
      },
    },
    {
      path: '/createOrder',
      name: 'createOrder',
      component: () => import('@/views/CreateOrderView.vue'),
      meta: {
        requiresAuth: true,
        title: 'Create Order',
      },
    },
    {
      path: '/myOrders',
      name: 'myOrders',
      component: () => import('@/views/MyOrdersView.vue'),
      meta: {
        requiresAuth: true,
        title: 'My Orders',
      },
    },
    {
      path: '/uploadAdvertisement',
      name: 'uploadAdvertisement',
      component: () => import('@/views/UploadingForAdminView.vue'),
      meta: {
        requiresAuth: true,
        title: 'Upload Advertisement',
      },
    },
    {
      path: '/order/:id',
      name: 'order-detail',
      component: () => import('@/views/OrderDetailView.vue'),
      meta: {
        requiresAuth: true,
        title: 'Order Details',
      },
    },
    {
      path: '/registerArtist',
      name: 'registerArtist',
      component: () => import('@/views/RegisterAristView.vue'),
      meta: {
        requiresAuth: true,
        title: 'Register Artist',
      },
    },
    {
      path: '/allArtists',
      name: 'allArtists',
      component: () => import('@/views/AllArtistsView.vue'),
      meta: {
        requiresAuth: true,
        title: 'All Artists',
      },
    },
    {
      path: '/assignOrder',
      name: 'assignOrder',
      component: () => import('@/views/AssignOrderView.vue'),
      meta: {
        requiresAuth: true,
        title: 'Assign Order',
      },
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/views/ProfileView.vue'),
      meta: {
        requiresAuth: true,
        title: 'Profile',
      },
    },
    {
      path: '/admin',
      name: 'admin',
      component: () => import('@/views/AdminView.vue'),
      meta: {
        requiresAuth: true,
        roles: ['admin'],
        title: 'Admin Panel',
      },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      redirect: () => {
        const authStore = useAuthStore()
        return authStore.isAuthenticated ? '/createOrder' : '/login'
      },
    },
  ],
})

// Global navigation guard
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  // Set page title
  document.title = to.meta.title ? `${to.meta.title} | Ordering App` : 'Ordering App'

  // Check if route requires authentication
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    // Redirect to login page
    next({
      name: 'login',
      query: { redirect: to.fullPath },
    })
    return
  }

  // Check if user has required role
  if (to.meta.roles && authStore.user) {
    const hasRequiredRole = (to.meta.roles as string[]).includes(authStore.user.role)
    if (!hasRequiredRole) {
      // Redirect to dashboard or unauthorized page
      next({ name: 'dashboard' })
      return
    }
  }

  // If user is logged in and tries to access login/signup, redirect to createOrder
  if ((to.name === 'login' || to.name === 'signup') && authStore.isAuthenticated) {
    next({ name: 'createOrder' })
    return
  }

  next()
})

export default router
