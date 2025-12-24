<!-- AdvertisementForm.vue -->
<template>
    <div class="space-y-6">
        <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">
                Title <span class="text-gray-400">(Optional)</span>
            </label>
            <input
                :value="title"
                @input="$emit('update:title', ($event.target as HTMLInputElement).value)"
                type="text"
                placeholder="Enter advertisement title"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            />
        </div>

        <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">
                Description <span class="text-gray-400">(Optional)</span>
            </label>
            <textarea
                :value="description"
                @input="$emit('update:description', ($event.target as HTMLTextAreaElement).value)"
                rows="4"
                placeholder="Describe this advertisement version..."
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition resize-none"
            ></textarea>
        </div>
    </div>
</template>

<script setup lang="ts">
defineProps<{
    title: string
    description: string
}>()

defineEmits<{
    'update:title': [value: string]
    'update:description': [value: string]
}>()
</script>