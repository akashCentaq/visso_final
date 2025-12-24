export interface OrderData {
  client_id?: number
  description: string
  reference_links: string[]
  file_urls: string[]
}

export interface OrderResponse {
  success: boolean
  orderId?: string
  message?: string
  error?: string
}

export interface Order {
  id: number
  order_number: string
  title: string
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'assigned' | 'revision_requested' | 'delivered' | 'review_pending'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  client_id: number
  client_name: string
  artist_name: string | null
  assigned_artist_id: number | null
  created_at: string
  deadline: string | null
}

export interface OrdersListResponse {
  orders: Order[]
}

import { apiClient } from "@/api/client"

class OrderService {
  async submitOrder(orderData: OrderData): Promise<OrderResponse> {
    try {
      const data = await apiClient.post('/orders/', orderData) as any

      return {
        success: true,
        orderId: data.orderId || data.order_id,
        message: data.message || 'Order submitted successfully',
      }
    } catch (error: any) {
      console.error('Order submission error:', error)
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to submit order',
      }
    }
  }

  async getOrders(): Promise<OrdersListResponse> {
    try {
      const data = await apiClient.get<OrdersListResponse>('/orders/')
      return data
    } catch (error: any) {
      console.error('Failed to fetch orders:', error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to fetch orders')
    }
  }

  async getOrderById(orderId: number): Promise<Order> {
    try {
      const data = await apiClient.get<Order>(`/orders/${orderId}`)
      return data
    } catch (error: any) {
      console.error(`Failed to fetch order ${orderId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to fetch order')
    }
  }

  async updateOrderStatus(orderId: number, status: Order['status'], notes?: string): Promise<any> {
    try {
      const data = await apiClient.patch<any>(`/orders/${orderId}/status`, { 
        status,
        notes 
      })
      return data
    } catch (error: any) {
      console.error(`Failed to update order ${orderId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to update order')
    }
  }

  async assignArtist(orderId: number, artistId: number): Promise<Order> {
    try {
      const data = await apiClient.post<Order>(`/orders/${orderId}/assign`, { 
        artist_id: artistId 
      })
      return data
    } catch (error: any) {
      console.error(`Failed to assign artist to order ${orderId}:`, error)
      throw new Error(error.response?.data?.error || error.message || 'Failed to assign artist')
    }
  }
}

export const orderService = new OrderService()