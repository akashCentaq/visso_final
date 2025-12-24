/**
 * Browser Notification Utilities
 * 
 * Handles native browser notifications with permission management
 */

export type NotificationPermission = 'granted' | 'denied' | 'default';

/**
 * Request permission to show browser notifications
 */
export const requestNotificationPermission = async (): Promise<NotificationPermission> => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    console.warn('This browser does not support desktop notifications');
    return 'denied';
  }

  // If already granted, return immediately
  if (Notification.permission === 'granted') {
    return 'granted';
  }

  // If already denied, return immediately
  if (Notification.permission === 'denied') {
    return 'denied';
  }

  // Request permission
  try {
    const permission = await Notification.requestPermission();
    return permission as NotificationPermission;
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return 'denied';
  }
};

/**
 * Check if browser notifications are supported and permitted
 */
export const canShowBrowserNotification = (): boolean => {
  return typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted';
};

/**
 * Show a browser notification
 */
export interface BrowserNotificationOptions {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  requireInteraction?: boolean;
  silent?: boolean;
  data?: any;
  onClick?: () => void;
}

export const showBrowserNotification = (options: BrowserNotificationOptions): Notification | null => {
  if (!canShowBrowserNotification()) {
    console.warn('Browser notifications not available or not permitted');
    return null;
  }

  try {
    // Add vibration on mobile devices if supported
    if ('vibrate' in navigator) {
      navigator.vibrate(200);
    }

    const notification = new Notification(options.title, {
      body: options.body,
      icon: options.icon || '/favicon.ico',
      badge: options.badge,
      tag: options.tag,
      requireInteraction: options.requireInteraction || false,
      silent: options.silent || false,
      data: options.data,
      renotify: true,
    });

    // Log errors
    notification.onerror = (error) => {
      console.error('Browser notification error:', error);
    };

    // Handle click event
    notification.onclick = () => {
      window.focus();
      if (options.onClick) {
        options.onClick();
      }
      notification.close();
    };

    // Auto-close after 5 seconds if not requiring interaction
    if (!options.requireInteraction) {
      setTimeout(() => {
        notification.close();
      }, 5000);
    }

    return notification;
  } catch (error) {
    console.error('Error showing browser notification:', error);
    return null;
  }
};

/**
 * Get current notification permission status
 */
export const getNotificationPermission = (): NotificationPermission => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied';
  }
  return Notification.permission as NotificationPermission;
};

/**
 * Show notification with automatic permission request
 */
export const showNotificationWithPermission = async (
  options: BrowserNotificationOptions
): Promise<Notification | null> => {
  const permission = await requestNotificationPermission();
  
  if (permission === 'granted') {
    return showBrowserNotification(options);
  }
  
  return null;
};
