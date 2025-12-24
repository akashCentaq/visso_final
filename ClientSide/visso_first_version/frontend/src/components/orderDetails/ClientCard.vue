<!-- ClientCard.vue -->
<template>
    <div class="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl p-6 border border-blue-200">
        <div class="flex items-center gap-4">
            <div class="w-14 h-14 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                {{ clientName?.[0] || 'C' }}
            </div>
            <div>
                <p class="text-sm text-gray-600">Client</p>
                <p class="font-bold text-gray-900">{{ clientName || 'Unknown Client' }}</p>
                <p class="text-sm text-gray-700">{{ clientEmail }}</p>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
defineProps<{
    clientName?: string
    clientEmail?: string
}>()
</script>