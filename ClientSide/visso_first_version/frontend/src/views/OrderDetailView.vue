<!-- OrderDetailsPage.vue -->
<template>
    <div v-if="loading" class="flex justify-center items-center h-screen">
        <div class="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600"></div>
    </div>

    <div v-else-if="!order" class="text-center py-20">
        <div class="text-6xl text-gray-300 mb-4">📦</div>
        <h2 class="text-2xl font-bold text-gray-700">Order Not Found</h2>
        <p class="text-gray-500 mt-2">The order you're looking for does not exist.</p>
    </div>

    <div v-else class="min-h-screen bg-gray-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <OrderHeader :order="order" />

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div class="lg:col-span-2 space-y-8">
                    <OrderInfo :order="order" />
                    <PeopleCards :order="order" />
                    <AdvertisementsCard
                        :advertisements="advertisements"
                        :is-loading="adsLoading"
                        :can-create-new="canCreateAdvertisement"
                        @create="handleCreateAdvertisement"
                        @view="handleViewAdvertisement"
                        @edit="handleEditAdvertisement"
                        @submit="handleSubmitAdvertisement"
                        @request-revision="openRevisionModal"
                        @approve="handleApproveAdvertisement"
                        @reject="handleRejectAdvertisement"
                    />
                    <FilesList :files="order.files" :orderNumber="order.order_number" />
                    <ReferenceLinks v-if="order.reference_links?.length" :links="order.reference_links" />
                </div>

                <div class="space-y-6">
                    <OrderStats :order="order" />
                    <ActivityTimeline :order="order" />
                </div>
            </div>
        </div>

        <ImagePreview :url="previewUrl" @close="closePreview" />
    </div>
    <CreateAdvertisementModal
        :is-open="showCreateModal"
        :order-id="order?.id || 0"
        @close="showCreateModal = false"
        @created="handleAdvertisementCreated"
    />

    <!-- Request Revision Modal -->
    <RequestRevisionModal
        :is-open="isRevisionModalOpen"
        :advertisement="selectedAdvertisement"
        @close="closeRevisionModal"
        @submitted="handleRevisionSubmitted"
    />

    <AdvertisementDetailsModal
        :is-open="isDetailsModalOpen"
        :advertisement="selectedAdvertisementForView"
        @close="closeDetailsModal"
    />

    <EditAdvertisementModal
        :is-open="isEditModalOpen"
        :advertisement="selectedAdvertisementForEdit"
        @close="closeEditModal"
        @updated="handleAdvertisementUpdated"
    />
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useOrder } from '@/composables/useOrder'
import { useRevision } from '@/composables/useRevision'
import { useAdvertisement } from '@/composables/useAdvertisement'
import type { Advertisement } from '@/services/advertisement.service'
import type { Order } from '@/services/order.service'
import AdvertisementsCard from '../components/orderDetails/AdvertisementsCard.vue'
import OrderHeader from '../components/orderDetails/OrderHeader.vue'
import OrderInfo from '../components/orderDetails/OrderInfo.vue'
import PeopleCards from '../components/orderDetails/PeopleCards.vue'
import FilesList from '../components/orderDetails/FilesList.vue'
import ReferenceLinks from '../components/orderDetails/ReferenceLinks.vue'
import OrderStats from '../components/orderDetails/OrderStats.vue'
import ActivityTimeline from '../components/orderDetails/ActivityTimeline.vue'
import ImagePreview from '../components/orderDetails/ImagePreview.vue'
import CreateAdvertisementModal from '../components/orderDetails/CreateAdvertisementModal.vue'
import RequestRevisionModal from '../components/orderDetails/RequestRevisionModal.vue'
import AdvertisementDetailsModal from '../components/orderDetails/AdvertisementDetailsModal.vue'
import EditAdvertisementModal from '../components/orderDetails/EditAdvertisementModal.vue'

const route = useRoute()
const { fetchOrderById } = useOrder()

