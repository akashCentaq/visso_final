<template>
  <div 
    :draggable="dragModeEnabled"
    @dragstart="handleDragStart"
    @dragend="$emit('dragend')"
    @click="!dragModeEnabled && $emit('select', order)"
    :class="[
      'bg-gray-50 rounded-lg p-4 transition-all',
      dragModeEnabled ? 'cursor-move hover:shadow-lg hover:scale-105' : 'cursor-pointer hover:shadow-md',
      isDragging ? 'opacity-50 scale-95' : ''
    ]"
  >
    <!-- Drag Handle -->
    <div v-if="dragModeEnabled" class="flex items-center justify-center mb-2 text-gray-400">
      <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path d="M7 2a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0zM17 10a2 2 0 11-4 0 2 2 0 014 0zM7 18a2 2 0 11-4 0 2 2 0 014 0zM17 18a2 2 0 11-4 0 2 2 0 014 0zM17 2a2 2 0 11-4 0 2 2 0 014 0z"/>
      </svg>
    </div>

    <!-- Order Header -->
    <div class="flex justify-between items-start mb-2">
      <span class="text-sm font-semibold text-gray-900">{{ order.order_number }}</span>
      <span v-if="showStatusBadge" class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
        <svg class="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
        </svg>
        Done
      </span>
      <span v-else :class="getPriorityClass(order.priority)" class="text-xs px-2 py-1 rounded">
        {{ order.priority }}
      </span>
    </div>

    <!-- Order Content -->
    <p class="text-sm font-medium text-gray-800 mb-1 line-clamp-2">{{ order.title }}</p>
    <p class="text-xs text-gray-500 mb-1">Client: {{ order.client_name }}</p>
    
    <!-- Artist Info -->
    <p v-if="order.artist_name" :class="getArtistClass(order.status)" class="text-xs mb-2">
      Artist: {{ order.artist_name }}
    </p>

    <!-- Footer -->
    <div class="flex justify-between items-end mt-4 pt-3 border-t border-gray-200">
      <span class="text-xs text-gray-500">
        {{ order.status === 'completed' ? 'Completed' : 'Created' }}: {{ formatDate(order.created_at) }}
      </span>

      <!-- New Details Button -->
      <button
        @click.stop="goToDetails"
        class="text-xs font-medium text-blue-600 hover:text-blue-800 underline"
      >
        View Details →
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Order } from '@/services/order.service'

interface Props {
  order: Order
  dragModeEnabled: boolean
  isDragging: boolean
}

interface Emits {
  (e: 'dragstart', event: DragEvent, order: Order): void
  (e: 'dragend'): void
  (e: 'select', order: Order): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const goToDetails = () => {
  router.push({ name: 'order-detail', params: { id: props.order.id } })
}

// Don't forget to import useRouter
import { useRouter } from 'vue-router'
const router = useRouter()

const showStatusBadge = computed(() => props.order.status === 'completed')

const handleDragStart = (event: DragEvent) => {
  if (!props.dragModeEnabled) return
  emit('dragstart', event, props.order)
}

const formatDate = (date: string | null) => {
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  })
}

const getPriorityClass = (priority: string) => {
  const classes = {
    'low': 'bg-gray-100 text-gray-600',
    'medium': 'bg-blue-100 text-blue-600',
    'high': 'bg-orange-100 text-orange-600',
    'urgent': 'bg-red-100 text-red-600'
  }
  return classes[priority as keyof typeof classes] || classes.medium
}

const getArtistClass = (status: string) => {
  return status === 'completed' ? 'text-green-600' : 'text-blue-600'
}
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>