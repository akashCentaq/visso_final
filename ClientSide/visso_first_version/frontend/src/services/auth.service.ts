import { apiClient } from '@/api/client'
import type { User, LoginCredentials, AuthResponse } from '@/types'

export interface SignupData {
  email: string
  password: string
  full_name: string
  role: string
  phone: string
}

export interface LoginResponse {
  access_token: string
  refresh_token: string
  message: string
  user: User
}

export interface SignupResponse {
  message: string
  user: User
}

class AuthService {
  /**
   * Login user with email and password
   * POST /auth/login
   */
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    return apiClient.post<LoginResponse>('/auth/login', credentials)
  }

  /**
   * Register new user
   * POST /users/
   */
  async signup(data: SignupData): Promise<SignupResponse> {
    return apiClient.post<SignupResponse>('/users/', data)
  }

  /**
   * Logout user (optional - if you have logout endpoint)
   * POST /auth/logout
   */
  async logout(): Promise<void> {
    return apiClient.post<void>('/auth/logout')
  }

  /**
   * Get current user profile
   * GET /auth/me
   */
  async getCurrentUser(): Promise<User> {
    return apiClient.get<User>('/auth/me')
  }

  /**
   * Refresh access token
   * POST /auth/refresh
   */
  async refreshToken(refreshToken: string): Promise<{ access_token: string }> {
    return apiClient.post<{ access_token: string }>('/auth/refresh', {
      refresh_token: refreshToken,
    })
  }
}

export const authService = new AuthService()
