<!-- StatusBadge.vue -->
<template>
    <span
        :class="[
            'px-5 py-2.5 rounded-full text-sm font-semibold tracking-wider',
            getStatusClass(status)
        ]"
    >
        {{ formatStatus(status) }}
    </span>
</template>

<script setup lang="ts">
defineProps<{
    status?: string
}>()

const formatStatus = (status?: string) => {
    if (!status) return 'Unknown'
    return status
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')
}

const getStatusClass = (status?: string) => {
    const map: Record<string, string> = {
        pending: 'bg-yellow-100 text-yellow-800',
        in_progress: 'bg-blue-100 text-blue-800',
        completed: 'bg-green-100 text-green-800',
        cancelled: 'bg-red-100 text-red-800',
    }
    return map[status || 'pending'] || 'bg-gray-100 text-gray-800'
}
</script>