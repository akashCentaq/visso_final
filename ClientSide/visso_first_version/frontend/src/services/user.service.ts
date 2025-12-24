// src/services/user.service.ts

import { apiClient } from "@/api/client"

export interface User {
  id: number
  email: string
  role: 'client' | 'artist' | 'admin'
  is_active: boolean
  created_at: string
  // add more fields if your backend returns them (name, profile_pic, etc.)
}

export interface UsersListResponse {
  users: User[]
}

export interface CreateUserData {
  email: string
  password: string
  role: 'client' | 'artist' | 'admin'
  // optional extra fields
  name?: string
}

export interface UserResponse {
  success: boolean
  message?: string
  user?: User
  error?: string
}

class UserService {
  // GET /users/
  async getUsers(role?: string): Promise<UsersListResponse> {
    try {
      const params = role ? { role } : {}
      const data = await apiClient.get<UsersListResponse>('/users/', { params })
      return data
    } catch (error: any) {
      console.error('Failed to fetch users:', error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to fetch users')
    }
  }

  // GET /users/<id>
  async getUserById(userId: number): Promise<User> {
    try {
      const data = await apiClient.get<User>(`/users/${userId}`)
      return data
    } catch (error: any) {
      console.error(`Failed to fetch user ${userId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to fetch user')
    }
  }

  // POST /users/
  async createUser(userData: CreateUserData): Promise<UserResponse> {
    try {
      const data = await apiClient.post('/users/', userData) as any

      return {
        success: true,
        user: data.user,
        message: data.message || 'User created successfully',
      }
    } catch (error: any) {
      console.error('User creation error:', error)
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to create user',
      }
    }
  }

  // PUT /users/<id>
  async updateUser(userId: number, updates: Partial<CreateUserData & { name?: string }>): Promise<User | null> {
    try {
      const data = await apiClient.put<User>(`/users/${userId}`, updates)
      return data
    } catch (error: any) {
      console.error(`Failed to update user ${userId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to update user')
    }
  }

  // DELETE /users/<id>
  async deleteUser(userId: number): Promise<boolean> {
    try {
      await apiClient.delete(`/users/${userId}`)
      return true
    } catch (error: any) {
      console.error(`Failed to delete user ${userId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to delete user')
    }
  }

  // PATCH /users/<id>/activate
  async activateUser(userId: number): Promise<User> {
    try {
      const data = await apiClient.patch<User>(`/users/${userId}/activate`)
      return data
    } catch (error: any) {
      console.error(`Failed to activate user ${userId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to activate user')
    }
  }

  // PATCH /users/<id>/deactivate
  async deactivateUser(userId: number): Promise<User> {
    try {
      const data = await apiClient.patch<User>(`/users/${userId}/deactivate`)
      return data
    } catch (error: any) {
      console.error(`Failed to deactivate user ${userId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to deactivate user')
    }
  }

  async getUsersByRole(role: 'client' | 'artist' | 'admin'): Promise<UsersListResponse> {
    try {
      const data = await apiClient.get<UsersListResponse>(`/users/role/${role}`)
      return data
    } catch (error: any) {
      console.error(`Failed to fetch users with role ${role}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to fetch users by role')
    }
  }
}

export const userService = new UserService()