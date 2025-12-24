<!-- FilesList.vue -->
<template>
    <div class="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
        <div class="px-8 py-6 border-b border-gray-200 flex items-center justify-between">
            <h3 class="text-xl font-bold text-gray-900">
                Reference Files ({{ files.length }})
            </h3>

            <button
                v-if="files.length"
                @click="downloadAllFiles"
                class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
                Download All
            </button>
        </div>
        <div class="p-6">
            <div v-if="files.length === 0" class="text-center py-10 text-gray-500">
                No files uploaded
            </div>
            <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                <FileCard 
                    v-for="file in files" 
                    :key="file.id" 
                    :file="file"
                    @preview="$emit('preview', $event)"
                />
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import JSZip from "jszip"
import { saveAs } from "file-saver"
import FileCard from './FileCard.vue'

const props = defineProps<{
    files: any[]
    orderNumber: string
}>()

defineEmits<{
    preview: [url: string]
}>()

const downloadAllFiles = async () => {
    if (!props.files.length) return

    const zip = new JSZip()

    try {
        for (const file of props.files) {
            const response = await fetch(file.storage_url)
            const blob = await response.blob()
            zip.file(file.file_name, blob)
        }

        const zipContent = await zip.generateAsync({ type: "blob" })
        saveAs(zipContent, `Order-${props.orderNumber}-files.zip`)
    } catch (error) {
        console.error("Failed to download all files:", error)
    }
}
</script>