<!-- OrderInfo.vue -->
<template>
    <div class="bg-white rounded-2xl shadow-md p-8 border border-gray-100">
        <h2 class="text-2xl font-bold text-gray-900 mb-4">{{ order.title }}</h2>
        <p class="text-gray-700 leading-relaxed whitespace-pre-wrap">{{ order.description || 'No description provided.' }}</p>
    </div>
</template>

<script setup lang="ts">
import type { Order } from '@/services/order.service'

defineProps<{
    order: Order
}>()
</script>