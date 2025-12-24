<!-- CreateAdvertisementModal.vue -->
<template>
    <div
        v-if="isOpen"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        @click.self="closeModal"
    >
        <div class="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div class="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 flex items-center justify-between">
                <h2 class="text-2xl font-bold text-gray-900">Create New Advertisement</h2>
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

                <FileUploadZone
                    :files="files"
                    :uploaded-files="uploadedFiles"
                    :is-uploading="isUploading"
                    :upload-progress="uploadProgress"
                    @add-files="addFiles"
                    @remove-file="removeFile"
                    @remove-uploaded="removeUploaded"
                />

                <div class="flex items-center justify-end gap-4 pt-6 border-t">
                    <button
                        @click="closeModal"
                        :disabled="isSubmitting"
                        class="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                    >
                        Cancel
                    </button>
                    <button
                        @click="handleUploadAndCreate"
                        :disabled="!canSubmit"
                        class="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        <span v-if="isSubmitting" class="animate-spin">⏳</span>
                        {{ isSubmitting ? 'Creating...' : 'Create Advertisement' }}
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useFileUpload } from '@/composables/useFileUpload'
import AdvertisementForm from './AdvertisementForm.vue'
import FileUploadZone from './FileUploadZone.vue'

const props = defineProps<{
    isOpen: boolean
    orderId: number
}>()

const emit = defineEmits<{
    close: []
    created: [fileUrls: string[]]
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

const error = ref<string | null>(null)
const isSubmitting = ref(false)

const canSubmit = computed(() => 
    (files.value.length > 0 || uploadedFiles.value.length > 0) && 
    !isUploading.value && 
    !isSubmitting.value
)

const handleUploadAndCreate = async () => {
    try {
        error.value = null
        isSubmitting.value = true

        let allFileUrls = uploadedFiles.value.map(f => f.url)

        if (files.value.length > 0) {
            const uploadResults = await uploadFiles({
                folder: `advertisements/order-${props.orderId}`,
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
            error.value = 'Please upload at least one file'
            return
        }

        emit('created', allFileUrls)
        closeModal()
    } catch (err: any) {
        error.value = err.message || 'Failed to create advertisement'
    } finally {
        isSubmitting.value = false
    }
}

const closeModal = () => {
    if (!isSubmitting.value) {
        formData.value = { title: '', description: '' }
        error.value = null
        clearUploadedFromUI()
        emit('close')
    }
}
</script>