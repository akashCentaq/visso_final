<template>
  <div class="bg-white shadow rounded-lg p-6 w-1/2">
    <h3 class="text-lg font-medium text-gray-900 mb-4">Upload Files to DigitalOcean Spaces</h3>

    <!-- Drag & Drop Area -->
    <div
      @drop.prevent="handleDrop"
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      :class="[
        'border-2 border-dashed rounded-lg p-8 text-center transition-colors',
        isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-gray-400',
      ]"
    >
      <div class="space-y-4">
        <!-- Upload Icon -->
        <div class="flex justify-center">
          <svg
            class="h-12 w-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>
        </div>

        <!-- Instructions -->
        <div>
          <p class="text-base text-gray-700">
            Drag and drop files here, or
            <label class="text-indigo-600 hover:text-indigo-500 cursor-pointer font-medium">
              browse
              <input
                type="file"
                multiple
                @change="handleFileInput"
                class="hidden"
                :accept="fileAccept"
              />
            </label>
          </p>
          <p class="text-sm text-gray-500 mt-1">{{ fileTypesLabel }} up to {{ maxSizeLabel }}</p>
        </div>
      </div>
    </div>

    <!-- Error Message -->
    <div
      v-if="fileUpload.error.value"
      class="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative"
      role="alert"
    >
      <span class="block sm:inline">{{ fileUpload.error.value }}</span>
      <button
        @click="fileUpload.error.value = null"
        class="absolute top-0 bottom-0 right-0 px-4 py-3"
      >
        <span class="text-xl">&times;</span>
      </button>
    </div>

    <!-- Upload Progress Bar -->
    <div v-if="fileUpload.isUploading.value" class="mt-4">
      <div class="flex items-center justify-between text-sm text-gray-600 mb-2">
        <span>Uploading files...</span>
        <span>{{ fileUpload.uploadProgress.value }}%</span>
      </div>
      <div class="w-full bg-gray-200 rounded-full h-2.5">
        <div
          class="bg-indigo-600 h-2.5 rounded-full transition-all duration-300"
          :style="{ width: fileUpload.uploadProgress.value + '%' }"
        ></div>
      </div>
    </div>

    <!-- Selected Files List -->
    <div v-if="fileUpload.hasFiles.value" class="mt-6">
      <h4 class="text-sm font-medium text-gray-900 mb-3">
        Selected Files ({{ fileUpload.totalFiles.value }})
      </h4>
      <ul class="divide-y divide-gray-200 border border-gray-200 rounded-lg">
        <li
          v-for="(file, index) in fileUpload.files.value"
          :key="index"
          class="flex items-center justify-between p-3 hover:bg-gray-50"
        >
          <div class="flex items-center space-x-3 flex-1 min-w-0">
            <!-- File Icon -->
            <div class="flex-shrink-0">
              <svg
                v-if="file.type.startsWith('image/')"
                class="h-8 w-8 text-blue-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fill-rule="evenodd"
                  d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                  clip-rule="evenodd"
                />
              </svg>
              <svg
                v-else-if="file.type.startsWith('video/')"
                class="h-8 w-8 text-purple-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z"
                />
              </svg>
              <svg v-else class="h-8 w-8 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fill-rule="evenodd"
                  d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"
                  clip-rule="evenodd"
                />
              </svg>
            </div>

            <!-- File Info -->
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-900 truncate">
                {{ file.name }}
              </p>
              <p class="text-sm text-gray-500">
                {{ fileUpload.formatFileSize(file.size) }}
              </p>
            </div>
          </div>

          <!-- Remove Button -->
          <button
            @click="fileUpload.removeFile(index)"
            :disabled="fileUpload.isUploading.value"
            class="ml-4 text-red-600 hover:text-red-800 disabled:opacity-50"
          >
            <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                clip-rule="evenodd"
              />
            </svg>
          </button>
        </li>
      </ul>

      <!-- Action Buttons -->
      <div class="mt-4 flex space-x-3">
        <button
          @click="handleUpload"
          :disabled="fileUpload.isUploading.value"
          class="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          <svg
            v-if="fileUpload.isUploading.value"
            class="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              class="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              stroke-width="4"
            ></circle>
            <path
              class="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          {{ fileUpload.isUploading.value ? 'Uploading...' : 'Upload Files' }}
        </button>

        <button
          @click="fileUpload.clearFiles()"
          :disabled="fileUpload.isUploading.value"
          class="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          Clear
        </button>
      </div>
    </div>

    <!-- Uploaded Files List -->
    <div v-if="fileUpload.uploadedFiles.value.length > 0" class="mt-8">
      <div class="flex items-center justify-between mb-3">
        <h4 class="text-sm font-medium text-gray-900">
          Uploaded Files ({{ fileUpload.uploadedCount.value }})
        </h4>
        <button @click="fileUpload.clearUploaded()" class="text-sm text-red-600 hover:text-red-800">
          Clear All
        </button>
      </div>

      <ul class="divide-y divide-gray-200 border border-gray-200 rounded-lg">
        <li
          v-for="file in fileUpload.uploadedFiles.value"
          :key="file.id"
          class="p-3 hover:bg-gray-50"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-3 flex-1 min-w-0">
              <!-- Success Icon -->
              <div class="flex-shrink-0">
                <svg class="h-6 w-6 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fill-rule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clip-rule="evenodd"
                  />
                </svg>
              </div>

              <!-- File Info -->
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900 truncate">
                  {{ file.name }}
                </p>
                <div class="flex items-center space-x-2 text-xs text-gray-500">
                  <span>{{ fileUpload.formatFileSize(file.size) }}</span>
                  <span>•</span>
                  <span>{{ formatDate(file.uploadedAt) }}</span>
                </div>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="flex items-center space-x-2 ml-4">
              <a
                :href="file.url"
                target="_blank"
                class="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
              >
                View
              </a>
              <button
                @click="copyToClipboard(file.url)"
                class="text-gray-600 hover:text-gray-800"
                title="Copy URL"
              >
                <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
              </button>
              <button
                @click="fileUpload.removeUploaded(file.id)"
                class="text-red-600 hover:text-red-800"
                title="Remove from list"
              >
                <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fill-rule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clip-rule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </div>
        </li>
      </ul>
    </div>

    <!-- Copy Success Toast -->
    <div
      v-if="showCopySuccess"
      class="fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg"
    >
      ✓ URL copied to clipboard!
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useFileUpload } from '@/composables/useFileUpload'
import { UPLOAD_CONFIG } from '@/config/upload.config'

