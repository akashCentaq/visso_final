<!-- PeopleCards.vue -->
<template>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ClientCard :clientName="order.client_name" :clientEmail="order.client_email" />
        <ArtistCard 
            :artistName="order.artist_name" 
            :artistEmail="order.artist_email"
            :assignedArtistId="order.assigned_artist_id"
        />
    </div>
</template>

<script setup lang="ts">
import type { Order } from '@/services/order.service'
import ClientCard from './ClientCard.vue'
import ArtistCard from './ArtistCard.vue'

defineProps<{
    order: Order
}>()
</script>