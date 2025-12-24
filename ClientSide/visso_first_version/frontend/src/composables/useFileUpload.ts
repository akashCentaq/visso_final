import { ref, computed } from 'vue'
import {
  spacesUploadService,
  type UploadOptions,
  type UploadResult,
} from '@/services/spaces-upload.service'
import { UPLOAD_CONFIG } from '@/config/upload.config'

export interface UploadedFile {
  id: string
  name: string
  url: string
  size: number
  type: string
  uploadedAt: Date
}

// Move state OUTSIDE the function to make it shared across all component instances
const files = ref<File[]>([])
const uploadedFiles = ref<UploadedFile[]>(
  JSON.parse(localStorage.getItem('uploadedFiles') || '[]').map((file: any) => ({
    ...file,
    uploadedAt: new Date(file.uploadedAt),
  })),
)
const isUploading = ref(false)
const uploadProgress = ref(0)
const error = ref<string | null>(null)

export function useFileUpload() {
  // Computed
  const hasFiles = computed(() => files.value.length > 0)
  const totalFiles = computed(() => files.value.length)
  const uploadedCount = computed(() => uploadedFiles.value.length)

  // Save to localStorage helper
  const saveToLocalStorage = () => {
    localStorage.setItem('uploadedFiles', JSON.stringify(uploadedFiles.value))
  }

  // Methods
  const addFiles = (newFiles: FileList | File[]) => {
    const fileArray = Array.from(newFiles)

    fileArray.forEach((file) => {
      const validation = spacesUploadService.validateFile(file, {
        maxSize: UPLOAD_CONFIG.MAX_FILE_SIZE,
        allowedTypes: UPLOAD_CONFIG.ALLOWED_FILE_TYPES,
      })

      if (!validation.valid) {
        error.value = validation.error || 'Invalid file'
        return
      }

      files.value.push(file)
    })
  }

  const removeFile = (index: number) => {
    files.value.splice(index, 1)
  }

  const clearFiles = () => {
    files.value = []
    error.value = null
    uploadProgress.value = 0
  }

  const uploadFiles = async (options?: UploadOptions): Promise<UploadResult[]> => {
    if (files.value.length === 0) {
      error.value = 'No files to upload'
      return []
    }

    try {
      isUploading.value = true
      error.value = null
      uploadProgress.value = 0

      const uploadOptions: UploadOptions = {
        ...options,
        onProgress: (progress: number) => {
          uploadProgress.value = progress
          options?.onProgress?.(progress)
        },
      }

      const results = await spacesUploadService.uploadMultipleFiles(files.value, uploadOptions)

      // Track successful uploads
      results.forEach((result, index) => {
        if (result.success) {
          uploadedFiles.value.push({
            id: `${Date.now()}-${index}`,
            name: result.fileName,
            url: result.fileUrl,
            size: result.fileSize,
            type: result.contentType || files.value[index].type,
            uploadedAt: new Date(),
          })
        } else {
          error.value = result.error || 'Upload failed'
        }
      })

      // Save to localStorage
      saveToLocalStorage()

      uploadProgress.value = 100

      // Clear files after successful upload
      if (results.every((r) => r.success)) {
        files.value = []
      }

      return results
    } catch (err: any) {
      error.value = err.message || 'Upload failed'
      return []
    } finally {
      isUploading.value = false
    }
  }

  const clearUploaded = async () => {
    // Delete all files from backend
    const deletePromises = uploadedFiles.value.map((file) =>
      spacesUploadService.deleteFile(file.name).catch((err) => {
        console.error(`Failed to delete ${file.name}:`, err)
      }),
    )

    await Promise.all(deletePromises)

    // Clear state and localStorage
    uploadedFiles.value = []
    saveToLocalStorage()
  }

  const clearUploadedFromUI = () => {
    // Clear uploaded files from UI and localStorage without deleting from storage
    uploadedFiles.value = []
    saveToLocalStorage()
  }

  const removeUploaded = async (id: string) => {
    const index = uploadedFiles.value.findIndex((f) => f.id === id)
    if (index > -1) {
      const file = uploadedFiles.value[index]

      // Delete from backend
      try {
        await spacesUploadService.deleteFile(file.name)
      } catch (error) {
        console.error('Failed to delete file from storage:', error)
        throw error
      }

      // Remove from state
      uploadedFiles.value.splice(index, 1)

      // Save to localStorage
      saveToLocalStorage()
    }
  }

  const formatFileSize = (bytes: number): string => {
    return spacesUploadService.formatFileSize(bytes)
  }

  return {
    // State
    files,
    uploadedFiles,
    isUploading,
    uploadProgress,
    error,

    // Computed
    hasFiles,
    totalFiles,
    uploadedCount,

    // Methods
    addFiles,
    removeFile,
    clearFiles,
    uploadFiles,
    clearUploaded,
    clearUploadedFromUI,
    removeUploaded,
    formatFileSize,
  }
}