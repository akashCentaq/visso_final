<!-- RequestRevisionModal.vue -->
<template>
    <div
        v-if="isOpen"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        @click.self="closeModal"
    >
        <div class="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div class="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 flex items-center justify-between">
                <div>
                    <h2 class="text-2xl font-bold text-gray-900">Request Revision</h2>
                    <p class="text-sm text-gray-600 mt-1">
                        Advertisement Version {{ advertisement?.version_number }}
                    </p>
                </div>
                <button
                    @click="closeModal"
                    class="text-gray-400 hover:text-gray-600 text-3xl font-light"
                >
                    ×
                </button>
            </div>

            <div class="p-8 space-y-6">
                <div v-if="error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {{ error }}
                </div>

                <div v-if="uploadError" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {{ uploadError }}
                </div>

                <!-- Revision Notes -->
                <div class="space-y-2">
                    <label class="block text-sm font-semibold text-gray-700">
                        Revision Notes <span class="text-red-500">*</span>
                    </label>
                    <textarea
                        v-model="formData.revision_notes"
                        rows="6"
                        placeholder="Please describe the changes you'd like to see in detail. Be as specific as possible..."
                        class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                    ></textarea>
                    <p class="text-sm text-gray-500">
                        Provide clear and detailed feedback to help the artist make the necessary changes
                    </p>
                </div>

                <!-- Reference Files Upload -->
                <div class="space-y-4">
                    <div class="flex items-center justify-between">
                        <label class="block text-sm font-semibold text-gray-700">
                            Reference Files (Optional)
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
                            'border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all',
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

                        <div class="space-y-2">
                            <div class="flex justify-center">
                                <svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                                </svg>
                            </div>
                            <div>
                                <p class="text-base font-medium text-gray-700">
                                    Drop reference files here or click to browse
                                </p>
                                <p class="text-sm text-gray-500 mt-1">
                                    Upload examples, references, or supporting materials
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

                    <!-- Pending Files -->
                    <div v-if="files.length > 0" class="space-y-2">
                        <p class="text-sm font-medium text-gray-700">Files to Upload:</p>
                        <div class="space-y-2">
                            <div
                                v-for="(file, index) in files"
                                :key="index"
                                class="flex items-center justify-between bg-gray-50 p-3 rounded-lg"
                            >
                                <div class="flex items-center gap-3 flex-1 min-w-0">
                                    <svg class="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                    </svg>
                                    <div class="flex-1 min-w-0">
                                        <p class="text-sm font-medium text-gray-900 truncate">{{ file.name }}</p>
                                        <p class="text-xs text-gray-500">{{ formatFileSize(file.size) }}</p>
                                    </div>
                                    <input
                                        v-model="fileDescriptions[file.name]"
                                        type="text"
                                        placeholder="Description (optional)"
                                        class="px-3 py-1 text-sm border border-gray-300 rounded flex-shrink-0 w-48"
                                    />
                                </div>
                                <button
                                    @click="removeFile(index)"
                                    class="ml-3 text-red-600 hover:text-red-700 text-xl flex-shrink-0"
                                >
                                    ×
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Uploaded Files -->
                    <div v-if="uploadedFiles.length > 0" class="space-y-2">
                        <p class="text-sm font-medium text-gray-700">Uploaded Files:</p>
                        <div class="space-y-2">
                            <div
                                v-for="file in uploadedFiles"
                                :key="file.id"
                                class="flex items-center justify-between bg-green-50 p-3 rounded-lg border border-green-200"
                            >
                                <div class="flex items-center gap-3 flex-1">
                                    <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                                    </svg>
                                    <span class="text-sm font-medium text-gray-900">{{ file.name }}</span>
                                </div>
                                <button
                                    @click="removeUploaded(file.id)"
                                    class="text-red-600 hover:text-red-700 text-xl"
                                >
                                    ×
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Reference Links -->
                <div class="space-y-4">
                    <label class="block text-sm font-semibold text-gray-700">
                        Reference Links (Optional)
                    </label>
                    
                    <div class="space-y-3">
                        <div
                            v-for="(link, index) in formData.reference_links"
                            :key="index"
                            class="flex gap-3"
                        >
                            <input
                                v-model="link.url"
                                type="url"
                                placeholder="https://example.com/inspiration"
                                class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            />
                            <input
                                v-model="link.description"
                                type="text"
                                placeholder="Description"
                                class="w-64 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            />
                            <button
                                @click="removeLink(index)"
                                class="px-3 text-red-600 hover:text-red-700 text-xl"
                            >
                                ×
                            </button>
                        </div>
                    </div>

                    <button
                        @click="addLink"
                        class="px-4 py-2 text-sm text-indigo-600 border border-indigo-600 rounded-lg hover:bg-indigo-50 transition"
                    >
                        + Add Reference Link
                    </button>
                    <p class="text-sm text-gray-500">
                        Add links to inspiration, examples, or reference materials
                    </p>
                </div>

                <!-- Actions -->
                <div class="flex items-center justify-end gap-4 pt-6 border-t">
                    <button
                        @click="closeModal"
                        :disabled="isSubmitting"
                        class="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                    >
                        Cancel
                    </button>
                    <button
                        @click="handleSubmit"
                        :disabled="!canSubmit"
                        class="px-6 py-2.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        <span v-if="isSubmitting" class="animate-spin">⏳</span>
                        {{ isSubmitting ? 'Requesting...' : 'Request Revision' }}
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useFileUpload } from '@/composables/useFileUpload'
import { UPLOAD_CONFIG } from '@/config/upload.config'
import type { Advertisement } from '@/services/advertisement.service'

