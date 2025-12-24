<!-- EditAdvertisementModal.vue -->
<template>
    <div
        v-if="isOpen"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        @click.self="closeModal"
    >
        <div class="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div class="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 flex items-center justify-between">
                <h2 class="text-2xl font-bold text-gray-900">Edit Advertisement</h2>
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

                <AdvertisementForm
                    v-model:title="formData.title"
                    v-model:description="formData.description"
                />

                <div>
                    <h3 class="text-lg font-semibold text-gray-900 mb-4">Files</h3>
                    
                    <!-- Existing Files -->
                    <div v-if="existingFiles.length > 0" class="mb-4">
                        <h4 class="text-sm font-medium text-gray-700 mb-2">Current Files</h4>
                        <div class="space-y-2">
                            <div
                                v-for="(file, index) in existingFiles"
                                :key="index"
                                class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                            >
                                <div class="flex items-center gap-3">
                                    <span class="text-2xl">📄</span>
                                    <div>
                                        <p class="text-sm font-medium text-gray-900">{{ getFileName(file) }}</p>
                                        <a :href="file" target="_blank" class="text-xs text-indigo-600 hover:underline">
                                            View file
                                        </a>
                                    </div>
                                </div>
                                <button
                                    @click="removeExistingFile(index)"
                                    class="text-red-600 hover:text-red-700 text-sm font-medium"
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- New Files Upload -->
                    <FileUploadZone
                        :files="files"
                        :uploaded-files="uploadedFiles"
                        :is-uploading="isUploading"
                        :upload-progress="uploadProgress"
                        @add-files="addFiles"
                        @remove-file="removeFile"
                        @remove-uploaded="removeUploaded"
                    />
                </div>

                <div class="flex items-center justify-end gap-4 pt-6 border-t">
                    <button
                        @click="closeModal"
                        :disabled="isSubmitting"
                        class="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                    >
                        Cancel
                    </button>
                    <button
                        @click="handleSave"
                        :disabled="isSubmitting || isUploading"
                        class="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        <span v-if="isSubmitting" class="animate-spin">⏳</span>
                        {{ isSubmitting ? 'Saving...' : 'Save Changes' }}
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useFileUpload } from '@/composables/useFileUpload'
import type { Advertisement } from '@/services/advertisement.service'
import AdvertisementForm from './AdvertisementForm.vue'
import FileUploadZone from './FileUploadZone.vue'

const props = defineProps<{
    isOpen: boolean
    advertisement: Advertisement | null
}>()

const emit = defineEmits<{
    close: []
    updated: [data: { title: string; description: string; file_urls: string[] }]
}>()

const {
    files,
    uploadedFiles,
    isUploading,
    uploadProgress,
    error: uploadError,
    addFiles,
    removeFile,
    removeUploaded,
    uploadFiles,
    clearUploadedFromUI
} = useFileUpload()

const formData = ref({
    title: '',
    description: ''
})

const existingFiles = ref<string[]>([])
const error = ref<string | null>(null)
const isSubmitting = ref(false)

// Initialize form data when modal opens
watch(() => props.advertisement, (adv) => {
    if (adv) {
        formData.value.title = adv.title || ''
        formData.value.description = adv.description || ''
        existingFiles.value = adv.files.map(f => f.storage_url)
    }
}, { immediate: true })

const getFileName = (url: string) => {
    return url.split('/').pop() || 'File'
}

const removeExistingFile = (index: number) => {
    existingFiles.value.splice(index, 1)
}

const handleSave = async () => {
    try {
        error.value = null
        isSubmitting.value = true

        // Combine existing files with newly uploaded ones
        let allFileUrls = [...existingFiles.value, ...uploadedFiles.value.map(f => f.url)]

        // Upload any pending files
        if (files.value.length > 0) {
            const uploadResults = await uploadFiles({
                folder: `advertisements/order-${props.advertisement?.order_id}`,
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

        if (allFileUrls.length === 0) {
            error.value = 'Please keep at least one file'
            return
        }

        emit('updated', {
            title: formData.value.title,
            description: formData.value.description,
            file_urls: allFileUrls
        })
        
        closeModal()
    } catch (err: any) {
        error.value = err.message || 'Failed to update advertisement'
    } finally {
        isSubmitting.value = false
    }
}

const closeModal = () => {
    if (!isSubmitting.value) {
        formData.value = { title: '', description: '' }
        existingFiles.value = []
        error.value = null
        clearUploadedFromUI()
        emit('close')
    }
}
</script>
