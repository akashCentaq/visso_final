<!-- AdvertisementRevisions.vue -->
<template>
    <div class="border-t pt-4">
        <h5 class="text-sm font-semibold text-gray-700 mb-3">
            Revision Requests ({{ revisions.length }})
        </h5>
        <div class="space-y-2">
            <div
                v-for="revision in revisions"
                :key="revision.id"
                class="bg-orange-50 border border-orange-200 rounded-lg p-3"
            >
                <div class="flex items-start justify-between mb-2">
                    <span
                        :class="[
                            'text-xs font-semibold px-2 py-1 rounded',
                            revision.requested_by === 'client' 
                                ? 'bg-blue-100 text-blue-800' 
                                : 'bg-purple-100 text-purple-800'
                        ]"
                    >
                        {{ revision.requested_by === 'client' ? 'Client' : 'Admin' }}
                    </span>
                    <span class="text-xs text-gray-500">
                        {{ formatDate(revision.created_at) }}
                    </span>
                </div>
                <p class="text-sm text-gray-700">{{ revision.notes }}</p>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { RevisionRequest } from '@/services/advertisement.service'

defineProps<{
    revisions: RevisionRequest[]
}>()

const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })
}
</script>