const order = ref<Order | null>(null)
const loading = ref(true)
const previewUrl = ref<string | null>(null)
const showCreateModal = ref(false)
const isRevisionModalOpen = ref(false)
const selectedAdvertisement = ref<Advertisement | null>(null)
const { createRevision } = useRevision()
const isDetailsModalOpen = ref(false)
const selectedAdvertisementForView = ref<Advertisement | null>(null)
const isEditModalOpen = ref(false)
const selectedAdvertisementForEdit = ref<Advertisement | null>(null)

const {
    advertisements,
    isLoading: adsLoading,
    fetchAdvertisements,
    createAdvertisement,
    updateAdvertisement,
    submitAdvertisement,
    requestRevision,
    approveAdvertisement,
    rejectAdvertisement
} = useAdvertisement()

const canCreateAdvertisement = computed(() => 
    order.value?.status === 'in_progress'
)

const loadOrder = async () => {
    const id = route.params.id as string
    if (id) {
        try {
            order.value = await fetchOrderById(Number(id))
        } catch (err) {
            console.error('Failed to load order:', err)
        }
    }
    loading.value = false
}

onMounted(async () => {
    await loadOrder()
    if (order.value) {
        await fetchAdvertisements(order.value.id)
    }
})

const closePreview = () => {
    previewUrl.value = null
}

const handleCreateAdvertisement = () => {
    showCreateModal.value = true
}

const handleAdvertisementCreated = async (fileUrls: string[]) => {
    if (!order.value) return
    
    const result = await createAdvertisement(order.value.id, {
        file_urls: fileUrls
    })
    
    if (result) {
        showCreateModal.value = false
        await Promise.all([
            fetchOrderById(order.value.id),        // This updates order.status, etc.
            fetchAdvertisements(order.value.id)    // This updates the ads list
        ])
        
        // Update local ref
        order.value = await fetchOrderById(order.value.id)
    }
}

const handleViewAdvertisement = (id: number) => {
    const adv = advertisements.value.find(a => a.id === id)
    if (adv) {
        selectedAdvertisementForView.value = adv
        isDetailsModalOpen.value = true
    }
}

const closeDetailsModal = () => {
    isDetailsModalOpen.value = false
    selectedAdvertisementForView.value = null
}

const handleEditAdvertisement = (id: number) => {
    const adv = advertisements.value.find(a => a.id === id)
    if (adv) {
        selectedAdvertisementForEdit.value = adv
        isEditModalOpen.value = true
    }
}

const closeEditModal = () => {
    isEditModalOpen.value = false
    selectedAdvertisementForEdit.value = null
}

const handleAdvertisementUpdated = async (data: { title: string; description: string; file_urls: string[] }) => {
    if (!selectedAdvertisementForEdit.value || !order.value) return
    
    await updateAdvertisement(selectedAdvertisementForEdit.value.id, data)
    await fetchAdvertisements(order.value.id)
    closeEditModal()
}

const handleSubmitAdvertisement = async (id: number) => {
    await submitAdvertisement(id)
}

const openRevisionModal = (advertisementId: number) => {
    const adv = advertisements.value.find(a => a.id === advertisementId)
    if (adv) {
        selectedAdvertisement.value = adv
        isRevisionModalOpen.value = true
    }
}

const closeRevisionModal = () => {
    isRevisionModalOpen.value = false
    selectedAdvertisement.value = null
}

const handleRevisionSubmitted = async (data: {
    revision_notes: string
    file_urls: string[]
    file_descriptions: Record<string, string>
    reference_links: Array<{ url: string; description?: string }>
}) => {
    if (!selectedAdvertisement.value || !order.value) return

    try {
        await createRevision(selectedAdvertisement.value.id, data)
        // REFETCH BOTH order and advertisements
        await Promise.all([
            fetchOrderById(order.value.id),        // Critical: updates status → 'revision_requested'
            fetchAdvertisements(order.value.id)    // Updates version history, files, etc.
        ])

        // Optional: update local order ref if needed elsewhere
        order.value = await fetchOrderById(order.value.id)
        
        closeRevisionModal()
    } catch (error) {
        console.error('Failed to request revision:', error)
    }
}

const handleApproveAdvertisement = async (id: number) => {
    await approveAdvertisement(id)
}

const handleRejectAdvertisement = async (id: number) => {
    await rejectAdvertisement(id)
}
</script>