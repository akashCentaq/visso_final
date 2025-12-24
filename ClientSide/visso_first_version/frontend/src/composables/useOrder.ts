import { ref, computed } from 'vue'
import { orderService, type OrderData, type OrderResponse, type Order } from '@/services/order.service'

export function useOrder() {
  const isSubmitting = ref(false)
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const success = ref(false)
  const orders = ref<Order[]>([])

  // Computed properties for filtering orders by status
  const pendingOrders = computed(() => 
    orders.value.filter(order => order.status === 'pending')
  )
  
  const inProgressOrders = computed(() => 
    orders.value.filter(order => 
      ['assigned', 'in_progress', 'revision_requested', 'delivered'].includes(order.status)
    )
  )

  const review_pending_orders = computed(() => 
    orders.value.filter(order => order.status === 'review_pending')
  )
  
  const completedOrders = computed(() => 
    orders.value.filter(order => order.status === 'completed')
  )
  
  const cancelledOrders = computed(() => 
    orders.value.filter(order => order.status === 'cancelled')
  )

  // Submit a new order
  const submitOrder = async (orderData: OrderData): Promise<OrderResponse> => {
    try {
      isSubmitting.value = true
      error.value = null
      success.value = false

      // Validate service_id
      if (!orderData.service_id) {
        error.value = 'Please select a service'
        return {
          success: false,
          error: 'Please select a service',
        }
      }

      // Validate at least one input
      if (!orderData.description && 
          (!orderData.reference_links || orderData.reference_links.length === 0) && 
          (!orderData.file_urls || orderData.file_urls.length === 0)) {
        error.value = 'Please provide order description, reference links, or upload files'
        return {
          success: false,
          error: 'Please provide order description, reference links, or upload files',
        }
      }

      const response = await orderService.submitOrder(orderData)

      if (response.success) {
        success.value = true
        // Refresh orders list after successful submission
        await fetchOrders()
      } else {
        error.value = response.error || 'Failed to submit order'
      }

      return response
    } catch (err: any) {
      error.value = err.message || 'Failed to submit order'
      return {
        success: false,
        error: error.value || undefined,
      }
    } finally {
      isSubmitting.value = false
    }
  }

  // Fetch all orders with optional filters
  const fetchOrders = async (
    status?: string,
    clientId?: number,
    artistId?: number,
    serviceId?: number
  ): Promise<void> => {
    try {
      isLoading.value = true
      error.value = null
      
      const response = await orderService.getOrders(status, clientId, artistId, serviceId)
      orders.value = response.orders || []
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch orders'
      orders.value = []
    } finally {
      isLoading.value = false
    }
  }

  // Fetch a single order by ID
  const fetchOrderById = async (orderId: number): Promise<Order | null> => {
    try {
      isLoading.value = true
      error.value = null
      
      const order = await orderService.getOrderById(orderId)
      return order
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch order details'
      return null
    } finally {
      isLoading.value = false
    }
  }

  // Update order status
  const updateOrderStatus = async (orderId: number, status: Order['status'], notes?: string): Promise<boolean> => {
    try {
      error.value = null
      
      const response = await orderService.updateOrderStatus(orderId, status, notes)
      
      // Update the order in the local orders array with the new status
      const index = orders.value.findIndex(order => order.id === orderId)
      if (index !== -1) {
        orders.value[index] = {
          ...orders.value[index],
          status: status
        }
      }
      
      return true
    } catch (err: any) {
      error.value = err.message || 'Failed to update order status'
      // Refresh orders to get the correct state from server
      await fetchOrders()
      return false
    }
  }

  // Update order details
  const updateOrder = async (orderId: number, orderData: Partial<OrderData>): Promise<boolean> => {
    try {
      error.value = null
      
      await orderService.updateOrder(orderId, orderData)
      
      // Refresh orders to get updated data
      await fetchOrders()
      
      return true
    } catch (err: any) {
      error.value = err.message || 'Failed to update order'
      return false
    }
  }

  // Assign artist to order
  const assignArtist = async (orderId: number, artistId: number): Promise<boolean> => {
    try {
      error.value = null
      
      await orderService.assignArtist(orderId, artistId)
      
      // Update the order in the local orders array
      const index = orders.value.findIndex(order => order.id === orderId)
      if (index !== -1) {
        orders.value[index] = {
          ...orders.value[index],
          assigned_artist_id: artistId
        }
      }
      
      return true
    } catch (err: any) {
      error.value = err.message || 'Failed to assign artist'
      return false
    }
  }

  // Delete order
  const deleteOrder = async (orderId: number): Promise<boolean> => {
    try {
      error.value = null
      
      await orderService.deleteOrder(orderId)
      
      // Remove order from local array
      orders.value = orders.value.filter(order => order.id !== orderId)
      
      return true
    } catch (err: any) {
      error.value = err.message || 'Failed to delete order'
      return false
    }
  }

  // Fetch orders by service
  const fetchOrdersByService = async (serviceId: number): Promise<void> => {
    await fetchOrders(undefined, undefined, undefined, serviceId)
  }

  // Refresh orders (alias for fetchOrders)
  const refreshOrders = async (): Promise<void> => {
    await fetchOrders()
  }

  // Reset state
  const resetState = () => {
    error.value = null
    success.value = false
  }

  // Clear orders
  const clearOrders = () => {
    orders.value = []
  }

  return {
    // State
    isSubmitting,
    isLoading,
    error,
    success,
    orders,
    
    // Computed
    pendingOrders,
    inProgressOrders,
    completedOrders,
    cancelledOrders,
    review_pending_orders,
    
    // Methods
    submitOrder,
    fetchOrders,
    fetchOrderById,
    updateOrderStatus,
    updateOrder,
    assignArtist,
    deleteOrder,
    fetchOrdersByService,
    refreshOrders,
    resetState,
    clearOrders,
  }
}