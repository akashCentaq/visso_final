// Frontend service for file uploads via Flask backend
// This service communicates with your Flask API instead of directly with DigitalOcean Spaces

import { UPLOAD_CONFIG, formatFileSize as formatSize } from '@/config/upload.config'

export interface UploadOptions {
  folder?: string
  makePublic?: boolean
  onProgress?: (progress: number) => void
}

export interface UploadResult {
  success: boolean
  fileUrl: string
  fileName: string
  fileSize: number
  error?: string
}

class SpacesUploadService {
  // Base URL for your Flask backend API
  private getApiBaseUrl(): string {
    return import.meta.env.VITE_API_BASE_URL || 'http://192.168.18.92:5050/api'
  }

  /**
   * Generate a unique file name to avoid conflicts
   */
  private generateUniqueFileName(originalFileName: string, folder?: string): string {
    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(2, 8)
    const extension = originalFileName.split('.').pop()
    const nameWithoutExtension = originalFileName
      .replace(`.${extension}`, '')
      .replace(/[^a-zA-Z0-9]/g, '-')

    const uniqueName = `${nameWithoutExtension}-${timestamp}-${randomString}.${extension}`

    return folder ? `${folder}/${uniqueName}` : uniqueName
  }

  /**
   * Upload a file to DigitalOcean Spaces via Flask backend
   */
  async uploadFile(file: File, options: UploadOptions = {}): Promise<UploadResult> {
    try {
      const { folder = 'uploads', makePublic = true, onProgress } = options
      const apiBaseUrl = this.getApiBaseUrl()

      // Generate unique filename
      const uniqueFileName = this.generateUniqueFileName(file.name, folder)

      // Create FormData
      const formData = new FormData()
      formData.append('file', file)
      formData.append('fileName', uniqueFileName)
      formData.append('makePublic', makePublic.toString())
      formData.append('originalName', file.name)

      // Upload with progress tracking
      const xhr = new XMLHttpRequest()

      const uploadPromise = new Promise<UploadResult>((resolve, reject) => {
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
              resolve({
                success: true,
                fileUrl: response.fileUrl || response.file_url,
                fileName: response.fileName || response.file_name,
                fileSize: file.size,
              })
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
        xhr.open('POST', `${apiBaseUrl}/upload`)
        const token = localStorage.getItem('access_token') || localStorage.getItem('auth_token')
        if (token) {
          xhr.setRequestHeader('Authorization', `Bearer ${token}`)
        }
        xhr.timeout = 300000 // 5 minutes timeout
        xhr.send(formData)
      })
      return await uploadPromise
    } catch (error: any) {
      console.error('Upload error:', error)
      return {
        success: false,
        fileUrl: '',
        fileName: file.name,
        fileSize: file.size,
        error: error.message || 'Upload failed',
      }
    }
  }

  /**
   * Upload multiple files sequentially with progress tracking
   */
  async uploadMultipleFiles(files: File[], options: UploadOptions = {}): Promise<UploadResult[]> {
    const results: UploadResult[] = []

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const fileOptions = {
        ...options,
        onProgress: options.onProgress
          ? (progress: number) => {
              // Calculate overall progress
              const overallProgress = ((i + progress / 100) / files.length) * 100
              options.onProgress?.(Math.round(overallProgress))
            }
          : undefined,
      }

      const result = await this.uploadFile(file, fileOptions)
      results.push(result)

      // Stop if upload failed and you want to handle it
      if (!result.success) {
        console.error(`Failed to upload ${file.name}:`, result.error)
      }
    }

    return results
  }

  /**
   * Validate file before upload
   */
  validateFile(
    file: File,
    options?: {
      maxSize?: number
      allowedTypes?: string[]
    },
  ): { valid: boolean; error?: string } {
    const { maxSize = UPLOAD_CONFIG.MAX_FILE_SIZE, allowedTypes } = options || {}

    if (file.size > maxSize) {
      return {
        valid: false,
        error: `File size exceeds ${(maxSize / 1024 / 1024 / 1024).toFixed(2)}GB limit`,
      }
    }

    if (allowedTypes && !allowedTypes.includes(file.type)) {
      return {
        valid: false,
        error: `File type ${file.type} is not allowed`,
      }
    }

    return { valid: true }
  }

  /**
   * Get file extension
   */
  getFileExtension(fileName: string): string {
    return fileName.split('.').pop()?.toLowerCase() || ''
  }

  /**
   * Format file size for display
   */
  formatFileSize(bytes: number): string {
    return formatSize(bytes)
  }

  /**
   * Delete a file via backend (optional feature)
   */
  async deleteFile(fileName: string): Promise<{ success: boolean; error?: string }> {
    try {
      const apiBaseUrl = this.getApiBaseUrl()
      const token = localStorage.getItem('access_token') || localStorage.getItem('auth_token')
      const response = await fetch(`${apiBaseUrl}/delete`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ fileName }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Delete failed')
      }

      return { success: true }
    } catch (error: any) {
      console.error('Delete error:', error)
      return {
        success: false,
        error: error.message || 'Delete failed',
      }
    }
  }
}

export const spacesUploadService = new SpacesUploadService()
