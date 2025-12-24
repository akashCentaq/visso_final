<template>
  <div class="h-[calc(100vh-4rem)] bg-gray-50 overflow-hidden flex flex-col">
    <main class="flex-1 overflow-y-auto p-6">
      <div class="max-w-[1920px] mx-auto h-full">
      <!-- Header -->
      <div class="mb-6">
        <h1 class="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p class="text-gray-600 mt-1">Welcome back, {{ authStore.user?.name || 'User' }}</p>
      </div>

      <!-- Stats Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <!-- Total Orders -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Total Orders</p>
              <p class="text-3xl font-bold text-gray-900 mt-2">{{ orders.length }}</p>
            </div>
            <div class="bg-blue-100 rounded-full p-3">
              <svg class="h-8 w-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
          <div class="mt-4 flex items-center text-sm">
            <span class="text-gray-600">All time orders</span>
          </div>
        </div>

        <!-- Pending Orders -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Pending Orders</p>
              <p class="text-3xl font-bold text-gray-900 mt-2">{{ pendingOrders.length }}</p>
            </div>
            <div class="bg-yellow-100 rounded-full p-3">
              <svg class="h-8 w-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div class="mt-4 flex items-center text-sm">
            <span class="text-gray-600">Awaiting action</span>
          </div>
        </div>

        <!-- In Progress Orders -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">In Progress</p>
              <p class="text-3xl font-bold text-gray-900 mt-2">{{ inProgressOrders.length }}</p>
            </div>
            <div class="bg-green-100 rounded-full p-3">
              <svg class="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div class="mt-4 flex items-center text-sm">
            <span class="text-gray-600">Being worked on</span>
          </div>
        </div>

        <!-- Completed -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Completed</p>
              <p class="text-3xl font-bold text-gray-900 mt-2">{{ completedOrders.length }}</p>
            </div>
            <div class="bg-purple-100 rounded-full p-3">
              <svg class="h-8 w-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
          <div class="mt-4 flex items-center text-sm">
            <span class="text-gray-600">Finished orders</span>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="flex items-center justify-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>

      <!-- Error State -->
      <div
        v-if="error"
        class="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative"
        role="alert"
      >
        <span class="block sm:inline">{{ error }}</span>
        <button
          @click="error = null"
          class="absolute top-0 bottom-0 right-0 px-4 py-3"
        >
          <span class="text-xl">&times;</span>
        </button>
      </div>

      <!-- Main Content Grid -->
      <div v-if="!isLoading" class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <!-- Recent Orders -->
        <div class="lg:col-span-2 bg-white rounded-lg shadow">
          <div class="p-6 border-b border-gray-200">
            <div class="flex items-center justify-between">
              <h2 class="text-xl font-semibold text-gray-900">Recent Orders</h2>
              <Button variant="outline" size="sm" @click="router.push('/orders')">
                View All
              </Button>
            </div>
          </div>
          <div class="p-6 max-h-[550px] overflow-y-auto">
            <div v-if="recentOrders.length === 0" class="text-center py-12">
              <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 class="mt-2 text-sm font-medium text-gray-900">No orders yet</h3>
              <p class="mt-1 text-sm text-gray-500">Get started by creating a new order.</p>
              <div class="mt-6">
                <Button @click="router.push('/create-order')">
                  Create Order
                </Button>
              </div>
            </div>
            <div v-else class="space-y-4 pr-2">
              <div
                v-for="orderItem in recentOrders"
                :key="orderItem.id"
                class="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors cursor-pointer"
                @click="viewOrder(orderItem.id)"
              >
                <div class="flex items-start justify-between">
                  <div class="flex-1">
                    <div class="flex items-center gap-3">
                      <h3 class="font-medium text-gray-900">{{ orderItem.order_number }}</h3>
                      <span
                        :class="getStatusClass(orderItem.status)"
                        class="px-2 py-1 text-xs font-medium rounded-full"
                      >
                        {{ formatStatus(orderItem.status) }}
                      </span>
                    </div>
                    <p class="text-sm text-gray-600 mt-1">{{ orderItem.title }}</p>
                    <p v-if="orderItem.client_name" class="text-sm text-gray-500 mt-1">
                      Client: {{ orderItem.client_name }}
                    </p>
                    <p v-if="orderItem.artist_name" class="text-sm text-gray-500">
                      Artist: {{ orderItem.artist_name }}
                    </p>
                  </div>
                  <div class="text-right ml-4">
                    <p class="text-sm text-gray-500">{{ formatDate(orderItem.created_at) }}</p>
                    <span
                      v-if="orderItem.priority"
                      :class="getPriorityClass(orderItem.priority)"
                      class="inline-block mt-2 px-2 py-1 text-xs font-medium rounded"
                    >
                      {{ orderItem.priority }}
                    </span>
                    <p v-if="orderItem.deadline" class="text-xs text-gray-500 mt-1">
                      Due: {{ formatDate(orderItem.deadline) }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Actions & Status -->
        <div class="space-y-6 lg:max-h-[600px] overflow-y-auto pr-2 pb-2">
          <!-- Quick Actions -->
          <div class="bg-white rounded-lg shadow p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div class="space-y-3">
              <button
                @click="router.push('/create-order')"
                class="w-full flex items-center gap-3 p-3 text-left bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
              >
                <div class="bg-blue-600 rounded p-2">
                  <svg class="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <div>
                  <p class="font-medium text-gray-900">New Order</p>
                  <p class="text-sm text-gray-600">Create a new order</p>
                </div>
              </button>

              <button
                @click="router.push('/orders')"
                class="w-full flex items-center gap-3 p-3 text-left bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <div class="bg-gray-600 rounded p-2">
                  <svg class="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <p class="font-medium text-gray-900">View Orders</p>
                  <p class="text-sm text-gray-600">See all your orders</p>
                </div>
              </button>

              <button
                @click="fetchOrders"
                class="w-full flex items-center gap-3 p-3 text-left bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                :disabled="isLoading"
              >
                <div class="bg-gray-600 rounded p-2">
                  <svg 
                    class="h-5 w-5 text-white" 
                    :class="{ 'animate-spin': isLoading }"
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </div>
                <div>
                  <p class="font-medium text-gray-900">Refresh Data</p>
                  <p class="text-sm text-gray-600">Update dashboard</p>
                </div>
              </button>
            </div>
          </div>

          <!-- Order Status Breakdown -->
          <div class="bg-white rounded-lg shadow p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-4">Order Status</h2>
            <div class="space-y-4">
              <!-- Pending -->
              <div>
                <div class="flex items-center justify-between mb-1">
                  <span class="text-sm font-medium text-gray-700">Pending</span>
                  <span class="text-sm font-medium text-gray-900">{{ pendingOrders.length }}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    class="bg-yellow-500 h-2 rounded-full transition-all duration-300" 
                    :style="{ width: `${getPercentage(pendingOrders.length)}%` }"
                  ></div>
                </div>
              </div>

              <!-- In Progress -->
              <div>
                <div class="flex items-center justify-between mb-1">
                  <span class="text-sm font-medium text-gray-700">In Progress</span>
                  <span class="text-sm font-medium text-gray-900">{{ inProgressOrders.length }}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    class="bg-blue-500 h-2 rounded-full transition-all duration-300" 
                    :style="{ width: `${getPercentage(inProgressOrders.length)}%` }"
                  ></div>
                </div>
              </div>

              <!-- Completed -->
              <div>
                <div class="flex items-center justify-between mb-1">
                  <span class="text-sm font-medium text-gray-700">Completed</span>
                  <span class="text-sm font-medium text-gray-900">{{ completedOrders.length }}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    class="bg-green-500 h-2 rounded-full transition-all duration-300" 
                    :style="{ width: `${getPercentage(completedOrders.length)}%` }"
                  ></div>
                </div>
              </div>

              <!-- Cancelled -->
              <div v-if="cancelledOrders.length > 0">
                <div class="flex items-center justify-between mb-1">
                  <span class="text-sm font-medium text-gray-700">Cancelled</span>
                  <span class="text-sm font-medium text-gray-900">{{ cancelledOrders.length }}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    class="bg-red-500 h-2 rounded-full transition-all duration-300" 
                    :style="{ width: `${getPercentage(cancelledOrders.length)}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import Button from '@/components/ui/button/Button.vue'
import { orderService, type Order } from '@/services/order.service'

const router = useRouter()
const authStore = useAuthStore()

const isLoading = ref(false)
const error = ref<string | null>(null)
const orders = ref<Order[]>([])

const pendingOrders = computed(() => 
  orders.value.filter(order => order.status === 'pending')
)

const inProgressOrders = computed(() => 
  orders.value.filter(order => order.status === 'in_progress')
)

const completedOrders = computed(() => 
  orders.value.filter(order => order.status === 'completed')
)

const cancelledOrders = computed(() => 
  orders.value.filter(order => order.status === 'cancelled')
)

const recentOrders = computed(() => {
  const sorted = [...orders.value].sort((a, b) => 
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )
  return sorted.slice(0, 5)
})

onMounted(async () => {
  await fetchOrders()
})

const fetchOrders = async () => {
  try {
    isLoading.value = true
    error.value = null
    const response = await orderService.getOrders()
    orders.value = response.orders || []
  } catch (err: any) {
    error.value = err.message || 'Failed to fetch orders'
    orders.value = []
  } finally {
    isLoading.value = false
  }
}

const getStatusClass = (status: string) => {
  const classes: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    in_progress: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

const formatStatus = (status: string) => {
  return status
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

const getPriorityClass = (priority: string) => {
  const classes: Record<string, string> = {
    low: 'bg-gray-100 text-gray-700',
    medium: 'bg-blue-100 text-blue-700',
    high: 'bg-orange-100 text-orange-700',
    urgent: 'bg-red-100 text-red-700',
  }
  return classes[priority] || 'bg-gray-100 text-gray-700'
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  
  return date.toLocaleDateString()
}

const viewOrder = (orderId: number) => {
  router.push(`/orders/${orderId}`)
}

const getPercentage = (count: number) => {
  const total = orders.value.length
  if (total === 0) return 0
  return Math.round((count / total) * 100)
}
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Custom Scrollbar */
.overflow-y-auto::-webkit-scrollbar {
  width: 8px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 4px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: #555;
}
</style>