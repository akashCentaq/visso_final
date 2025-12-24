"use client";

import { useEffect } from 'react';
import { useSocket } from '@/app/contexts/SocketContext';
import { useDispatch } from 'react-redux';
import { orderApi } from '@/redux/apis/orderApi';
import { notificationApi } from '@/redux/apis/notificationApi';
import { organizationApi } from '@/redux/apis/organizationApi';
import { stageLogApi } from '@/redux/apis/stageLogApi';
import { orderCommentApi } from '@/redux/apis/orderCommentApi';
import { externalOrderApi } from '@/redux/apis/externalOrderApi';
import { userApi } from '@/redux/apis/userApi';
import { revisionApi } from '@/redux/apis/revisionApi';
import { useToast } from '@/app/providers/ToastProvider';

/**
 * Global Real-time Updates Hook
 * 
 * This hook sets up Socket.IO listeners for all real-time events
 * and automatically invalidates the relevant Redux RTK Query caches
 * to trigger refetches across all components.
 * 
 * Add this to your root layout to enable real-time updates everywhere.
 */
export const useGlobalRealtimeUpdates = (userId?: string) => {
  const { socket, isConnected, joinUserRoom } = useSocket();
  const dispatch = useDispatch();
  const { showToastWithBrowserNotification } = useToast();

  useEffect(() => {
    if (!socket || !isConnected) return;

    console.log('🔄 Global real-time updates initialized');

    // Join user-specific room if userId is provided
    if (userId) {
      joinUserRoom(userId);
    }

    // ========================================
    // ORDER EVENTS
    // ========================================
    
    const handleOrderCreated = (data: any) => {
      console.log('📦 Order created:', data.order.title);
      // Invalidate all order-related queries
      dispatch(orderApi.util.invalidateTags(['Order']));
    };

    const handleOrderUpdated = (data: any) => {
      console.log('📦 Order updated:', data.order.title);
      // Invalidate specific order and all orders list
      dispatch(orderApi.util.invalidateTags([
        'Order',
        { type: 'Order', id: data.order.id }
      ]));
    };

    const handleOrderStatusChanged = (data: any) => {
      console.log(`📦 Order status: ${data.oldStatus} → ${data.newStatus}`);
      dispatch(orderApi.util.invalidateTags([
        'Order',
        { type: 'Order', id: data.order.id }
      ]));
    };

    // ========================================
    // STAGE LOG EVENTS
    // ========================================
    
    const handleStageLogCreated = (data: any) => {
      console.log('📊 Stage log created');
      dispatch(stageLogApi.util.invalidateTags(['StageLog']));
      // Also invalidate orders since stage changes affect order status
      dispatch(orderApi.util.invalidateTags(['Order']));
    };

    // ========================================
    // COMMENT EVENTS
    // ========================================
    
    const handleCommentAdded = (data: any) => {
      console.log('💬 Comment added:', data.comment);
      dispatch(orderCommentApi.util.invalidateTags(['OrderComment']));
    };

    const handleCommentUpdated = (data: any) => {
      console.log('✏️ Comment updated:', data.comment);
      dispatch(orderCommentApi.util.invalidateTags(['OrderComment']));
    };

    const handleCommentDeleted = (data: any) => {
      console.log('🗑️ Comment deleted:', data.commentId);
      dispatch(orderCommentApi.util.invalidateTags(['OrderComment']));
    };

    // ========================================
    // NOTIFICATION EVENTS
    // ========================================
    
    const handleNotificationCreated = (data: any) => {
      console.log('🔔 New notification:', data.notification);
      
      // Show toast notification + browser notification
      if (data.notification) {
        const notification = data.notification;
        const priorityColors: Record<string, 'success' | 'error' | 'warning' | 'info'> = {
          'URGENT': 'error',
          'HIGH': 'warning',
          'MEDIUM': 'info',
          'LOW': 'info'
        };
        
        showToastWithBrowserNotification(
          notification.title || 'New Notification',
          notification.message || 'You have a new notification',
          priorityColors[notification.priority] || 'info',
          {
            requireInteraction: notification.priority === 'URGENT' || notification.priority === 'HIGH'
          }
        );
      }
      
      // Invalidate both notification list and unread count
      dispatch(notificationApi.util.invalidateTags([
        'Notification',
        { type: 'Notification', id: 'LIST' },
        { type: 'UnreadCount', id: 'COUNT' }
      ]));
    };

    // ========================================
    // ORGANIZATION EVENTS
    // ========================================
    
    const handleOrganizationUpdated = (data: any) => {
      console.log('🏢 Organization updated');
      dispatch(organizationApi.util.invalidateTags(['Organization']));
    };

    // ========================================
    // USER EVENTS
    // ========================================
    
    const handleUserUpdated = (data: any) => {
      console.log('👤 User updated');
      dispatch(userApi.util.invalidateTags(['User']));
    };

    // ========================================
    // EXTERNAL ORDER EVENTS
    // ========================================
    
    const handleExternalOrderCreated = (data: any) => {
      console.log('📥 External order received EVENT TRIGGERED!', data);
      // Invalidate both the ExternalOrder list and the combined query
      dispatch(externalOrderApi.util.invalidateTags(['ExternalOrder']));
      // Also invalidate the revision API's combined query
      dispatch(revisionApi.util.invalidateTags([
        { type: 'ExternalOrder', id: 'UNCONVERTED' }
      ]));
      console.log('✅ Tags invalidated for external order');
    };

    const handleExternalOrderUpdated = (data: any) => {
      console.log('📥 External order updated');
      dispatch(externalOrderApi.util.invalidateTags(['ExternalOrder']));
      dispatch(revisionApi.util.invalidateTags([
        { type: 'ExternalOrder', id: 'UNCONVERTED' }
      ]));
    };

    // ========================================
    // FILE UPLOAD EVENTS
    // ========================================
    
    const handleFileUploaded = (data: any) => {
      console.log('📎 File uploaded');
      // Invalidate orders to show new files
      dispatch(orderApi.util.invalidateTags(['Order']));
    };

    // ========================================
    // REVISION EVENTS
    // ========================================
    
    const handleRevisionCreated = (data: any) => {
      console.log('🔄 Revision created');
      dispatch(orderApi.util.invalidateTags(['Order']));
      // Invalidate the combined external orders and revisions query
      dispatch(revisionApi.util.invalidateTags([
        { type: 'RevisionRequest', id: 'UNCONVERTED' },
        'RevisionRequest'
      ]));
    };

    const handleRevisionUpdated = (data: any) => {
      console.log('🔄 Revision updated');
      dispatch(orderApi.util.invalidateTags(['Order']));
      dispatch(revisionApi.util.invalidateTags([
        { type: 'RevisionRequest', id: 'UNCONVERTED' },
        'RevisionRequest'
      ]));
    };

    // ========================================
    // ATTACH ALL EVENT LISTENERS
    // ========================================
    
    socket.on('order:created', handleOrderCreated);
    socket.on('order:updated', handleOrderUpdated);
    socket.on('order:status-changed', handleOrderStatusChanged);
    socket.on('stage-log:created', handleStageLogCreated);
    socket.on('comment:added', handleCommentAdded);
    socket.on('comment:updated', handleCommentUpdated);
    socket.on('comment:deleted', handleCommentDeleted);
    socket.on('notification:created', handleNotificationCreated);
    socket.on('organization:updated', handleOrganizationUpdated);
    socket.on('user:updated', handleUserUpdated);
    socket.on('external-order:created', handleExternalOrderCreated);
    socket.on('external-order:updated', handleExternalOrderUpdated);
    socket.on('file:uploaded', handleFileUploaded);
    socket.on('revision:created', handleRevisionCreated);
    socket.on('revision:updated', handleRevisionUpdated);

    // ========================================
    // CLEANUP
    // ========================================
    
    return () => {
      socket.off('order:created', handleOrderCreated);
      socket.off('order:updated', handleOrderUpdated);
      socket.off('order:status-changed', handleOrderStatusChanged);
      socket.off('stage-log:created', handleStageLogCreated);
      socket.off('comment:added', handleCommentAdded);
      socket.off('comment:updated', handleCommentUpdated);
      socket.off('comment:deleted', handleCommentDeleted);
      socket.off('notification:created', handleNotificationCreated);
      socket.off('organization:updated', handleOrganizationUpdated);
      socket.off('user:updated', handleUserUpdated);
      socket.off('external-order:created', handleExternalOrderCreated);
      socket.off('external-order:updated', handleExternalOrderUpdated);
      socket.off('file:uploaded', handleFileUploaded);
      socket.off('revision:created', handleRevisionCreated);
      socket.off('revision:updated', handleRevisionUpdated);
    };
  }, [socket, isConnected, userId, joinUserRoom, dispatch]);

  return { isConnected };
};
