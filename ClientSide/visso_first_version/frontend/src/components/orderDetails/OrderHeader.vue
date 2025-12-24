<!-- OrderHeader.vue -->
<template>
    <div class="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-gray-100">
        <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div>
                <h1 class="text-4xl font-bold text-gray-900 flex items-center gap-3">
                    Order #{{ order.order_number }}
                    <span class="text-2xl text-gray-500">#{{ order.id }}</span>
                </h1>
                <p class="text-gray-600 mt-2">
                    Created on {{ formatDate(order.created_at) }}
                    <span v-if="order.deadline" class="text-red-600 font-medium">
                        • Deadline: {{ formatDate(order.deadline) }}
                    </span>
                </p>
            </div>

            <div class="flex flex-wrap gap-3">
                <StatusBadge :status="order.status" />
                <PriorityBadge :priority="order.priority" />
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { Order } from '@/services/order.service'
import StatusBadge from './StatusBadge.vue'
import PriorityBadge from './PriorityBadge.vue'
import { formatDate } from '@/utils/formatters'

defineProps<{
    order: Order
}>()
</script>