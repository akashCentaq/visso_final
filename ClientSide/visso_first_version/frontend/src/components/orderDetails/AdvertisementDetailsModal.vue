<!-- AdvertisementDetailsModal.vue -->
<template>
    <div
        v-if="isOpen && advertisement"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        @click.self="closeModal"
    >
        <div class="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
            <!-- Header -->
            <div class="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 flex items-center justify-between z-10">
                <div class="flex items-center gap-4">
                    <div
                        :class="[
                            'w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl',
                            getVersionBadgeClass()
                        ]"
                    >
                        v{{ advertisement.version_number }}
                    </div>
                    <div>
                        <h2 class="text-2xl font-bold text-gray-900">
                            {{ advertisement.title || `Version ${advertisement.version_number}` }}
                        </h2>
                        <p class="text-sm text-gray-600">
                            by {{ advertisement.artist_name || 'Artist' }}
                        </p>
                    </div>
                </div>
                <button
                    @click="closeModal"
                    class="text-gray-400 hover:text-gray-600 text-3xl font-light"
                >
                    ×
                </button>
            </div>

            <!-- Content -->
            <div class="p-8 space-y-8">
                <!-- Status & Badges -->
                <div class="flex flex-wrap items-center gap-3">
                    <div :class="[
                        'px-4 py-2 rounded-full text-sm font-semibold',
                        getStatusClass()
                    ]">
                        {{ formatStatus(advertisement.status) }}
                    </div>
                    <div
                        v-if="advertisement.is_final"
                        class="px-4 py-2 bg-green-100 text-green-800 text-sm font-bold rounded-full"
                    >
                        ✓ FINAL VERSION
                    </div>
                </div>

                <!-- Description -->
                <div v-if="advertisement.description" class="space-y-2">
                    <h3 class="text-lg font-semibold text-gray-900">Description</h3>
                    <p class="text-gray-700 leading-relaxed">{{ advertisement.description }}</p>
                </div>

                <!-- Advertisement Files -->
                <div v-if="advertisement.files.length > 0" class="space-y-4">
                    <h3 class="text-lg font-semibold text-gray-900">
                        Files ({{ advertisement.files.length }})
                    </h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div
                            v-for="file in advertisement.files"
                            :key="file.id"
                            class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                        >
                            <div class="flex items-start gap-3">
                                <div class="flex-shrink-0">
                                    <img
                                        v-if="isImageFile(file.file_type)"
                                        :src="file.thumbnail_url || file.storage_url"
                                        :alt="file.file_name"
                                        class="w-20 h-20 object-cover rounded"
                                    />
                                    <div
                                        v-else
                                        class="w-20 h-20 bg-gray-100 rounded flex items-center justify-center"
                                    >
                                        <svg class="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                        </svg>
                                    </div>
                                </div>
                                <div class="flex-1 min-w-0">
                                    <div class="flex items-center gap-2 mb-1">
                                        <p class="text-sm font-medium text-gray-900 truncate">
                                            {{ file.file_name }}
                                        </p>
                                        <span
                                            v-if="file.is_primary"
                                            class="px-2 py-0.5 bg-indigo-100 text-indigo-800 text-xs font-semibold rounded"
                                        >
                                            Primary
                                        </span>
                                    </div>
                                    <p class="text-xs text-gray-500">
                                        {{ file.file_type?.toUpperCase() || 'FILE' }} • {{ formatFileSize(file.file_size) }}
                                    </p>
                                    <a
                                        :href="file.storage_url"
                                        target="_blank"
                                        class="text-xs text-indigo-600 hover:text-indigo-700 font-medium mt-2 inline-block"
                                    >
                                        View File →
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Revision Requests -->
                <div v-if="advertisement.revision_requests.length > 0" class="space-y-4">
                    <h3 class="text-lg font-semibold text-gray-900">
                        Revision History ({{ advertisement.revision_requests.length }})
                    </h3>
                    <div class="space-y-3">
                        <div
                            v-for="revision in advertisement.revision_requests"
                            :key="revision.id"
                            class="bg-orange-50 border border-orange-200 rounded-lg p-4"
                        >
                            <div class="flex items-start justify-between mb-2">
                                <div class="flex items-center gap-2">
                                    <span class="text-sm font-semibold text-orange-900">
                                        Revision Request
                                    </span>
                                    <span class="text-xs text-orange-600">
                                        by {{ revision.requested_by }}
                                    </span>
                                </div>
                                <span class="text-xs text-gray-500">
                                    {{ formatDate(revision.created_at) }}
                                </span>
                            </div>
                            <p class="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                                {{ revision.notes }}
                            </p>
                        </div>
                    </div>
                </div>

                <!-- Metadata -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t">
                    <div class="space-y-3">
                        <h3 class="text-sm font-semibold text-gray-900 uppercase tracking-wide">
                            Details
                        </h3>
                        <div class="space-y-2 text-sm">
                            <div class="flex justify-between">
                                <span class="text-gray-600">Version Number:</span>
                                <span class="font-medium text-gray-900">{{ advertisement.version_number }}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-gray-600">Order ID:</span>
                                <span class="font-medium text-gray-900">#{{ advertisement.order_id }}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-gray-600">Artist:</span>
                                <span class="font-medium text-gray-900">{{ advertisement.artist_name || 'N/A' }}</span>
                            </div>
                        </div>
                    </div>

                    <div class="space-y-3">
                        <h3 class="text-sm font-semibold text-gray-900 uppercase tracking-wide">
                            Timeline
                        </h3>
                        <div class="space-y-2 text-sm">
                            <div class="flex justify-between">
                                <span class="text-gray-600">Created:</span>
                                <span class="font-medium text-gray-900">{{ formatDate(advertisement.created_at) }}</span>
                            </div>
                            <div v-if="advertisement.submitted_at" class="flex justify-between">
                                <span class="text-gray-600">Submitted:</span>
                                <span class="font-medium text-gray-900">{{ formatDate(advertisement.submitted_at) }}</span>
                            </div>
                            <div v-if="advertisement.approved_at" class="flex justify-between">
                                <span class="text-gray-600">Approved:</span>
                                <span class="font-medium text-gray-900">{{ formatDate(advertisement.approved_at) }}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-gray-600">Last Updated:</span>
                                <span class="font-medium text-gray-900">{{ formatDate(advertisement.updated_at) }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Footer Actions -->
            <div class="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-8 py-4 flex justify-end">
                <button
                    @click="closeModal"
                    class="px-6 py-2.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                >
                    Close
                </button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { Advertisement } from '@/services/advertisement.service'

const props = defineProps<{
    isOpen: boolean
    advertisement: Advertisement | null
}>()

const emit = defineEmits<{
    close: []
}>()

const closeModal = () => {
    emit('close')
}

const getVersionBadgeClass = () => {
    if (!props.advertisement) return 'bg-gray-600'
    if (props.advertisement.is_final) return 'bg-green-600'
    if (props.advertisement.status === 'approved') return 'bg-emerald-600'
    if (props.advertisement.status === 'rejected') return 'bg-red-600'
    if (props.advertisement.status === 'revision_requested') return 'bg-orange-600'
    if (props.advertisement.status === 'submitted') return 'bg-blue-600'
    return 'bg-gray-600'
}

const getStatusClass = () => {
    if (!props.advertisement) return ''
    const status = props.advertisement.status
    const classes = {
        'draft': 'bg-gray-100 text-gray-800',
        'submitted': 'bg-blue-100 text-blue-800',
        'revision_requested': 'bg-orange-100 text-orange-800',
        'approved': 'bg-emerald-100 text-emerald-800',
        'rejected': 'bg-red-100 text-red-800'
    }
    return classes[status] || 'bg-gray-100 text-gray-800'
}

const formatStatus = (status: string) => {
    const statusMap: Record<string, string> = {
        'draft': 'Draft',
        'submitted': 'Submitted',
        'revision_requested': 'Revision Requested',
        'approved': 'Approved',
        'rejected': 'Rejected'
    }
    return statusMap[status] || status
}

const isImageFile = (fileType?: string) => {
    if (!fileType) return false
    return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(fileType.toLowerCase())
}

const formatFileSize = (bytes?: number): string => {
    if (!bytes) return 'Unknown size'
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(date)
}
</script>