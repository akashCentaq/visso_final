<!-- PriorityBadge.vue -->
<template>
    <span
        :class="[
            'px-5 py-2.5 rounded-full text-sm font-semibold tracking-wider',
            getPriorityClass(priority)
        ]"
    >
        {{ (priority || 'medium').toUpperCase() }}
    </span>
</template>

<script setup lang="ts">
defineProps<{
    priority?: string
}>()

const getPriorityClass = (priority?: string) => {
    const map: Record<string, string> = {
        low: 'bg-gray-200 text-gray-800',
        medium: 'bg-blue-100 text-blue-800',
        high: 'bg-orange-100 text-orange-800',
        urgent: 'bg-red-100 text-red-800',
    }
    return map[(priority || 'medium').toLowerCase()]
}
</script>