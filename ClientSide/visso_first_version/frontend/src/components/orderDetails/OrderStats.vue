<!-- OrderStats.vue -->
<template>
    <div class="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
        <h3 class="text-lg font-bold text-gray-900 mb-5">Order Stats</h3>
        <div class="space-y-4">
            <div class="flex justify-between">
                <span class="text-gray-600">Current Version</span>
                <span class="font-bold text-indigo-600">v{{ order.current_version }}</span>
            </div>
            <div class="flex justify-between">
                <span class="text-gray-600">Revisions Made</span>
                <span class="font-bold">{{ order.revision_count }}</span>
            </div>
            <div class="flex justify-between">
                <span class="text-gray-600">Completed At</span>
                <span class="font-medium text-gray-500">
                    {{ order.completed_at ? formatDate(order.completed_at) : 'Not completed' }}
                </span>
            </div>
            <div class="flex justify-between">
                <span class="text-gray-600">Last Updated</span>
                <span class="text-sm text-gray-500">{{ formatDate(order.updated_at) }}</span>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { Order } from '@/services/order.service'
import { formatDate } from '@/utils/formatters'

defineProps<{
    order: Order
}>()
</script>