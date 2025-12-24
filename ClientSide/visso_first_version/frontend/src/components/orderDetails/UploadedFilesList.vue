<!-- UploadedFilesList.vue -->
<template>
    <div class="border border-green-200 rounded-lg overflow-hidden bg-green-50">
        <div class="bg-green-100 px-4 py-3 border-b border-green-200">
            <h4 class="text-sm font-semibold text-green-800 flex items-center gap-2">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                Uploaded Successfully ({{ files.length }})
            </h4>
        </div>
        <div class="divide-y divide-green-200 bg-white">
            <div
                v-for="file in files"
                :key="file.id"
                class="flex items-center justify-between p-4 hover:bg-green-50 transition"
            >
                <div class="flex items-center gap-3 flex-1 min-w-0">
                    <div class="flex-shrink-0">
                        <img
                            v-if="isImage(file.type)"
                            :src="file.url"
                            :alt="file.name"
                            class="w-12 h-12 object-cover rounded-lg"
                        />
                        <FileIcon v-else :type="file.type" />
                    </div>
                    <div class="flex-1 min-w-0">
                        <p class="text-sm font-medium text-gray-900 truncate">{{ file.name }}</p>
                        <p class="text-xs text-gray-500">{{ formatFileSize(file.size) }}</p>
                    </div>
                </div>
                <div class="flex items-center gap-2">
                   <a :href="file.url"
                        target="_blank"
                        class="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                        title="View file"
                    >
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                        </svg>
                    </a>

                    <button
                        @click="$emit('remove', file.id)"
                        class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Remove file"
                    >
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { UploadedFile } from '@/composables/useFileUpload'
import FileIcon from './FileIcon.vue'

defineProps<{
    files: UploadedFile[]
}>()

defineEmits<{
    remove: [id: string]
}>()

const isImage = (type: string) => type.startsWith('image/')

const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
</script>