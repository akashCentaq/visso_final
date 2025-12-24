// src/composables/useUser.ts

import { ref, computed } from 'vue'
import { userService, type User, type CreateUserData, type UserResponse } from '@/services/user.service'

export function useUser() {
  const isLoading = ref(false)
  const isSubmitting = ref(false)
  const error = ref<string | null>(null)
  const success = ref(false)
  const users = ref<User[]>([])

  // Filtered lists
  const clients = computed(() => users.value.filter(u => u.role === 'client'))
  const artists = computed(() => users.value.filter(u => u.role === 'artist'))
  const admins = computed(() => users.value.filter(u => u.role === 'admin'))
  const activeUsers = computed(() => users.value.filter(u => u.is_active))
  const inactiveUsers = computed(() => users.value.filter(u => !u.is_active))

  const fetchUsers = async (role?: string): Promise<void> => {
    try {
      isLoading.value = true
      error.value = null
      const response = await userService.getUsers(role)
      users.value = response.users || []
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch users'
      users.value = []
    } finally {
      isLoading.value = false
    }
  }

  const fetchUserById = async (userId: number): Promise<User | null> => {
    try {
      isLoading.value = true
      error.value = null
      const user = await userService.getUserById(userId)
      return user
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch user'
      return null
    } finally {
      isLoading.value = false
    }
  }

  const createUser = async (userData: CreateUserData): Promise<UserResponse> => {
    try {
      isSubmitting.value = true
      error.value = null
      success.value = false

      const response = await userService.createUser(userData)

      if (response.success && response.user) {
        success.value = true
        users.value.push(response.user)
      } else {
        error.value = response.error || 'Failed to create user'
      }

      return response
    } catch (err: any) {
      error.value = err.message || 'Failed to create user'
      return { success: false, error: error.value }
    } finally {
      isSubmitting.value = false
    }
  }

  const updateUser = async (userId: number, updates: Partial<CreateUserData>): Promise<User | null> => {
    try {
      error.value = null
      const updatedUser = await userService.updateUser(userId, updates)

      const index = users.value.findIndex(u => u.id === userId)
      if (index !== -1) {
        users.value[index] = updatedUser
      }

      return updatedUser
    } catch (err: any) {
      error.value = err.message || 'Failed to update user'
      await fetchUsers() // fallback sync
      return null
    }
  }

  const deleteUser = async (userId: number): Promise<boolean> => {
    try {
      error.value = null
      await userService.deleteUser(userId)
      users.value = users.value.filter(u => u.id !== userId)
      return true
    } catch (err: any) {
      error.value = err.message || 'Failed to delete user'
      await fetchUsers()
      return false
    }
  }

  const activateUser = async (userId: number): Promise<boolean> => {
    try {
      const user = await userService.activateUser(userId)
      const index = users.value.findIndex(u => u.id === userId)
      if (index !== -1) users.value[index] = user
      return true
    } catch (err: any) {
      error.value = err.message || 'Failed to activate user'
      await fetchUsers()
      return false
    }
  }

  const deactivateUser = async (userId: number): Promise<boolean> => {
    try {
      const user = await userService.deactivateUser(userId)
      const index = users.value.findIndex(u => u.id === userId)
      if (index !== -1) users.value[index] = user
      return true
    } catch (err: any) {
      error.value = err.message || 'Failed to deactivate user'
      await fetchUsers()
      return false
    }
  }

  const refreshUsers = async () => {
    await fetchUsers()
  }

  const resetState = () => {
    error.value = null
    success.value = false
    users.value = []
  }

  return {
    // State
    isLoading,
    isSubmitting,
    error,
    success,
    users,

    // Computed
    clients,
    artists,
    admins,
    activeUsers,
    inactiveUsers,

    // Actions
    fetchUsers,
    fetchUserById,
    createUser,
    updateUser,
    deleteUser,
    activateUser,
    deactivateUser,
    refreshUsers,
    resetState,
  }
}