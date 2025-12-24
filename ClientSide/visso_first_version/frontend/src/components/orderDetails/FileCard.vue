<!-- FileCard.vue -->
<template>
    <div class="group relative bg-gray-50 rounded-xl overflow-hidden border-2 border-dashed border-gray-300 hover:border-indigo-400 transition-all">
        <div class="cursor-pointer" @click="$emit('preview', file.storage_url)">
            <img
                :src="file.storage_url"
                :alt="file.file_name"
                class="w-full h-40 object-cover group-hover:scale-105 transition-transform"
            />
            <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-end">
                <p class="text-white p-3 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    Click to enlarge
                </p>
            </div>
        </div>
        <div class="p-3 bg-white flex items-center justify-between gap-2">
            <p class="text-xs text-gray-600 truncate flex-1">{{ file.file_name }}</p>
            <button
                @click.stop="downloadFile"
                class="flex-shrink-0 p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-600 hover:text-indigo-700 transition-colors"
                title="Download file"
            >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
                </svg>
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
const props = defineProps<{
    file: {
        id: number
        storage_url: string
        file_name: string
    }
}>()

defineEmits<{
    preview: [url: string]
}>()

const downloadFile = async () => {
    try {
        const response = await fetch(props.file.storage_url)
        const blob = await response.blob()
        const blobUrl = window.URL.createObjectURL(blob)
        
        const link = document.createElement('a')
        link.href = blobUrl
        link.download = props.file.file_name
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        
        window.URL.revokeObjectURL(blobUrl)
    } catch (error) {
        console.error('Download failed:', error)
    }
}
</script>

<style scoped>
.group:hover .group-hover\:scale-105 {
    transform: scale(1.05);
}
</style>