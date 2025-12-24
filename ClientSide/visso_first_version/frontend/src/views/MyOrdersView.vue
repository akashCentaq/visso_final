<template>
  <div class="min-h-[calc(100vh-4rem)] bg-gray-50">
    <div class="mt-4">
      
      <!-- Loading State -->
      <LoadingSpinner v-if="isLoading" />

      <!-- Error State -->
      <ErrorAlert 
        v-else-if="error && !orders.length" 
        :error="error"
        @retry="fetchOrders"
      />

      <!-- Orders Grid -->
      <div v-else class="bg-white p-6">
        <!-- Header -->
        <OrdersHeader
          :drag-mode-enabled="dragModeEnabled"
          :is-loading="isLoading"
          @toggle-drag-mode="dragModeEnabled = !dragModeEnabled"
          @refresh="fetchOrders"
        />

        <!-- Toast Notification -->
        <ToastNotification
          :show="toast.show"
          :type="toast.type"
          :message="toast.message"
        />

        <!-- Empty State -->
        <EmptyState v-if="orders.length === 0" />

        <!-- Orders Columns -->
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <!-- Pending Column -->
          <OrderColumn
            title="Pending"
            status="pending"
            :orders="pendingOrders"
            :drag-mode-enabled="dragModeEnabled"
            :dragging-order="draggingOrder"
            :dragged-over="draggedOver"
            status-color="bg-yellow-500"
            badge-color="bg-yellow-100 text-yellow-800"
            drop-zone-class="bg-yellow-50 ring-2 ring-yellow-300"
            empty-message="No pending orders"
            @drop="handleDrop"
            @dragstart="handleDragStart"
            @dragend="handleDragEnd"
            @select-order="selectOrder"
          />

          <!-- In Progress Column -->
          <OrderColumn
            title="In Progress"
            status="in_progress"
            :orders="inProgressOrders"
            :drag-mode-enabled="dragModeEnabled"
            :dragging-order="draggingOrder"
            :dragged-over="draggedOver"
            status-color="bg-blue-500"
            badge-color="bg-blue-100 text-blue-800"
            drop-zone-class="bg-blue-50 ring-2 ring-blue-300"
            empty-message="No orders in progress"
            @drop="handleDrop"
            @dragstart="handleDragStart"
            @dragend="handleDragEnd"
            @select-order="selectOrder"
          />

          <!-- Pending Review Column -->
          <OrderColumn
            title="Pending Review"
            status="review_pending"
            :orders="review_pending_orders"
            :drag-mode-enabled="dragModeEnabled"
            :dragging-order="draggingOrder"
            :dragged-over="draggedOver"
            status-color="bg-orange-500"
            badge-color="bg-orange-100 text-orange-800"
            drop-zone-class="bg-orange-50 ring-2 ring-orange-300"
            empty-message="No orders pending review"
            @drop="handleDrop"
            @dragstart="handleDragStart"
            @dragend="handleDragEnd"
            @select-order="selectOrder"
          />

          <!-- Completed Column -->
          <OrderColumn
            title="Completed"
            status="completed"
            :orders="completedOrders"
            :drag-mode-enabled="dragModeEnabled"
            :dragging-order="draggingOrder"
            :dragged-over="draggedOver"
            status-color="bg-green-500"
            badge-color="bg-green-100 text-green-800"
            drop-zone-class="bg-green-50 ring-2 ring-green-300"
            empty-message="No completed orders"
            @drop="handleDrop"
            @dragstart="handleDragStart"
            @dragend="handleDragEnd"
            @select-order="selectOrder"
          />
        </div>

        <!-- Drag Mode Instructions -->
        <DragModeInstructions :show="dragModeEnabled && authStore.user?.role !== 'client'" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useOrder } from '@/composables/useOrder'
import { useToast } from '@/composables/useToast'
import type { Order } from '@/services/order.service'

// Import Components
import LoadingSpinner from '@/components/order/LoadingSpinner.vue'
import ErrorAlert from '@/components/order/ErrorAlert.vue'
import ToastNotification from '@/components/order/ToastNotification.vue'
import OrdersHeader from '@/components/order/OrdersHeader.vue'
import OrderColumn from '@/components/order/OrderColumn.vue'
import EmptyState from '@/components/order/EmptyState.vue'
import DragModeInstructions from '@/components/order/DragModeInstructions.vue'
import { useAuthStore } from '@/stores/auth.store'

const authStore = useAuthStore()

const router = useRouter()

// Composables
const { 
  isLoading, 
  error, 
  orders,
  pendingOrders,
  inProgressOrders,
  completedOrders,
  fetchOrders,
  updateOrderStatus,
  review_pending_orders
} = useOrder()

const { toast, showToast } = useToast()

// Drag and Drop State
const dragModeEnabled = ref(false)
const draggingOrder = ref<Order | null>(null)
const draggedOver = ref<string | null>(null)

// Handle order selection
const selectOrder = (order: Order) => {
  console.log('Selected order:', order)
  // Example: router.push({ name: 'order-detail', params: { id: order.id } })
}

// Drag and Drop Handlers
const handleDragStart = (event: DragEvent, order: Order) => {
  if (!dragModeEnabled.value) return
  
  draggingOrder.value = order
  event.dataTransfer!.effectAllowed = 'move'
  event.dataTransfer!.setData('text/plain', JSON.stringify(order))
}

const handleDragEnd = () => {
  draggingOrder.value = null
  draggedOver.value = null
}

const handleDrop = async (event: DragEvent, newStatus: string) => {
  event.preventDefault()
  draggedOver.value = null
  
  if (!draggingOrder.value) return
  
  // Don't update if dropping in the same column
  if (draggingOrder.value.status === newStatus) {
    draggingOrder.value = null
    return
  }
  
  const order = draggingOrder.value
  const oldStatus = order.status
  
  // Optimistically update the UI
  order.status = newStatus as Order['status']
  
  try {
    // Call API to update status
    const success = await updateOrderStatus(
      order.id, 
      newStatus as Order['status'],
      `Status changed from ${oldStatus} to ${newStatus} via drag and drop`
    )
    
    if (success) {
      showToast('success', `Order ${order.order_number} status updated to ${newStatus.replace('_', ' ')}`)
    } else {
      // Revert on failure
      order.status = oldStatus as Order['status']
      showToast('error', 'Failed to update order status')
    }
  } catch (err) {
    // Revert on error
    order.status = oldStatus as Order['status']
    showToast('error', 'Failed to update order status')
  }
  
  draggingOrder.value = null
}

// Add dragenter and dragleave handlers for visual feedback
const handleDragEnter = (status: string) => {
  if (!dragModeEnabled.value || !draggingOrder.value) return
  if (draggingOrder.value.status !== status) {
    draggedOver.value = status
  }
}

const handleDragLeave = () => {
  draggedOver.value = null
}

onMounted(() => {
  // Add global dragover prevention to allow drops
  document.addEventListener('dragover', (e) => e.preventDefault())
  
  // Add column dragenter/dragleave handlers
  const columns = document.querySelectorAll('[data-status]')
  columns.forEach(col => {
    const status = col.getAttribute('data-status')
    if (status) {
      col.addEventListener('dragenter', () => handleDragEnter(status))
      col.addEventListener('dragleave', () => handleDragLeave())
    }
  })
  
  fetchOrders()
})
</script>