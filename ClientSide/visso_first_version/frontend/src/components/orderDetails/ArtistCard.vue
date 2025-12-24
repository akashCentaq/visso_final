<!-- ArtistCard.vue -->
<template>
    <div
        :class="[
            'rounded-2xl p-6 border',
            assignedArtistId
                ? 'bg-gradient-to-br from-emerald-50 to-teal-100 border-emerald-200'
                : 'bg-gray-100 border-gray-300'
        ]"
    >
        <div class="flex items-center gap-4">
            <div
                :class="[
                    'w-14 h-14 rounded-full flex items-center justify-center text-white text-2xl font-bold',
                    assignedArtistId ? 'bg-emerald-600' : 'bg-gray-400'
                ]"
            >
                {{ artistName?.[0] || '?' }}
            </div>
            <div>
                <p class="text-sm text-gray-600">Assigned Artist</p>
                <p class="font-bold text-gray-900">
                    Name : {{ artistName || 'Artist' }}
                </p>
                <p class="text-sm text-gray-700">
                    Email : {{ artistEmail || '—' }}
                </p>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
defineProps<{
    artistName?: string
    artistEmail?: string
    assignedArtistId?: number
}>()
</script>