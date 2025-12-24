<!-- AdvertisementsCard.vue -->
<template>
    <div class="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
        <div class="px-8 py-6 border-b border-gray-200 flex items-center justify-between">
            <h3 class="text-xl font-bold text-gray-900">
                Advertisements ({{ advertisements.length }})
            </h3>
            <button
                v-if="canCreateNew && (AuthStore.user?.role === 'artist' || AuthStore.user?.role === 'admin')"
                @click="$emit('create')"
                class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
                Create New
            </button>
        </div>
        
        <div class="p-6">
            <div v-if="isLoading" class="flex justify-center py-10">
                <div class="animate-spin rounded-full h-12 w-12 border-b-4 border-indigo-600"></div>
            </div>

            <div v-else-if="advertisements.length === 0" class="text-center py-10 text-gray-500">
                <div class="text-6xl text-gray-300 mb-4">📢</div>
                <p>No advertisements yet</p>
            </div>

            <div v-else class="space-y-4">
                <AdvertisementVersionCard
                    v-for="advertisement in sortedAdvertisements"
                    :key="advertisement.id"
                    :advertisement="advertisement"
                    @view="$emit('view', $event)"
                    @edit="$emit('edit', $event)"
                    @submit="$emit('submit', $event)"
                    @request-revision="$emit('request-revision', $event)"
                    @approve="$emit('approve', $event)"
                    @reject="$emit('reject', $event)"
                />
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Advertisement } from '@/services/advertisement.service'
import AdvertisementVersionCard from './AdvertisementVersionCard.vue'
import { useAuthStore } from '@/stores/auth.store';

const AuthStore = useAuthStore()

const props = defineProps<{
    advertisements: Advertisement[]
    isLoading?: boolean
    canCreateNew?: boolean
}>()

defineEmits<{
    create: []
    view: [id: number]
    edit: [id: number]
    submit: [id: number]
    'request-revision': [id: number]
    approve: [id: number]
    reject: [id: number]
}>()

const sortedAdvertisements = computed(() =>
    [...props.advertisements].sort((a, b) => b.version_number - a.version_number)
)
</script>