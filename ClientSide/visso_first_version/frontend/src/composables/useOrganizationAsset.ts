import { ref, computed } from 'vue'
import { useOrganizationStore } from '@/stores/organization.store'
import type { OrganizationAsset } from '@/services/organization.service'

export interface AssetUploadOptions {
  organizationId: number
  assetName: string
  assetCategory: OrganizationAsset['asset_category']
  description?: string
  isPublic?: boolean
}

export function useOrganizationAsset() {
  const organizationStore = useOrganizationStore()
  
  const selectedFile = ref<File | null>(null)
  const isUploading = computed(() => organizationStore.isUploadingAsset)
  const uploadProgress = computed(() => organizationStore.uploadProgress)
  const error = computed(() => organizationStore.error)

  // Allowed file extensions for organization assets
  const ALLOWED_ASSET_EXTENSIONS = [
    'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg',  // Images
    'pdf',  // Documents
    'doc', 'docx',  // Word
    'xls', 'xlsx',  // Excel
    'ppt', 'pptx',  // PowerPoint
    'txt', 'csv',  // Text
    'mp4', 'mov', 'avi', 'mkv',  // Video
    'mp3', 'wav', 'ogg',  // Audio
    'zip', 'rar', '7z',  // Archives
    'ai', 'psd', 'sketch', 'fig'  // Design files
  ]

  const validateFile = (file: File): { valid: boolean; error?: string } => {
    // Check file size (max 1GB)
    const maxSize = 1024 * 1024 * 1024 // 1GB
    if (file.size > maxSize) {
      return {
        valid: false,
        error: `File size exceeds 1GB limit`
      }
    }

    // Check file extension
    const extension = file.name.split('.').pop()?.toLowerCase()
    if (!extension || !ALLOWED_ASSET_EXTENSIONS.includes(extension)) {
      return {
        valid: false,
        error: `File type .${extension} is not allowed`
      }
    }

    return { valid: true }
  }

  const selectFile = (file: File): boolean => {
    const validation = validateFile(file)
    
    if (!validation.valid) {
      organizationStore.error = validation.error || 'Invalid file'
      return false
    }

    selectedFile.value = file
    organizationStore.clearError()
    return true
  }

  const clearFile = () => {
    selectedFile.value = null
    organizationStore.clearError()
  }

  const uploadAsset = async (options: AssetUploadOptions): Promise<OrganizationAsset | null> => {
    if (!selectedFile.value) {
      organizationStore.error = 'No file selected'
      return null
    }

    try {
      const asset = await organizationStore.uploadOrganizationAsset(
        options.organizationId,
        selectedFile.value,
        options.assetName || selectedFile.value.name,
        options.assetCategory,
        options.description,
        options.isPublic
      )

      // Clear file after successful upload
      selectedFile.value = null

      return asset
    } catch (err: any) {
      console.error('Upload failed:', err)
      return null
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return {
    // State
    selectedFile,
    isUploading,
    uploadProgress,
    error,

    // Methods
    selectFile,
    clearFile,
    uploadAsset,
    validateFile,
    formatFileSize,

    // Constants
    ALLOWED_ASSET_EXTENSIONS,
  }
}