<!-- ImagePreview.vue -->
<template>
    <div
        v-if="url"
        class="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4"
        @click="$emit('close')"
    >
        <div class="relative max-w-5xl w-full">
            <button
                @click.stop="$emit('close')"
                class="absolute -top-12 right-0 text-white hover:text-gray-300 text-5xl font-light"
            >
                ×
            </button>
            <img
                :src="url"
                alt="Full Preview"
                class="max-w-full max-h-screen mx-auto rounded-lg shadow-2xl"
            />
        </div>
    </div>
</template>

<script setup lang="ts">
defineProps<{
    url: string | null
}>()

defineEmits<{
    close: []
}>()
</script>