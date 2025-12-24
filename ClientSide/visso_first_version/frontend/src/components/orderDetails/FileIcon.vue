<!-- FileIcon.vue -->
<template>
    <div
        :class="[
            'w-12 h-12 rounded-lg flex items-center justify-center',
            getIconClass()
        ]"
    >
        <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path :d="getIconPath()" />
        </svg>
    </div>
</template>

<script setup lang="ts">
const props = defineProps<{
    type: string
}>()

const getIconClass = () => {
    if (props.type.startsWith('image/')) return 'bg-purple-100 text-purple-600'
    if (props.type.startsWith('video/')) return 'bg-pink-100 text-pink-600'
    if (props.type === 'application/pdf') return 'bg-red-100 text-red-600'
    if (props.type.includes('document') || props.type.includes('word')) return 'bg-blue-100 text-blue-600'
    if (props.type.includes('sheet') || props.type.includes('excel')) return 'bg-green-100 text-green-600'
    if (props.type.includes('presentation') || props.type.includes('powerpoint')) return 'bg-orange-100 text-orange-600'
    return 'bg-gray-100 text-gray-600'
}

const getIconPath = () => {
    if (props.type.startsWith('image/')) {
        return 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'
    }
    if (props.type.startsWith('video/')) {
        return 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z'
    }
    if (props.type === 'application/pdf') {
        return 'M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z'
    }
    return 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
}
</script>