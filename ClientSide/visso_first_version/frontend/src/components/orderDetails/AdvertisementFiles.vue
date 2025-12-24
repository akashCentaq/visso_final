<!-- AdvertisementFiles.vue -->
<template>
    <div class="border-t pt-4">
        <h5 class="text-sm font-semibold text-gray-700 mb-3">
            Files ({{ files.length }})
        </h5>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div
                v-for="file in files"
                :key="file.id"
                class="relative group"
            >
                <div
                    :class="[
                        'border-2 rounded-lg overflow-hidden',
                        file.is_primary ? 'border-indigo-500' : 'border-gray-200'
                    ]"
                >
                    <img
                        :src="file.thumbnail_url || file.storage_url"
                        :alt="file.file_name"
                        class="w-full h-24 object-cover cursor-pointer hover:opacity-75 transition"
                        @click="openFile(file.storage_url)"
                    />
                </div>
                <span
                    v-if="file.is_primary"
                    class="absolute top-1 right-1 bg-indigo-600 text-white text-xs px-2 py-0.5 rounded"
                >
                    Primary
                </span>
                <p class="text-xs text-gray-600 mt-1 truncate">{{ file.file_name }}</p>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { AdvertisementFile } from '@/services/advertisement.service'

defineProps<{
    files: AdvertisementFile[]
}>()

const openFile = (url: string) => {
    window.open(url, '_blank')
}
</script>