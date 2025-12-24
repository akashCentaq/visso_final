import { apiClient } from "@/api/client"

export interface Organization {
  id: number
  name: string
  description: string | null
  contact_email: string | null
  contact_phone: string | null
  address: string | null
  website: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  users_count: number
  orders_count: number
  assets_count: number
}

export interface OrganizationAsset {
  id: number
  organization_id: number
  asset_name: string
  asset_type: string | null
  file_size: number
  storage_url: string
  storage_key: string
  uploaded_by: number
  asset_category: 'branding' | 'document' | 'media' | 'template' | 'other'
  description: string | null
  is_public: boolean
  version: number
  created_at: string
  updated_at: string
}

export interface OrganizationData {
  name: string
  description?: string
  contact_email?: string
  contact_phone?: string
  address?: string
  website?: string
  is_active?: boolean
}

export interface OrganizationsListResponse {
  organizations: Organization[]
}

export interface OrganizationAssetsListResponse {
  organization_id: number
  assets: OrganizationAsset[]
}

export interface CreateOrganizationResponse {
  message: string
  organization: Organization
}

export interface UpdateOrganizationResponse {
  message: string
  organization: Organization
}

export interface UploadAssetResponse {
  message: string
  asset: OrganizationAsset
}

class OrganizationService {
  /**
   * Get all organizations
   */
  async getOrganizations(): Promise<OrganizationsListResponse> {
    try {
      const data = await apiClient.get<OrganizationsListResponse>('/organizations/')
      return data
    } catch (error: any) {
      console.error('Failed to fetch organizations:', error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to fetch organizations')
    }
  }

  /**
   * Get a single organization by ID
   */
  async getOrganizationById(organizationId: number): Promise<Organization> {
    try {
      const data = await apiClient.get<Organization>(`/organizations/${organizationId}`)
      return data
    } catch (error: any) {
      console.error(`Failed to fetch organization ${organizationId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to fetch organization')
    }
  }

  /**
   * Create a new organization
   */
  async createOrganization(organizationData: OrganizationData): Promise<CreateOrganizationResponse> {
    try {
      const data = await apiClient.post<CreateOrganizationResponse>('/organizations/', organizationData)
      return data
    } catch (error: any) {
      console.error('Failed to create organization:', error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to create organization')
    }
  }

  /**
   * Update an organization
   */
  async updateOrganization(organizationId: number, organizationData: Partial<OrganizationData>): Promise<UpdateOrganizationResponse> {
    try {
      const data = await apiClient.put<UpdateOrganizationResponse>(`/organizations/${organizationId}`, organizationData)
      return data
    } catch (error: any) {
      console.error(`Failed to update organization ${organizationId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to update organization')
    }
  }

  /**
   * Delete an organization
   */
  async deleteOrganization(organizationId: number): Promise<{ message: string }> {
    try {
      const data = await apiClient.delete<{ message: string }>(`/organizations/${organizationId}`)
      return data
    } catch (error: any) {
      console.error(`Failed to delete organization ${organizationId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to delete organization')
    }
  }

  /**
   * Activate an organization
   */
  async activateOrganization(organizationId: number): Promise<UpdateOrganizationResponse> {
    try {
      const data = await apiClient.patch<UpdateOrganizationResponse>(`/organizations/${organizationId}/activate`, {})
      return data
    } catch (error: any) {
      console.error(`Failed to activate organization ${organizationId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to activate organization')
    }
  }

  /**
   * Deactivate an organization
   */
  async deactivateOrganization(organizationId: number): Promise<UpdateOrganizationResponse> {
    try {
      const data = await apiClient.patch<UpdateOrganizationResponse>(`/organizations/${organizationId}/deactivate`, {})
      return data
    } catch (error: any) {
      console.error(`Failed to deactivate organization ${organizationId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to deactivate organization')
    }
  }

  /**
   * Get all assets for an organization
   */
  async getOrganizationAssets(
    organizationId: number,
    category?: string,
    isPublic?: boolean
  ): Promise<OrganizationAssetsListResponse> {
    try {
      let url = `/organizations/${organizationId}/assets`
      const params = new URLSearchParams()
      
      if (category) params.append('category', category)
      if (isPublic !== undefined) params.append('is_public', isPublic.toString())
      
      if (params.toString()) {
        url += `?${params.toString()}`
      }

      const data = await apiClient.get<OrganizationAssetsListResponse>(url)
      return data
    } catch (error: any) {
      console.error(`Failed to fetch assets for organization ${organizationId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to fetch assets')
    }
  }

  /**
   * Get a single organization asset
   */
  async getOrganizationAssetById(organizationId: number, assetId: number): Promise<OrganizationAsset> {
    try {
      const data = await apiClient.get<OrganizationAsset>(`/organizations/${organizationId}/assets/${assetId}`)
      return data
    } catch (error: any) {
      console.error(`Failed to fetch asset ${assetId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to fetch asset')
    }
  }

  /**
   * Upload an asset to an organization
   */
  async uploadOrganizationAsset(
    organizationId: number,
    file: File,
    assetName: string,
    assetCategory: OrganizationAsset['asset_category'],
    description?: string,
    isPublic?: boolean,
    onProgress?: (progress: number) => void
  ): Promise<UploadAssetResponse> {
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('asset_name', assetName)
      formData.append('asset_category', assetCategory)
      if (description) formData.append('description', description)
      formData.append('is_public', (isPublic ?? true).toString())

      const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://192.168.18.92:5050'
      const token = localStorage.getItem('access_token') || localStorage.getItem('auth_token')

      // Upload with progress tracking
      const xhr = new XMLHttpRequest()

      const uploadPromise = new Promise<UploadAssetResponse>((resolve, reject) => {
        // Progress tracking
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable && onProgress) {
            const progress = Math.round((event.loaded / event.total) * 100)
            onProgress(progress)
          }
        })

        // Success
        xhr.addEventListener('load', () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const response = JSON.parse(xhr.responseText)
              resolve(response)
            } catch (error) {
              reject(new Error('Invalid response from server'))
            }
          } else {
            try {
              const errorResponse = JSON.parse(xhr.responseText)
              reject(new Error(errorResponse.error || 'Upload failed'))
            } catch {
              reject(new Error(`Upload failed with status ${xhr.status}`))
            }
          }
        })

        // Error
        xhr.addEventListener('error', () => {
          reject(new Error('Network error during upload'))
        })

        // Timeout
        xhr.addEventListener('timeout', () => {
          reject(new Error('Upload timeout'))
        })

        // Send request
        xhr.open('POST', `${apiBaseUrl}/organizations/${organizationId}/assets/upload`)
        if (token) {
          xhr.setRequestHeader('Authorization', `Bearer ${token}`)
        }
        xhr.timeout = 300000 // 5 minutes timeout
        xhr.send(formData)
      })

      return await uploadPromise
    } catch (error: any) {
      console.error('Failed to upload asset:', error)
      throw new Error(error.message || 'Failed to upload asset')
    }
  }

  /**
   * Delete an organization asset
   */
  async deleteOrganizationAsset(organizationId: number, assetId: number): Promise<{ message: string }> {
    try {
      const data = await apiClient.delete<{ message: string }>(`/organizations/${organizationId}/assets/${assetId}`)
      return data
    } catch (error: any) {
      console.error(`Failed to delete asset ${assetId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to delete asset')
    }
  }
}

export const organizationService = new OrganizationService()