const props = defineProps<{
    isOpen: boolean
    advertisement: Advertisement | null
}>()

const emit = defineEmits<{
    close: []
    submitted: [data: {
        revision_notes: string
        file_urls: string[]
        file_descriptions: Record<string, string>
        reference_links: Array<{ url: string; description?: string }>
    }]
}>()

const {
    files,
    uploadedFiles,
    isUploading,
    uploadProgress,
    error: uploadError,
    addFiles,
    removeFile: removeFileFromUpload,
    removeUploaded: removeUploadedFile,
    uploadFiles,
    clearUploadedFromUI
} = useFileUpload()

const fileInput = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const fileDescriptions = ref<Record<string, string>>({})

// Upload config values
const fileAccept = UPLOAD_CONFIG.FILE_INPUT_ACCEPT

const formData = ref({
    revision_notes: '',
    reference_links: [] as Array<{ url: string; description: string }>
})

const error = ref<string | null>(null)
const isSubmitting = ref(false)

const totalFilesCount = computed(() => files.value.length + uploadedFiles.value.length)

const canSubmit = computed(() => 
    formData.value.revision_notes.trim().length > 0 && 
    !isUploading.value && 
    !isSubmitting.value
)

const triggerFileInput = () => {
    fileInput.value?.click()
}

const handleFileSelect = (event: Event) => {
    const target = event.target as HTMLInputElement
    if (target.files && target.files.length > 0) {
        addFiles(Array.from(target.files))
        target.value = ''
    }
}

const handleDrop = (event: DragEvent) => {
    isDragging.value = false
    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
        addFiles(Array.from(event.dataTransfer.files))
    }
}

const removeFile = (index: number) => {
    const fileName = files.value[index].name
    delete fileDescriptions.value[fileName]
    removeFileFromUpload(index)
}

const removeUploaded = (id: string) => {
    removeUploadedFile(id)
}

const addLink = () => {
    formData.value.reference_links.push({ url: '', description: '' })
}

const removeLink = (index: number) => {
    formData.value.reference_links.splice(index, 1)
}

const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const handleSubmit = async () => {
    try {
        error.value = null
        isSubmitting.value = true

        if (!formData.value.revision_notes.trim()) {
            error.value = 'Revision notes are required'
            return
        }

        let allFileUrls = uploadedFiles.value.map(f => f.url)

        // Upload any pending files
        if (files.value.length > 0) {
            const uploadResults = await uploadFiles({
                folder: `revisions/advertisement-${props.advertisement?.id}`,
                makePublic: true
            })

            const newUrls = uploadResults
                .filter(r => r.success)
                .map(r => r.fileUrl)

            if (uploadResults.some(r => !r.success)) {
                error.value = 'Some files failed to upload'
                return
            }

            allFileUrls = [...allFileUrls, ...newUrls]
        }

        // Filter out empty reference links
        const validLinks = formData.value.reference_links.filter(link => link.url.trim())

        emit('submitted', {
            revision_notes: formData.value.revision_notes,
            file_urls: allFileUrls,
            file_descriptions: fileDescriptions.value,
            reference_links: validLinks
        })

        closeModal()
    } catch (err: any) {
        error.value = err.message || 'Failed to request revision'
    } finally {
        isSubmitting.value = false
    }
}

const closeModal = () => {
    if (!isSubmitting.value) {
        formData.value = {
            revision_notes: '',
            reference_links: []
        }
        fileDescriptions.value = {}
        error.value = null
        clearUploadedFromUI()
        emit('close')
    }
}
</script>