const fileUpload = useFileUpload()
const isDragging = ref(false)
const showCopySuccess = ref(false)

// Upload config values
const fileAccept = UPLOAD_CONFIG.FILE_INPUT_ACCEPT
const maxSizeLabel = UPLOAD_CONFIG.MAX_FILE_SIZE_LABEL
const fileTypesLabel = UPLOAD_CONFIG.ALLOWED_FILE_TYPES_LABEL

// Handle file input
const handleFileInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    fileUpload.addFiles(target.files)
  }
  // Reset input to allow selecting the same file again
  target.value = ''
}

// Handle drag and drop
const handleDrop = (event: DragEvent) => {
  isDragging.value = false
  if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
    fileUpload.addFiles(event.dataTransfer.files)
  }
}

// Handle upload
const handleUpload = async () => {
  const results = await fileUpload.uploadFiles({
    folder: 'uploads', // You can organize files in folders
    makePublic: true, // Make files publicly accessible
  })

  if (results.every((r) => r.success)) {
    console.log('✅ All files uploaded successfully!')
  }
}

// Copy URL to clipboard
const copyToClipboard = async (url: string) => {
  try {
    await navigator.clipboard.writeText(url)
    showCopySuccess.value = true
    setTimeout(() => {
      showCopySuccess.value = false
    }, 2000)
  } catch (err) {
    console.error('Failed to copy:', err)
  }
}

// Format date
const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>

<style scoped>
/* Add any custom styles here if needed */
</style>
