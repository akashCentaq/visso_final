import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, LoginCredentials } from '@/types'
import { authService, type SignupData } from '@/services/auth.service'

export const useAuthStore = defineStore('auth', () => {
  // State - get user from localStorage if exists
  const user = ref<User | null>(
    localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!) : null,
  )
  const accessToken = ref<string | null>(localStorage.getItem('access_token'))
  const refreshToken = ref<string | null>(localStorage.getItem('refresh_token'))
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Getters
  const isAuthenticated = computed(() => !!accessToken.value && !!user.value)
  const userRole = computed(() => user.value?.role)
  const isAdmin = computed(() => user.value?.role === 'admin')
  const isClient = computed(() => user.value?.role === 'user')

  // Actions
  async function login(credentials: LoginCredentials): Promise<void> {
    try {
      isLoading.value = true
      error.value = null

      const response = await authService.login(credentials)

      // Store tokens and user
      accessToken.value = response.access_token
      refreshToken.value = response.refresh_token
      user.value = response.user

      // Persist to localStorage
      localStorage.setItem('access_token', response.access_token)
      localStorage.setItem('refresh_token', response.refresh_token)
      localStorage.setItem('auth_token', response.access_token) // For backwards compatibility
      localStorage.setItem('user', JSON.stringify(response.user))

      console.log('✅ Login successful:', response.message)
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Login failed'
      error.value = errorMessage
      console.error('❌ Login error:', errorMessage)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function signup(data: SignupData): Promise<void> {
    try {
      isLoading.value = true
      error.value = null

      const response = await authService.signup(data)

      console.log('✅ Signup successful:', response.message)

      // After successful signup, automatically log in
      await login({
        email: data.email,
        password: data.password,
      })
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Registration failed'
      error.value = errorMessage
      console.error('❌ Signup error:', errorMessage)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function logout(): Promise<void> {
    try {
      // Call logout endpoint if available
      await authService.logout()
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      // Clear all state
      user.value = null
      accessToken.value = null
      refreshToken.value = null

      // Clear localStorage
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('auth_token')
      localStorage.removeItem('user')
    }
  }

  async function fetchUser(): Promise<void> {
    if (!accessToken.value) return

    try {
      isLoading.value = true
      const response = await authService.getCurrentUser()
      user.value = response
      localStorage.setItem('user', JSON.stringify(response))
    } catch (err) {
      console.error('Failed to fetch user:', err)
      await logout()
    } finally {
      isLoading.value = false
    }
  }

  async function refreshAccessToken(): Promise<boolean> {
    if (!refreshToken.value) return false

    try {
      const response = await authService.refreshToken(refreshToken.value)
      accessToken.value = response.access_token
      localStorage.setItem('access_token', response.access_token)
      localStorage.setItem('auth_token', response.access_token)
      return true
    } catch (err) {
      console.error('Failed to refresh token:', err)
      await logout()
      return false
    }
  }

  function clearError(): void {
    error.value = null
  }

  // Initialize auth state on app load
  function init(): void {
    if (accessToken.value && user.value) {
      // Optionally fetch fresh user data
      fetchUser()
    }
  }

  return {
    // State
    user,
    accessToken,
    refreshToken,
    isLoading,
    error,

    // Getters
    isAuthenticated,
    userRole,
    isAdmin,
    isClient,

    // Actions
    login,
    signup,
    logout,
    fetchUser,
    refreshAccessToken,
    clearError,
    init,
  }
})
