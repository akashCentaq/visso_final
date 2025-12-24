// Common types used across the application

export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  // API may return snake_case or camelCase properties depending on backend
  // Keep both forms optional to be resilient when reading from localStorage / API
  full_name?: string
  phone?: string
  is_active?: boolean

  role: 'admin' | 'user' | 'guest' | 'artist' | 'client'
  createdAt?: string
  created_at?: string
  updatedAt?: string
  updated_at?: string
}

export interface ApiResponse<T> {
  data: T
  message?: string
  success: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface ApiError {
  message: string
  code?: string
  statusCode: number
  errors?: Record<string, string[]>
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthResponse {
  token: string
  user: User
}

// Route meta information
export interface RouteMeta {
  requiresAuth?: boolean
  roles?: string[]
  title?: string
}
