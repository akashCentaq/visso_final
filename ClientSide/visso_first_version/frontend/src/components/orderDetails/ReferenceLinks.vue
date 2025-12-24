<!-- ReferenceLinks.vue -->
<template>
    <div class="bg-white rounded-2xl shadow-md p-8 border border-gray-100">
        <h3 class="text-xl font-bold text-gray-900 mb-4">Reference Links</h3>
        <ul class="space-y-3">
            <li v-for="(link, i) in links" :key="i">
                <a :href="link" target="_blank" class="text-indigo-600 hover:underline flex items-center gap-2">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                    {{ link.url }}
                </a>
            </li>
        </ul>
    </div>
</template>

<script setup lang="ts">
defineProps<{
    links: string[]
}>()
</script>