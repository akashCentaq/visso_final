/**
 * Upload Configuration
 * Centralized configuration for file upload settings across the application
 */

export const UPLOAD_CONFIG = {
  /**
   * Maximum file size in bytes (1GB = 1024 * 1024 * 1024 bytes)
   */
  MAX_FILE_SIZE: 1024 * 1024 * 1024, // 1GB

  /**
   * Maximum file size in human-readable format
   */
  MAX_FILE_SIZE_LABEL: '1GB',

  /**
   * Allowed file types for uploads
   */
  ALLOWED_FILE_TYPES: [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf',
    'application/zip',
    'video/mp4',
    'video/quicktime',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  ],

  /**
   * File type labels for display
   */
  ALLOWED_FILE_TYPES_LABEL: 'PNG, JPG, GIF, PDF, ZIP, MP4, DOC, XLSX',

  /**
   * Detailed file type description
   */
  ALLOWED_FILE_TYPES_DESCRIPTION: 'Images, Videos, PDF, ZIP, Documents',

  /**
   * File accept attribute for input elements
   */
  FILE_INPUT_ACCEPT: 'image/*,video/*,application/pdf,application/zip,.zip,.doc,.docx,.xls,.xlsx,.ppt,.pptx',

  /**
   * Default upload folder
   */
  DEFAULT_FOLDER: 'uploads',

  /**
   * Whether files should be public by default
   */
  DEFAULT_PUBLIC: true,
} as const

/**
 * Helper function to format file size for display
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * Helper function to validate file size
 */
export const isFileSizeValid = (fileSize: number): boolean => {
  return fileSize <= UPLOAD_CONFIG.MAX_FILE_SIZE
}

/**
 * Helper function to validate file type
 */
export const isFileTypeValid = (fileType: string): boolean => {
  return UPLOAD_CONFIG.ALLOWED_FILE_TYPES.includes(fileType)
}

/**
 * Get file size error message
 */
export const getFileSizeErrorMessage = (): string => {
  return `File size exceeds ${UPLOAD_CONFIG.MAX_FILE_SIZE_LABEL} limit`
}

/**
 * Get file type error message
 */
export const getFileTypeErrorMessage = (fileType: string): string => {
  return `File type ${fileType} is not allowed`
}
