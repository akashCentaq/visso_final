<template>
  <div class="flex flex-col h-[calc(100vh-300px)]">
    <!-- Column Header -->
    <div class="flex items-center justify-between mb-4 px-4">
      <h2 class="text-xl font-bold text-gray-900 flex items-center">
        <span :class="`w-3 h-3 ${statusColor} rounded-full mr-3`"></span>
        {{ title }}
      </h2>
      <span :class="`${badgeColor} text-sm font-semibold px-3 py-1 rounded-full`">
        {{ orders.length }}
      </span>
    </div>

    <!-- Orders Container -->
    <div 
      @drop="handleDrop"
      @dragover.prevent
      @dragenter.prevent
      :class="[
        'flex-1 overflow-y-auto px-4 space-y-3 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 rounded-lg transition-colors',
        isDraggedOver ? dropZoneClass : ''
      ]"
    >
      <TransitionGroup name="list">
        <OrderCard
          v-for="order in orders" 
          :key="order.id"
          :order="order"
          :drag-mode-enabled="dragModeEnabled"
          :is-dragging="draggingOrder?.id === order.id"
          @dragstart="$emit('dragstart', $event, order)"
          @dragend="$emit('dragend')"
          @select="$emit('select-order', order)"
        />
      </TransitionGroup>
      
      <!-- Empty State -->
      <div v-if="orders.length === 0" class="text-center py-8 text-gray-400">
        <p class="text-sm">{{ emptyMessage }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import OrderCard from './OrderCard.vue'
import type { Order } from '@/services/order.service'

interface Props {
  title: string
  status: string
  orders: Order[]
  dragModeEnabled: boolean
  draggingOrder: Order | null
  draggedOver: string | null
  statusColor: string
  badgeColor: string
  dropZoneClass: string
  emptyMessage: string
}

interface Emits {
  (e: 'drop', event: DragEvent, status: string): void
  (e: 'dragstart', event: DragEvent, order: Order): void
  (e: 'dragend'): void
  (e: 'select-order', order: Order): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const isDraggedOver = computed(() => props.draggedOver === props.status)

const handleDrop = (event: DragEvent) => {
  emit('drop', event, props.status)
}
</script>

<style scoped>
/* Custom scrollbar styles */
.scrollbar-thin::-webkit-scrollbar {
  width: 6px;
}

.scrollbar-thin::-webkit-scrollbar-track {
  background: #f3f4f6;
  border-radius: 3px;
}

.scrollbar-thin::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 3px;
}

.scrollbar-thin::-webkit-scrollbar-thumb:hover {
  background: #9ca3af;
}

/* List transition animations */
.list-move,
.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}

.list-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

.list-leave-active {
  position: absolute;
  width: calc(100% - 2rem);
}
</style>