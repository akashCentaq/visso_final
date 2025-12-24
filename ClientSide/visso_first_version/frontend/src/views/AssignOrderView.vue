<template>
    <div class="p-5 w-full">
        <h1 class="text-3xl font-bold text-gray-800 mb-5">Assign Order</h1>
        <p class="mb-5 text-gray-600">Welcome to the Assign Order page.</p>
        
        <div class="overflow-x-auto bg-white shadow-md rounded-lg">
            <table class="w-full">
                <thead>
                    <tr class="bg-gray-100 border-b">
                        <th class="px-4 py-3 text-left font-semibold text-gray-700">Order Number</th>
                        <th class="px-4 py-3 text-left font-semibold text-gray-700">Title</th>
                        <th class="px-4 py-3 text-left font-semibold text-gray-700">Client Name</th>
                        <th class="px-4 py-3 text-left font-semibold text-gray-700">Priority</th>
                        <th class="px-4 py-3 text-left font-semibold text-gray-700">Created Date</th>
                        <th class="px-4 py-3 text-left font-semibold text-gray-700">Status</th>
                        <th class="px-4 py-3 text-left font-semibold text-gray-700">Action</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="order in unassignedOrders" :key="order.id" class="border-b hover:bg-gray-50">
                        <td class="px-4 py-3">{{ order.order_number }}</td>
                        <td class="px-4 py-3">{{ order.title }}</td>
                        <td class="px-4 py-3">{{ order.client_name }}</td>
                        <td class="px-4 py-3">
                            <span :class="getPriorityClass(order.priority)" class="px-3 py-1 rounded-full text-xs font-medium capitalize">
                                {{ order.priority }}
                            </span>
                        </td>
                        <td class="px-4 py-3">{{ formatDate(order.created_at) }}</td>
                        <td class="px-4 py-3">
                            <span class="bg-yellow-400 text-black px-3 py-1 rounded-full text-xs font-medium capitalize">
                                {{ order.status }}
                            </span>
                        </td>
                        <td class="px-4 py-3">
                            <button 
                            @click="openAssignDialog(order)" 
                            :disabled="isLoading"
                            class="bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white px-4 py-2 rounded transition duration-200"
                            >
                            {{ isLoading ? 'Loading...' : 'Assign Artist' }}
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <!-- Assignment Dialog -->
        <div v-if="showDialog" class="fixed inset-0 backdrop-blur-md bg-white/30 flex items-center justify-center z-50" @click="closeDialog">
            <div class="bg-white border-2 rounded-lg p-8 w-full max-w-2xl mx-4 flex flex-col max-h-[85vh]" @click.stop>
                <h2 class="text-2xl font-bold text-gray-800 mb-4">Select Artist for Order {{ selectedOrder?.order_number }}</h2>
                
                <!-- Search Bar -->
                <div class="mb-4">
                    <input 
                        v-model="searchQuery"
                        type="text" 
                        placeholder="Search artists by name or specialty..."
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                </div>

                <!-- Scrollable Artist List -->
                <div class="flex-1 overflow-y-auto border border-gray-200 rounded-lg mb-4">
                    <div 
                        v-for="artist in filteredArtists" 
                        :key="artist.id"
                        class="p-4 border-b border-gray-200 last:border-b-0 cursor-pointer hover:bg-gray-50 hover:border-l-4 hover:border-l-green-500 transition duration-200"
                        @click="confirmAssignment(artist)"
                    >
                        <div class="flex justify-between items-center">
                            <div class="flex flex-col gap-1">
                                <strong class="text-lg text-gray-800">{{ artist.name }}</strong>
                                <span class="text-sm text-gray-600">{{ artist.specialty }}</span>
                            </div>
                            <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                            </svg>
                        </div>
                    </div>
                    <div v-if="filteredArtists.length === 0" class="p-8 text-center text-gray-500">
                        No artists found matching your search.
                    </div>
                </div>

                <button 
                    @click="closeDialog" 
                    class="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded transition duration-200 w-full"
                >
                    Cancel
                </button>
            </div>
        </div>

        <!-- Confirmation Dialog -->
        <div v-if="showConfirmation" class="fixed inset-0 backdrop-blur-md bg-white/30 flex items-center justify-center z-50" @click="closeConfirmation">
            <div class="bg-white border-2 rounded-lg p-8 min-w-[400px] text-center" @click.stop>
                <h2 class="text-2xl font-bold text-gray-800 mb-4">Confirm Assignment</h2>
                <p class="text-gray-600 mb-6">
                    Are you sure you want to assign Order {{ selectedOrder?.order_number }} to {{ selectedArtist?.name }}?
                </p>
                <div class="flex gap-3 justify-center">
                    <button 
                        @click="assignOrder" 
                        class="bg-green-500 hover:bg-green-600 text-white px-5 py-2 rounded transition duration-200"
                    >
                        Confirm
                    </button>
                    <button 
                        @click="closeConfirmation" 
                        class="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded transition duration-200"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { orderService } from '@/services/order.service'
