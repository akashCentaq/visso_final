<!-- FileUploadZone.vue -->
<template>
    <div class="space-y-4">
        <div class="flex items-center justify-between">
            <label class="block text-sm font-semibold text-gray-700">
                Upload Files <span class="text-red-500">*</span>
            </label>
            <span class="text-sm text-gray-500">
                {{ totalFilesCount }} file{{ totalFilesCount !== 1 ? 's' : '' }} selected
            </span>
        </div>

        <div
            @click="triggerFileInput"
            @dragover.prevent="isDragging = true"
            @dragleave.prevent="isDragging = false"
            @drop.prevent="handleDrop"
            :class="[
                'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all',
                isDragging
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'
            ]"
        >
            <input
                ref="fileInput"
                type="file"
                multiple
                :accept="fileAccept"
                @change="handleFileSelect"
                class="hidden"
            />

            <div class="space-y-3">
                <div class="flex justify-center">
                    <svg class="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                    </svg>
                </div>
                <div>
                    <p class="text-lg font-medium text-gray-700">
                        Drop files here or click to browse
                    </p>
                    <p class="text-sm text-gray-500 mt-1">
                        Supports: {{ fileTypesDescription }} (Max {{ maxSizeLabel }} each)
                    </p>
                </div>
            </div>
        </div>

        <div v-if="isUploading" class="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div class="flex items-center justify-between mb-2">
                <span class="text-sm font-medium text-blue-900">Uploading...</span>
                <span class="text-sm font-medium text-blue-900">{{ uploadProgress }}%</span>
            </div>
            <div class="w-full bg-blue-200 rounded-full h-2">
                <div
                    class="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    :style="{ width: `${uploadProgress}%` }"
                ></div>
            </div>
        </div>

        <PendingFilesList
            v-if="files.length > 0"
            :files="files"
            @remove="$emit('remove-file', $event)"
        />

        <UploadedFilesList
            v-if="uploadedFiles.length > 0"
            :files="uploadedFiles"
            @remove="$emit('remove-uploaded', $event)"
        />
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { UploadedFile } from '@/composables/useFileUpload'
import { UPLOAD_CONFIG } from '@/config/upload.config'
import PendingFilesList from './PendingFilesList.vue'
import UploadedFilesList from './UploadedFilesList.vue'

const props = defineProps<{
    files: File[]
    uploadedFiles: UploadedFile[]
    isUploading: boolean
    uploadProgress: number
}>()

const emit = defineEmits<{
    'add-files': [files: File[]]
    'remove-file': [index: number]
    'remove-uploaded': [id: string]
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)

// Upload config values
const fileAccept = UPLOAD_CONFIG.FILE_INPUT_ACCEPT
const maxSizeLabel = UPLOAD_CONFIG.MAX_FILE_SIZE_LABEL
const fileTypesDescription = UPLOAD_CONFIG.ALLOWED_FILE_TYPES_DESCRIPTION

const totalFilesCount = computed(() => props.files.length + props.uploadedFiles.length)

const triggerFileInput = () => {
    fileInput.value?.click()
}

const handleFileSelect = (event: Event) => {
    const target = event.target as HTMLInputElement
    if (target.files && target.files.length > 0) {
        emit('add-files', Array.from(target.files))
        target.value = ''
    }
}

const handleDrop = (event: DragEvent) => {
    isDragging.value = false
    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
        emit('add-files', Array.from(event.dataTransfer.files))
    }
}
</script>