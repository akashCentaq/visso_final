import { apiClient } from '@/api/client'

export interface ServiceData {
  service_name: string
  service_unique_id?: string
}

export interface Service {
  id: number
  service_unique_id: string
  service_name: string
  created_by: number
  creator_name: string | null
  creator_email?: string | null
  created_at: string
  updated_at?: string
  orders_count?: number
}

export interface ServicesListResponse {
  services: Service[]
}

export interface ServiceResponse {
  message: string
  service: Service
}

class ServiceService {
  /**
   * Get all services with optional filters
   */
  async getServices(searchQuery?: string, creatorId?: number): Promise<ServicesListResponse> {
    try {
      const params = new URLSearchParams()
      
      if (searchQuery) {
        params.append('search', searchQuery)
      }
      
      if (creatorId) {
        params.append('creator_id', creatorId.toString())
      }

      const queryString = params.toString()
      const url = queryString ? `/services/?${queryString}` : '/services/'
      
      const data = await apiClient.get<ServicesListResponse>(url)
      return data
    } catch (error: any) {
      console.error('Failed to fetch services:', error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to fetch services')
    }
  }

  /**
   * Get a specific service by ID
   */
  async getServiceById(serviceId: number): Promise<Service> {
    try {
      const data = await apiClient.get<Service>(`/services/${serviceId}`)
      return data
    } catch (error: any) {
      console.error(`Failed to fetch service ${serviceId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to fetch service')
    }
  }

  /**
   * Get a specific service by unique ID
   */
  async getServiceByUniqueId(serviceUniqueId: string): Promise<Service> {
    try {
      const data = await apiClient.get<Service>(`/services/unique/${serviceUniqueId}`)
      return data
    } catch (error: any) {
      console.error(`Failed to fetch service ${serviceUniqueId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to fetch service')
    }
  }

  /**
   * Create a new service (Admin only)
   */
  async createService(serviceData: ServiceData): Promise<ServiceResponse> {
    try {
      const data = await apiClient.post<ServiceResponse>('/services/', serviceData)
      return data
    } catch (error: any) {
      console.error('Service creation error:', error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to create service')
    }
  }

  /**
   * Update an existing service (Admin only)
   */
  async updateService(serviceId: number, serviceData: Partial<ServiceData>): Promise<ServiceResponse> {
    try {
      const data = await apiClient.put<ServiceResponse>(`/services/${serviceId}`, serviceData)
      return data
    } catch (error: any) {
      console.error(`Failed to update service ${serviceId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to update service')
    }
  }

  /**
   * Delete a service (Admin only)
   */
  async deleteService(serviceId: number): Promise<{ message: string }> {
    try {
      const data = await apiClient.delete<{ message: string }>(`/services/${serviceId}`)
      return data
    } catch (error: any) {
      console.error(`Failed to delete service ${serviceId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to delete service')
    }
  }

  /**
   * Search services by name or unique ID
   */
  async searchServices(query: string): Promise<ServicesListResponse> {
    try {
      const data = await apiClient.get<ServicesListResponse>(`/services/search?q=${encodeURIComponent(query)}`)
      return data
    } catch (error: any) {
      console.error('Failed to search services:', error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to search services')
    }
  }
}

export const serviceService = new ServiceService()