import { userService } from '@/services/user.service'
import type { Order } from '@/services/order.service'

interface Artist {
  id: number
  name: string
  specialty: string
}

const unassignedOrders = ref<Order[]>([])
const artists = ref<Artist[]>([])  // You need to fetch this too – see note below
const isLoading = ref(false)
const error = ref<string | null>(null)

const showDialog = ref(false)
const showConfirmation = ref(false)
const selectedOrder = ref<Order | null>(null)
const selectedArtist = ref<Artist | null>(null)
const searchQuery = ref('')

// Fetch unassigned orders + artists on mount
onMounted(async () => {
  await loadUnassignedOrders()
  await loadArtists()  // implement this or hardcode if artists are static
})

// Load only pending (unassigned) orders
const loadUnassignedOrders = async () => {
  try {
    isLoading.value = true
    const response = await orderService.getOrders()
    unassignedOrders.value = response.orders.filter(
      o => o.status === 'pending' && o.assigned_artist_id === null
    )
  } catch (err: any) {
    error.value = err.message || 'Failed to load orders'
  } finally {
    isLoading.value = false
  }
}
// Replace this with real endpoint or keep mock if no API yet
const loadArtists = async () => {
    try {
        const response = await userService.getUsersByRole('artist')
        artists.value = response.users.map(user => ({
            id: user.id,
            name: user.full_name,
            specialty: user.email,
        }))
    } catch (err: any) {
        console.error('Failed to load artists:', err)
        error.value = err.message || 'Failed to load artists'
    }
}

const filteredArtists = computed(() => {
  if (!searchQuery.value) return artists.value
  const q = searchQuery.value.toLowerCase()
  return artists.value.filter(a =>
    a.name.toLowerCase().includes(q) || a.specialty.toLowerCase().includes(q)
  )
})

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const getPriorityClass = (priority: string) => {
  const map: Record<string, string> = {
    low: 'bg-blue-400 text-white',
    medium: 'bg-yellow-400 text-black',
    high: 'bg-red-400 text-white',
    urgent: 'bg-red-600 text-white'
  }
  return map[priority] || 'bg-gray-400 text-white'
}

const openAssignDialog = (order: Order) => {
  selectedOrder.value = order
  searchQuery.value = ''
  showDialog.value = true
}

const closeDialog = () => {
  showDialog.value = false
  selectedOrder.value = null
  searchQuery.value = ''
}

const confirmAssignment = (artist: Artist) => {
  selectedArtist.value = artist
  showDialog.value = false
  showConfirmation.value = true
}

const closeConfirmation = () => {
  showConfirmation.value = false
  selectedArtist.value = null
}

// REAL ASSIGNMENT WITH BACKEND
const assignOrder = async () => {
    if (!selectedOrder.value || !selectedArtist.value) return

    try {
        isLoading.value = true
        const updatedOrder = await orderService.assignArtist(
            selectedOrder.value.id,
            selectedArtist.value.id
        )

        // Remove from local list
        unassignedOrders.value = unassignedOrders.value.filter(
            o => o.id !== selectedOrder.value?.id
        )

        showToast(`Order ${updatedOrder.order_number} assigned to ${selectedArtist.value.name}!`, 'success')
    } catch (err: any) {
        showToast('Assignment failed: ' + (err.message || 'Unknown error'), 'error')
    } finally {
        isLoading.value = false
        closeConfirmation()
        selectedOrder.value = null
        selectedArtist.value = null
    }
}

// Toast system
const toasts = ref<Array<{ id: number; message: string; type: 'success' | 'error' }>>([])
let toastId = 0

const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = toastId++
    toasts.value.push({ id, message, type })
    setTimeout(() => {
        toasts.value = toasts.value.filter(t => t.id !== id)
    }, 3000)
}
</script>