<!-- ActivityTimeline.vue -->
<template>
    <div class="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
        <h3 class="text-lg font-bold text-gray-900 mb-5">Activity</h3>
        <ol class="relative border-l-2 border-indigo-200 ml-3">
            <li class="mb-6 ml-8">
                <div class="absolute -left-3 w-6 h-6 bg-indigo-600 rounded-full border-4 border-white"></div>
                <p class="text-sm font-medium text-gray-900">Order Created</p>
                <p class="text-xs text-gray-500">{{ formatDate(order.created_at) }}</p>
            </li>
            <li v-if="order.status !== 'pending'" class="mb-6 ml-8">
                <div class="absolute -left-3 w-6 h-6 bg-blue-600 rounded-full border-4 border-white"></div>
                <p class="text-sm font-medium text-gray-900">Work Started</p>
                <p class="text-xs text-gray-500">Status changed to In Progress</p>
            </li>
            <li v-if="order.completed_at" class="ml-8">
                <div class="absolute -left-3 w-6 h-6 bg-green-600 rounded-full border-4 border-white"></div>
                <p class="text-sm font-medium text-gray-900">Order Completed</p>
                <p class="text-xs text-gray-500">{{ formatDate(order.completed_at) }}</p>
            </li>
        </ol>
    </div>
</template>

<script setup lang="ts">
import type { Order } from '@/services/order.service'
import { formatDate } from '@/utils/formatters'

defineProps<{
    order: Order
}>()
</script>