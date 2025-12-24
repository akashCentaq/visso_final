<template>
  <div class="flex items-center justify-between mb-8">
    <h1 class="text-3xl font-bold text-gray-900 ml-4">My Orders</h1>
    <div class="flex items-center gap-4">
      <!-- Drag Mode Toggle -->
      <DragModeToggle 
        :enabled="dragModeEnabled" 
        @toggle="$emit('toggle-drag-mode')"
      />
      
      <!-- Refresh Button -->
      <button 
        @click="$emit('refresh')" 
        class="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
        :disabled="isLoading"
      >
        <svg 
          class="w-4 h-4" 
          :class="{ 'animate-spin': isLoading }" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            stroke-linecap="round" 
            stroke-linejoin="round" 
            stroke-width="2" 
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
          />
        </svg>
        Refresh
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import DragModeToggle from './DragModeToggle.vue'

interface Props {
  dragModeEnabled: boolean
  isLoading: boolean
}

interface Emits {
  (e: 'toggle-drag-mode'): void
  (e: 'refresh'): void
}

defineProps<Props>()
defineEmits<Emits>()
</script>