<template>
  <div v-if="show" class="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
    <div class="flex items-center gap-2 text-sm text-blue-800">
      <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
      </svg>
      <span class="font-medium">Drag Mode Active:</span>
      <span>Drag orders between columns to update their status</span>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  show: boolean
}

defineProps<Props>()
</script>