// src/services/advertisement.service.ts

import { apiClient } from '@/api/client'

export interface AdvertisementFile {
  id: number
  file_name: string
  file_type?: string
  file_size?: number
  storage_url: string
  thumbnail_url?: string
  is_primary: boolean
  created_at: string
}

export interface RevisionRequest {
  id: number
  notes: string
  requested_by: 'client' | 'admin'
  created_at: string
}

export interface Advertisement {
  id: number
  order_id: number
  artist_id: number
  artist_name?: string
  version_number: number
  title?: string
  description?: string
  status: 'draft' | 'submitted' | 'revision_requested' | 'approved' | 'rejected'
  is_final: boolean
  submitted_at?: string
  approved_at?: string
  created_at: string
  updated_at: string
  files: AdvertisementFile[]
  revision_requests: RevisionRequest[]
}

export interface AdvertisementsResponse {
  advertisements: Advertisement[]
}

export interface AdvertisementResponse {
  advertisement: Advertisement
  message?: string
}

export interface CreateAdvertisementData {
  title?: string
  description?: string
  file_urls: string[]
}

class AdvertisementService {
  // GET /advertisements/order/:order_id
  async getByOrder(orderId: number): Promise<Advertisement[]> {
    const { advertisements } = await apiClient.get<AdvertisementsResponse>(
      `/advertisements/order/${orderId}`
    )
    return advertisements
  }

  // GET /advertisements/:id
  async getById(advId: number): Promise<Advertisement> {
    const data = await apiClient.get<AdvertisementResponse>(`/advertisements/${advId}`)
    return data.advertisement
  }

  // POST /advertisements/order/:order_id
  async create(orderId: number, data: CreateAdvertisementData): Promise<Advertisement> {
    const response = await apiClient.post<AdvertisementResponse>(
      `/advertisements/order/${orderId}`,
      data
    )
    return response.advertisement
  }

  // PUT /advertisements/:id
  async update(advId: number, data: Partial<CreateAdvertisementData>): Promise<Advertisement> {
    const response = await apiClient.put<AdvertisementResponse>(
      `/advertisements/${advId}`,
      data
    )
    return response.advertisement
  }

  // POST /advertisements/:id/submit
  async submit(advId: number): Promise<Advertisement> {
    const response = await apiClient.post<AdvertisementResponse>(
      `/advertisements/${advId}/submit`
    )
    return response.advertisement
  }

  // POST /advertisements/:id/revision
  async requestRevision(advId: number, notes: string): Promise<Advertisement> {
    const response = await apiClient.post<AdvertisementResponse>(
      `/advertisements/${advId}/revision`,
      { notes }
    )
    return response.advertisement
  }

  // POST /advertisements/:id/approve
  async approve(advId: number): Promise<Advertisement> {
    const response = await apiClient.post<AdvertisementResponse>(
      `/advertisements/${advId}/approve`
    )
    return response.advertisement
  }

  // POST /advertisements/:id/reject
  async reject(advId: number, reason?: string): Promise<Advertisement> {
    const response = await apiClient.post<AdvertisementResponse>(
      `/advertisements/${advId}/reject`,
      reason ? { reason } : {}
    )
    return response.advertisement
  }
}

export const advertisementService = new AdvertisementService()