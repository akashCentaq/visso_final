/**
 * BROWSER NOTIFICATIONS - INTEGRATION EXAMPLES
 * 
 * This file shows practical examples of how to use browser notifications
 * in different parts of your application.
 */

import { useToast } from '@/app/providers/ToastProvider';
import { useRouter } from 'next/navigation';

// ============================================
// EXAMPLE 1: Basic Notification
// ============================================
export function Example1_BasicNotification() {
  const { showToastWithBrowserNotification } = useToast();

  const handleOrderComplete = () => {
    showToastWithBrowserNotification(
      'Order Complete',
      'Your order has been successfully completed!',
      'success'
    );
  };

  return <button onClick={handleOrderComplete}>Complete Order</button>;
}

// ============================================
// EXAMPLE 2: Notification with Click Handler
// ============================================
export function Example2_ClickableNotification() {
  const { showToastWithBrowserNotification } = useToast();
  const router = useRouter();

  const handleNewOrder = (orderId: string) => {
    showToastWithBrowserNotification(
      'New Order Received',
      'Click to view order details',
      'info',
      {
        onClick: () => {
          // Navigate to order when notification is clicked
          router.push(`/orders/${orderId}`);
        }
      }
    );
  };

  return <button onClick={() => handleNewOrder('123')}>Simulate New Order</button>;
}

// ============================================
// EXAMPLE 3: Priority-based Notification
// ============================================
export function Example3_UrgentNotification() {
  const { showToastWithBrowserNotification } = useToast();

  const handleUrgentIssue = () => {
    showToastWithBrowserNotification(
      'Urgent: Order Deadline',
      'Order #456 deadline is in 1 hour!',
      'error',
      {
        requireInteraction: true, // Won't auto-close
        onClick: () => {
          console.log('User clicked urgent notification');
        }
      }
    );
  };

  return <button onClick={handleUrgentIssue}>Send Urgent Alert</button>;
}

// ============================================
// EXAMPLE 4: Multiple Notification Types
// ============================================
export function Example4_NotificationTypes() {
  const { showToastWithBrowserNotification } = useToast();

  const notifications = {
    success: () => showToastWithBrowserNotification(
      'Success',
      'File uploaded successfully',
      'success'
    ),
    error: () => showToastWithBrowserNotification(
      'Error',
      'Failed to save changes',
      'error',
      { requireInteraction: true }
    ),
    warning: () => showToastWithBrowserNotification(
      'Warning',
      'Low storage space remaining',
      'warning'
    ),
    info: () => showToastWithBrowserNotification(
      'Info',
      'New comment on your order',
      'info'
    )
  };

  return (
    <div className="space-x-2">
      <button onClick={notifications.success}>Success</button>
      <button onClick={notifications.error}>Error</button>
      <button onClick={notifications.warning}>Warning</button>
      <button onClick={notifications.info}>Info</button>
    </div>
  );
}

// ============================================
// EXAMPLE 5: Check Permission Before Action
// ============================================
export function Example5_CheckPermission() {
  const { notificationPermission, requestPermission, showToastWithBrowserNotification } = useToast();

  const handleImportantAction = async () => {
    // Request permission if not granted
    if (notificationPermission !== 'granted') {
      await requestPermission();
    }

    // Perform action
    performAction();

    // Send notification
    showToastWithBrowserNotification(
      'Action Complete',
      'Important action was completed successfully',
      'success'
    );
  };

  const performAction = () => {
    console.log('Performing important action...');
  };

  return (
    <div>
      <p>Permission: {notificationPermission}</p>
      <button onClick={handleImportantAction}>Do Important Action</button>
    </div>
  );
}

// ============================================
// EXAMPLE 6: Conditional Notifications
// ============================================
export function Example6_ConditionalNotifications() {
  const { showToastWithBrowserNotification, notificationPermission } = useToast();

  const handleEvent = (priority: 'low' | 'high') => {
    const title = priority === 'high' ? 'High Priority Event' : 'Low Priority Event';
    const message = priority === 'high' 
      ? 'This requires immediate attention'
      : 'Just an FYI notification';
    
    // Only use browser notifications for high priority if permission granted
    if (priority === 'high' && notificationPermission === 'granted') {
      showToastWithBrowserNotification(title, message, 'warning', {
        requireInteraction: true
      });
    } else {
      // Just show toast for low priority
      showToastWithBrowserNotification(title, message, 'info');
    }
  };

  return (
    <div className="space-x-2">
      <button onClick={() => handleEvent('low')}>Low Priority</button>
      <button onClick={() => handleEvent('high')}>High Priority</button>
    </div>
  );
}

// ============================================
// EXAMPLE 7: Real-time Integration
// ============================================
export function Example7_RealtimeIntegration() {
  const { showToastWithBrowserNotification } = useToast();
  const { socket, isConnected } = useSocket();

  useEffect(() => {
    if (!socket || !isConnected) return;

    // Custom event handler for your specific use case
    const handleCustomEvent = (data: any) => {
      showToastWithBrowserNotification(
        'Real-time Update',
        data.message,
        'info',
        {
          onClick: () => {
            // Handle notification click
            window.location.href = data.link;
          }
        }
      );
    };

    socket.on('custom-event', handleCustomEvent);

    return () => {
      socket.off('custom-event', handleCustomEvent);
    };
  }, [socket, isConnected]);

  return <div>Listening for real-time events...</div>;
}

// ============================================
// EXAMPLE 8: Settings Integration
// ============================================
export function Example8_SettingsPage() {
  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold">Settings</h1>
      
      <section>
        <h2 className="text-xl font-semibold mb-4">Notifications</h2>
        <NotificationSettings />
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4">Test Notifications</h2>
        <div className="flex gap-4">
          <TestNotificationButton />
        </div>
      </section>
    </div>
  );
}

// ============================================
// EXAMPLE 9: Form Submission with Notification
// ============================================
export function Example9_FormWithNotification() {
  const { showToastWithBrowserNotification } = useToast();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      showToastWithBrowserNotification(
        'Form Submitted',
        'Your form has been submitted successfully',
        'success'
      );
    } catch (error) {
      showToastWithBrowserNotification(
        'Submission Failed',
        'There was an error submitting the form',
        'error',
        { requireInteraction: true }
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button type="submit" disabled={loading}>
        {loading ? 'Submitting...' : 'Submit'}
      </button>
    </form>
  );
}

// ============================================
// EXAMPLE 10: Batch Operations
// ============================================
export function Example10_BatchNotifications() {
  const { showToastWithBrowserNotification } = useToast();

  const handleBatchProcess = async (items: string[]) => {
    let successCount = 0;
    let failCount = 0;

    for (const item of items) {
      try {
        await processItem(item);
        successCount++;
      } catch (error) {
        failCount++;
      }
    }

    // Show summary notification
    const message = `Processed ${items.length} items: ${successCount} succeeded, ${failCount} failed`;
    const type = failCount === 0 ? 'success' : failCount === items.length ? 'error' : 'warning';

    showToastWithBrowserNotification(
      'Batch Process Complete',
      message,
      type
    );
  };

  const processItem = async (item: string) => {
    // Simulate processing
    await new Promise(resolve => setTimeout(resolve, 100));
  };

  return (
    <button onClick={() => handleBatchProcess(['item1', 'item2', 'item3'])}>
      Process Batch
    </button>
  );
}

// Add necessary imports at the top
import { useEffect, useState } from 'react';
import { useSocket } from '@/app/contexts/SocketContext';
import { NotificationSettings } from '@/components/NotificationSettings';
import { TestNotificationButton } from '@/components/TestNotificationButton';
