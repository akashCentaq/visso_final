// src/services/revision.service.ts

import { apiClient } from '@/api/client'

export interface RevisionFile {
  id: number
  file_name: string
  file_type?: string
  file_size?: number
  storage_url: string
  storage_key: string
  description?: string
  uploaded_by: number
  uploader_name?: string
  created_at: string
}

export interface RevisionReferenceLink {
  id: number
  url: string
  description?: string
  created_at: string
}

export interface Revision {
  id: number
  order_id: number
  advertisement_id: number
  requested_by: number
  requester_name?: string
  requester_role?: string
  revision_notes: string
  for_version: number
  next_version: number
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  created_at: string
  completed_at?: string
  files: RevisionFile[]
  reference_links: RevisionReferenceLink[]
}

export interface RevisionsResponse {
  revisions: Revision[]
}

export interface RevisionResponse {
  revision: Revision
  message?: string
}

export interface FileResponse {
  file: RevisionFile
  message?: string
}

export interface LinkResponse {
  link: RevisionReferenceLink
  message?: string
}

export interface CreateRevisionData {
  revision_notes: string
  file_urls?: string[]
  file_descriptions?: Record<string, string>
  reference_links?: Array<{
    url: string
    description?: string
  }>
}

export interface AddFileData {
  file_name: string
  storage_url: string
  file_type?: string
  file_size?: number
  storage_key?: string
  description?: string
}

export interface AddLinkData {
  url: string
  description?: string
}

export interface UpdateStatusData {
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
}

export interface CompleteRevisionData {
  new_advertisement_id: number
}

class RevisionService {
  // GET /revisions/order/:order_id
  async getByOrder(orderId: number, status?: string): Promise<Revision[]> {
    const params = status ? { status } : {}
    const { revisions } = await apiClient.get<RevisionsResponse>(
      `/revisions/order/${orderId}`,
      { params }
    )
    return revisions
  }

  // GET /revisions/advertisement/:advertisement_id
  async getByAdvertisement(advertisementId: number): Promise<Revision[]> {
    const { revisions } = await apiClient.get<RevisionsResponse>(
      `/revisions/advertisement/${advertisementId}`
    )
    return revisions
  }

  // GET /revisions/:id
  async getById(revisionId: number): Promise<Revision> {
    const data = await apiClient.get<Revision>(`/revisions/${revisionId}`)
    return data
  }

  // POST /revisions/advertisement/:advertisement_id
  async create(advertisementId: number, data: CreateRevisionData): Promise<Revision> {
    const response = await apiClient.post<RevisionResponse>(
      `/revisions/advertisement/${advertisementId}`,
      data
    )
    return response.revision
  }

  // PATCH /revisions/:id/status
  async updateStatus(revisionId: number, status: UpdateStatusData['status']): Promise<Revision> {
    const response = await apiClient.patch<RevisionResponse>(
      `/revisions/${revisionId}/status`,
      { status }
    )
    return response.revision
  }

  // POST /revisions/:id/start
  async start(revisionId: number): Promise<Revision> {
    const response = await apiClient.post<RevisionResponse>(
      `/revisions/${revisionId}/start`
    )
    return response.revision
  }

  // POST /revisions/:id/complete
  async complete(revisionId: number, newAdvertisementId: number): Promise<Revision> {
    const response = await apiClient.post<RevisionResponse>(
      `/revisions/${revisionId}/complete`,
      { new_advertisement_id: newAdvertisementId }
    )
    return response.revision
  }

  // POST /revisions/:id/cancel
  async cancel(revisionId: number): Promise<Revision> {
    const response = await apiClient.post<RevisionResponse>(
      `/revisions/${revisionId}/cancel`
    )
    return response.revision
  }

  // POST /revisions/:id/files
  async addFile(revisionId: number, data: AddFileData): Promise<RevisionFile> {
    const response = await apiClient.post<FileResponse>(
      `/revisions/${revisionId}/files`,
      data
    )
    return response.file
  }

  // POST /revisions/:id/reference-links
  async addReferenceLink(revisionId: number, data: AddLinkData): Promise<RevisionReferenceLink> {
    const response = await apiClient.post<LinkResponse>(
      `/revisions/${revisionId}/reference-links`,
      data
    )
    return response.link
  }

  // DELETE /revisions/files/:file_id
  async deleteFile(fileId: number): Promise<void> {
    await apiClient.delete(`/revisions/files/${fileId}`)
  }

  // DELETE /revisions/reference-links/:link_id
  async deleteReferenceLink(linkId: number): Promise<void> {
    await apiClient.delete(`/revisions/reference-links/${linkId}`)
  }
}

export const revisionService = new RevisionService()