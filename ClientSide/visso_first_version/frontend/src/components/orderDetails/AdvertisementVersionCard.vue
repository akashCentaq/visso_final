<!-- AdvertisementVersionCard.vue -->
<template>
    <div
        :class="[
            'border-2 rounded-xl p-6 transition-all',
            getCardBorderClass()
        ]"
    >
        <div class="flex items-start justify-between mb-4">
            <div class="flex items-center gap-3">
                <div
                    :class="[
                        'w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg',
                        getVersionBadgeClass()
                    ]"
                >
                    v{{ advertisement.version_number }}
                </div>
                <div>
                    <h4 class="font-bold text-gray-900">
                        {{ advertisement.title || `Version ${advertisement.version_number}` }}
                    </h4>
                    <p class="text-sm text-gray-600">
                        by {{ advertisement.artist_name || 'Artist' }}
                    </p>
                </div>
            </div>

            <div class="flex items-center gap-2">
                <AdvertisementStatusBadge :status="advertisement.status" />
                <span
                    v-if="advertisement.is_final"
                    class="px-3 py-1 bg-green-100 text-green-800 text-xs font-bold rounded-full"
                >
                    FINAL
                </span>
            </div>
        </div>

        <p
            v-if="advertisement.description"
            class="text-gray-700 text-sm mb-4"
        >
            {{ advertisement.description }}
        </p>

        <AdvertisementMeta :advertisement="advertisement" />

        <AdvertisementFiles
            v-if="advertisement.files.length"
            :files="advertisement.files"
            class="mt-4"
        />

        <AdvertisementRevisions
            v-if="advertisement.revision_requests.length"
            :revisions="advertisement.revision_requests"
            class="mt-4"
        />

        <AdvertisementActions
            :advertisement="advertisement"
            :user-role="authStore?.user?.role"
            @view="$emit('view', advertisement.id)"
            @edit="$emit('edit', advertisement.id)"
            @submit="$emit('submit', advertisement.id)"
            @request-revision="$emit('request-revision', advertisement.id)"
            @approve="$emit('approve', advertisement.id)"
            @reject="$emit('reject', advertisement.id)"
            class="mt-4"
        />
    </div>
</template>

<script setup lang="ts">
import type { Advertisement } from '@/services/advertisement.service'
import AdvertisementStatusBadge from './AdvertisementStatusBadge.vue'
import AdvertisementMeta from './AdvertisementMeta.vue'
import AdvertisementFiles from './AdvertisementFiles.vue'
import AdvertisementRevisions from './AdvertisementRevisions.vue'
import AdvertisementActions from './AdvertisementActions.vue'
import { useAuthStore } from '@/stores/auth.store'


const authStore = useAuthStore()

const props = defineProps<{
    advertisement: Advertisement
    userRole?: string
}>()

defineEmits<{
    view: [id: number]
    edit: [id: number]
    submit: [id: number]
    'request-revision': [id: number]
    approve: [id: number]
    reject: [id: number]
}>()

const getCardBorderClass = () => {
    if (props.advertisement.is_final) return 'border-green-400 bg-green-50'
    if (props.advertisement.status === 'approved') return 'border-emerald-300 bg-emerald-50'
    if (props.advertisement.status === 'rejected') return 'border-red-300 bg-red-50'
    if (props.advertisement.status === 'revision_requested') return 'border-orange-300 bg-orange-50'
    if (props.advertisement.status === 'submitted') return 'border-blue-300 bg-blue-50'
    return 'border-gray-300 bg-white'
}

const getVersionBadgeClass = () => {
    if (props.advertisement.is_final) return 'bg-green-600'
    if (props.advertisement.status === 'approved') return 'bg-emerald-600'
    if (props.advertisement.status === 'rejected') return 'bg-red-600'
    if (props.advertisement.status === 'revision_requested') return 'bg-orange-600'
    if (props.advertisement.status === 'submitted') return 'bg-blue-600'
    return 'bg-gray-600'
}
</script>